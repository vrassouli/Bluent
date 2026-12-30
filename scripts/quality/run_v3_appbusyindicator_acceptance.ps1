param(
    [ValidateSet("Chrome", "Edge")]
    [string]$Browser = "Chrome",
    [ValidateSet("InteractiveServer", "WebAssembly")]
    [string]$RenderMode = "InteractiveServer",
    [string]$OutputDirectory = ""
)

$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$runId = [guid]::NewGuid().ToString("N")
$profilePrefix = "bluent-v3-490-appbusy-$runId-"

function Get-FreeLoopbackPort {
    $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
    try { $listener.Start(); return $listener.LocalEndpoint.Port }
    finally { $listener.Stop() }
}

$port = Get-FreeLoopbackPort
$baseUrl = "http://127.0.0.1:$port"
$probeRoute = if ($RenderMode -eq "InteractiveServer") {
    "/compatibility/app-busy-indicators-server"
} else {
    "/compatibility/app-busy-indicators-wasm"
}
$project = Join-Path $repo "src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj"
$publishDirectory = Join-Path $env:TEMP "bluent-v3-490-publish-$runId"
$publishedDll = Join-Path $publishDirectory "Bluent.UI.Demo.SSR.dll"
$componentBundle = Join-Path $repo "src\Bluent.UI\wwwroot\bluent.ui.components.min.css"
if (-not $OutputDirectory) {
    $runTemp = if ($env:RUNNER_TEMP) { $env:RUNNER_TEMP } else { [IO.Path]::GetTempPath() }
    $OutputDirectory = Join-Path $runTemp "appbusyindicator-$Browser-$RenderMode"
}
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null

$stdout = Join-Path $env:TEMP "bluent-v3-490-$runId-stdout.log"
$stderr = Join-Path $env:TEMP "bluent-v3-490-$runId-stderr.log"
$hostProcess = $null
$oldEnvironment = $env:ASPNETCORE_ENVIRONMENT

try {
    Push-Location $repo
    try {
        # BundlerMinifier can skip an existing generated file. Rebuild only this
        # derived CSS artifact so the published host contains the current source.
        if (Test-Path $componentBundle) { Remove-Item $componentBundle -Force }
        & dotnet build (Join-Path $repo "src\Bluent.UI\Bluent.UI.csproj") --configuration Release --no-restore --nologo --verbosity quiet -warnaserror
        if ($LASTEXITCODE -ne 0) { throw "Current Bluent.UI CSS/component build failed: $LASTEXITCODE" }
        if (-not (Test-Path $componentBundle)) { throw "Bluent.UI component CSS bundle was not regenerated: $componentBundle" }

        & dotnet publish $project --configuration Release --no-restore --output $publishDirectory --nologo --verbosity quiet -warnaserror
        if ($LASTEXITCODE -ne 0) { throw "Production SSR publish failed: $LASTEXITCODE" }
    }
    finally { Pop-Location }

    if (-not (Test-Path $publishedDll)) { throw "Published SSR host not found: $publishedDll" }

    $env:ASPNETCORE_ENVIRONMENT = "Production"
    $hostProcess = Start-Process dotnet -WorkingDirectory $publishDirectory `
        -ArgumentList @($publishedDll, "--urls", $baseUrl) -PassThru -WindowStyle Hidden `
        -RedirectStandardOutput $stdout -RedirectStandardError $stderr

    $ready = $false
    for ($attempt = 0; $attempt -lt 100; $attempt++) {
        if ($hostProcess.HasExited) { throw "Published SSR host exited; inspect $stderr" }
        try {
            $response = Invoke-WebRequest ($baseUrl + $probeRoute) -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200 -and $response.Content.Contains("App Busy Indicator")) {
                $ready = $true
                break
            }
        }
        catch { }
        Start-Sleep -Milliseconds 250
    }
    if (-not $ready) { throw "Published $RenderMode route did not prerender at $baseUrl$probeRoute; inspect $stdout / $stderr" }

    if ($Browser -eq "Chrome") {
        $candidates = @("C:\Program Files\Google\Chrome\Application\chrome.exe", "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe")
    }
    else {
        $candidates = @("C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", "C:\Program Files\Microsoft\Edge\Application\msedge.exe")
    }
    $browserPath = if ($env:BLUENT_BROWSER_PATH -and (Test-Path $env:BLUENT_BROWSER_PATH)) { $env:BLUENT_BROWSER_PATH } else { $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1 }
    if (-not $browserPath) { throw "Requested browser is not installed: $Browser" }

    Write-Output "Published $RenderMode AppBusyIndicator host ready: $baseUrl$probeRoute"
    Write-Output "Browser: $Browser ($browserPath)"
    Push-Location $repo
    try {
        & node scripts/quality/probe_v3_appbusyindicator.mjs $baseUrl $probeRoute $browserPath $Browser $RenderMode $OutputDirectory $profilePrefix
        if ($LASTEXITCODE -ne 0) { throw "$Browser / $RenderMode AppBusyIndicator browser probe failed: $LASTEXITCODE" }
    }
    finally { Pop-Location }
}
finally {
    if ($oldEnvironment) { $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment }
    else { Remove-Item Env:\ASPNETCORE_ENVIRONMENT -ErrorAction SilentlyContinue }

    if ($hostProcess -and -not $hostProcess.HasExited) {
        Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue
    }

    # Kill only browser processes created by this run; avoid a global process sweep.
    for ($attempt = 0; $attempt -lt 16; $attempt++) {
        $owned = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
        if ($owned.Count -eq 0) { break }
        foreach ($process in $owned) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 200
    }

    foreach ($process in @(Get-CimInstance Win32_Process -Filter "Name='dotnet.exe'")) {
        if ($process.CommandLine -and $process.CommandLine.Contains($publishedDll)) {
            Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
        }
    }
    Remove-Item $publishDirectory -Recurse -Force -ErrorAction SilentlyContinue
}
