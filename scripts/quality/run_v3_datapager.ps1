param(
    [ValidateSet("Chrome", "Edge", "Both")]
    [string]$Browser = "Both",
    [string]$BaseUrl = "",
    [string]$OutputDirectory = "docs/v3/quality/evidence/issue-476/browser-local"
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$qaRunId = [guid]::NewGuid().ToString("N")
$profilePrefix = "bluent-v3-476-datapager-$qaRunId-"
function Get-FreeLoopbackPort {
    $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
    try { $listener.Start(); return $listener.LocalEndpoint.Port }
    finally { $listener.Stop() }
}

$upstreamPort = Get-FreeLoopbackPort
$proxyPort = Get-FreeLoopbackPort
$upstreamUrl = "http://127.0.0.1:$upstreamPort"
if (-not $BaseUrl) { $BaseUrl = "http://127.0.0.1:$proxyPort/Bluent" }
elseif (-not $BaseUrl.TrimEnd('/').EndsWith('/Bluent')) { $BaseUrl = $BaseUrl.TrimEnd('/') + "/Bluent" }

$outputPath = Join-Path $repo $OutputDirectory
New-Item -ItemType Directory -Force -Path $outputPath | Out-Null
$stdout = Join-Path $env:TEMP "bluent-v3-476-$qaRunId-stdout.log"
$stderr = Join-Path $env:TEMP "bluent-v3-476-$qaRunId-stderr.log"
$proxyStdout = Join-Path $env:TEMP "bluent-v3-476-$qaRunId-proxy.log"
$proxyStderr = Join-Path $env:TEMP "bluent-v3-476-$qaRunId-proxy-error.log"
$project = Join-Path $repo "src\Bluent.UI.Demo\Bluent.UI.Demo.csproj"
$server = $null
$proxy = $null
$oldProfilePrefix = $env:BLUENT_DATAPAGER_PROFILE_PREFIX
$oldRuntimeMode = $env:BLUENT_DATAPAGER_RUNTIME_MODE
$oldRoute = $env:BLUENT_DATAPAGER_ROUTE
try {
    # BundlerMinifier can incremental-skip an existing minified asset even when its
    # source changed. Remove only this generated output so each runtime host uses
    # the exact compiled components.css from the current source head.
    $componentBundle = Join-Path $repo "src\Bluent.UI\wwwroot\bluent.ui.components.min.css"
    if (Test-Path $componentBundle) { Remove-Item $componentBundle -Force }
    Push-Location $repo
    try {
        $componentProject = Join-Path $repo "src\Bluent.UI\Bluent.UI.csproj"
        & dotnet build $componentProject --configuration Release --no-restore --nologo --verbosity quiet -warnaserror
        if ($LASTEXITCODE -ne 0) { throw "Current Release Bluent.UI bundle build failed: $LASTEXITCODE" }
        if (-not (Test-Path $componentBundle)) { throw "Bluent.UI component CSS bundle was not regenerated: $componentBundle" }

        & dotnet build $project --configuration Release --no-restore --nologo --verbosity quiet -warnaserror
        if ($LASTEXITCODE -ne 0) { throw "Current Release WebAssembly demo build failed: $LASTEXITCODE" }
    } finally { Pop-Location }

    $serverArgs = @("run", "--project", $project, "--configuration", "Release",
                    "--no-build", "--no-launch-profile", "--urls", $upstreamUrl)
    $server = Start-Process dotnet -WorkingDirectory $repo -ArgumentList $serverArgs -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr

    $upstreamReady = $false
    for ($i = 0; $i -lt 100; $i++) {
        if ($server.HasExited) { throw "WebAssembly demo host exited; inspect $stderr" }
        try {
            $response = Invoke-WebRequest ($upstreamUrl + "/components/data-pagers") -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200) { $upstreamReady = $true; break }
        } catch { }
        Start-Sleep -Milliseconds 300
    }
    if (-not $upstreamReady) { throw "WebAssembly demo did not start at $upstreamUrl; inspect $stdout and $stderr" }

    $proxyArgs = @("scripts/quality/proxy_v3_datagrid.mjs", "$upstreamPort", "$proxyPort")
    $proxy = Start-Process node -WorkingDirectory $repo -ArgumentList $proxyArgs -PassThru -WindowStyle Hidden -RedirectStandardOutput $proxyStdout -RedirectStandardError $proxyStderr
    $publicReady = $false
    for ($i = 0; $i -lt 50; $i++) {
        if ($proxy.HasExited) { throw "DataPager base-path proxy exited; inspect $proxyStderr" }
        try {
            $response = Invoke-WebRequest ($BaseUrl + "/components/data-pagers") -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200 -and $response.Content.Contains('<base href="/Bluent/"')) {
                $publicReady = $true; break
            }
        } catch { }
        Start-Sleep -Milliseconds 200
    }
    if (-not $publicReady) { throw "DataPager proxy did not serve the /Bluent/ base path at $BaseUrl; inspect $proxyStdout and $proxyStderr" }
    Write-Output "DataPager WebAssembly host + /Bluent base-path proxy ready: $BaseUrl"

    $browsers = @()
    if ($Browser -in @("Chrome", "Both")) {
        $chrome = if ($env:BLUENT_BROWSER_PATH) { $env:BLUENT_BROWSER_PATH } else { "C:\Program Files\Google\Chrome\Application\chrome.exe" }
        if (-not (Test-Path $chrome)) { throw "Chrome executable not found: $chrome" }
        $browsers += @{ Name = "Chrome"; Path = $chrome }
    }
    if ($Browser -in @("Edge", "Both")) {
        $edgeCandidates = @()
        if ($env:BLUENT_BROWSER_PATH) { $edgeCandidates += $env:BLUENT_BROWSER_PATH }
        $edgeCandidates += @( "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
                              "C:\Program Files\Microsoft\Edge\Application\msedge.exe" )
        $edge = $edgeCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
        if (-not $edge) { throw "Microsoft Edge executable not found" }
        $browsers += @{ Name = "Edge"; Path = $edge }
    }

    $env:BLUENT_DATAPAGER_PROFILE_PREFIX = $profilePrefix
    $env:BLUENT_DATAPAGER_RUNTIME_MODE = "WebAssembly"
    $env:BLUENT_DATAPAGER_ROUTE = "/components/data-pagers"
    foreach ($item in $browsers) {
        Write-Output "Running $($item.Name) DataPager CDP probe..."
        Push-Location $repo
        try {
            & node scripts/quality/probe_v3_datapager.mjs $BaseUrl $item.Path $item.Name $outputPath
            if ($LASTEXITCODE -ne 0) { throw "$($item.Name) DataPager browser probe failed with exit code $LASTEXITCODE" }
        } finally { Pop-Location }
    }
    Write-Output "DataPager browser evidence: $outputPath"
}
finally {
    if ($oldProfilePrefix) { $env:BLUENT_DATAPAGER_PROFILE_PREFIX = $oldProfilePrefix }
    else { Remove-Item Env:\BLUENT_DATAPAGER_PROFILE_PREFIX -ErrorAction SilentlyContinue }
    if ($oldRuntimeMode) { $env:BLUENT_DATAPAGER_RUNTIME_MODE = $oldRuntimeMode }
    else { Remove-Item Env:\BLUENT_DATAPAGER_RUNTIME_MODE -ErrorAction SilentlyContinue }
    if ($oldRoute) { $env:BLUENT_DATAPAGER_ROUTE = $oldRoute }
    else { Remove-Item Env:\BLUENT_DATAPAGER_ROUTE -ErrorAction SilentlyContinue }

    if ($proxy -and -not $proxy.HasExited) { Stop-Process -Id $proxy.Id -Force -ErrorAction SilentlyContinue }
    if ($server -and -not $server.HasExited) { Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue }

    foreach ($process in @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'")) {
        if ($process.CommandLine -and $process.CommandLine.Contains($profilePrefix)) {
            Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
        }
    }

    $remaining = @()
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        $remaining = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" |
            Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
        if ($remaining.Count -eq 0) { break }
        foreach ($process in $remaining) {
            Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
        }
        Start-Sleep -Milliseconds 250
    }
    if ($remaining.Count -gt 0) { throw "DataPager QA browser cleanup incomplete: $($remaining.Count) owned browser processes remain" }

    foreach ($process in @(Get-CimInstance Win32_Process -Filter "Name='dotnet.exe'")) {
        if ($process.CommandLine -and $process.CommandLine.Contains($upstreamUrl)) {
            Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
        }
    }
    if ($proxy -and (Get-Process -Id $proxy.Id -ErrorAction SilentlyContinue)) {
        Stop-Process -Id $proxy.Id -Force -ErrorAction SilentlyContinue
    }
}
