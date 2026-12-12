param(
    [ValidateSet("Chrome", "Edge", "Both")]
    [string]$Browser = "Both",
    [string]$OutputDirectory = "docs/v3/quality/evidence/issue-476/browser-local"
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$qaRunId = [guid]::NewGuid().ToString("N")
$profilePrefix = "bluent-v3-476-datapager-server-$qaRunId-"
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $listener.Start(); $port = $listener.LocalEndpoint.Port }
finally { $listener.Stop() }
$baseUrl = "http://127.0.0.1:$port"
$project = Join-Path $repo "src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj"
$publishDirectory = Join-Path $env:TEMP "bluent-v3-476-server-publish-$qaRunId"
$publishedDll = Join-Path $publishDirectory "Bluent.UI.Demo.SSR.dll"
$outputPath = Join-Path $repo $OutputDirectory
New-Item -ItemType Directory -Force -Path $outputPath | Out-Null

$stdout = Join-Path $env:TEMP "bluent-v3-476-server-$qaRunId-stdout.log"
$stderr = Join-Path $env:TEMP "bluent-v3-476-server-$qaRunId-stderr.log"
$server = $null
$oldEnvironment = $env:ASPNETCORE_ENVIRONMENT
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
        # Generate Bluent.UI's minified CSS before the host computes its
        # Static Web Assets manifest. Generating it only during publish is too
        # late: the new file is omitted from _content/Bluent.UI in publish output.
        $componentProject = Join-Path $repo "src\Bluent.UI\Bluent.UI.csproj"
        & dotnet build $componentProject --configuration Release --no-restore --nologo --verbosity quiet -warnaserror
        if ($LASTEXITCODE -ne 0) { throw "Current Release Bluent.UI bundle build failed: $LASTEXITCODE" }
        if (-not (Test-Path $componentBundle)) { throw "Bluent.UI component CSS bundle was not regenerated: $componentBundle" }

        & dotnet publish $project --configuration Release --no-restore --output $publishDirectory --nologo --verbosity quiet -warnaserror
        if ($LASTEXITCODE -ne 0) { throw "Production InteractiveServer publish failed: $LASTEXITCODE" }
    } finally { Pop-Location }
    if (-not (Test-Path $publishedDll)) { throw "Published SSR host not found: $publishedDll" }

    $env:ASPNETCORE_ENVIRONMENT = "Production"
    $env:BLUENT_DATAPAGER_PROFILE_PREFIX = $profilePrefix
    $env:BLUENT_DATAPAGER_RUNTIME_MODE = "InteractiveServer"
    $env:BLUENT_DATAPAGER_ROUTE = "/compatibility/data-pagers-server"

    $arguments = @($publishedDll, "--urls", $baseUrl)
    $server = Start-Process dotnet -WorkingDirectory $publishDirectory -ArgumentList $arguments -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr

    $ready = $false
    for ($i = 0; $i -lt 100; $i++) {
        if ($server.HasExited) { throw "Published InteractiveServer host exited; inspect $stderr" }
        try {
            $response = Invoke-WebRequest ($baseUrl + "/compatibility/data-pagers-server") -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200 -and $response.Content.Contains('aria-label="Orders pages"')) {
                $ready = $true; break
            }
        } catch { }
        Start-Sleep -Milliseconds 300
    }
    if (-not $ready) { throw "Published InteractiveServer DataPager route did not prerender at $baseUrl; inspect $stdout and $stderr" }
    Write-Output "Published production InteractiveServer DataPager prerender ready: $baseUrl"

    $browsers = @()
    if ($Browser -in @("Chrome", "Both")) {
        $chrome = if ($env:BLUENT_BROWSER_PATH) { $env:BLUENT_BROWSER_PATH } else { "C:\Program Files\Google\Chrome\Application\chrome.exe" }
        if (-not (Test-Path $chrome)) { throw "Chrome executable not found: $chrome" }
        $browsers += @{ Name = "Chrome"; Path = $chrome }
    }
    if ($Browser -in @("Edge", "Both")) {
        $edgeCandidates = @()
        if ($env:BLUENT_BROWSER_PATH) { $edgeCandidates += $env:BLUENT_BROWSER_PATH }
        $edgeCandidates += @( "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", "C:\Program Files\Microsoft\Edge\Application\msedge.exe" )
        $edge = $edgeCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
        if (-not $edge) { throw "Microsoft Edge executable not found" }
        $browsers += @{ Name = "Edge"; Path = $edge }
    }

    foreach ($item in $browsers) {
        Write-Output "Running $($item.Name) published production InteractiveServer DataPager probe..."
        Push-Location $repo
        try {
            & node scripts/quality/probe_v3_datapager.mjs $baseUrl $item.Path $item.Name $outputPath
            if ($LASTEXITCODE -ne 0) { throw "$($item.Name) InteractiveServer browser probe failed with exit code $LASTEXITCODE" }
        } finally { Pop-Location }
    }
    Write-Output "Published production InteractiveServer evidence: $outputPath"
}
finally {
    if ($oldEnvironment) { $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment }
    else { Remove-Item Env:\ASPNETCORE_ENVIRONMENT -ErrorAction SilentlyContinue }
    if ($oldProfilePrefix) { $env:BLUENT_DATAPAGER_PROFILE_PREFIX = $oldProfilePrefix }
    else { Remove-Item Env:\BLUENT_DATAPAGER_PROFILE_PREFIX -ErrorAction SilentlyContinue }
    if ($oldRuntimeMode) { $env:BLUENT_DATAPAGER_RUNTIME_MODE = $oldRuntimeMode }
    else { Remove-Item Env:\BLUENT_DATAPAGER_RUNTIME_MODE -ErrorAction SilentlyContinue }
    if ($oldRoute) { $env:BLUENT_DATAPAGER_ROUTE = $oldRoute }
    else { Remove-Item Env:\BLUENT_DATAPAGER_ROUTE -ErrorAction SilentlyContinue }

    if ($server -and -not $server.HasExited) { Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue }
    foreach ($process in @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'")) {
        if ($process.CommandLine -and $process.CommandLine.Contains($profilePrefix)) {
            Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
        }
    }

    $remaining = @()
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        $remaining = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
        if ($remaining.Count -eq 0) { break }
        foreach ($process in $remaining) {
            Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
        }
        Start-Sleep -Milliseconds 250
    }
    if ($remaining.Count -gt 0) { throw "InteractiveServer QA browser cleanup incomplete: $($remaining.Count) owned browser processes remain" }

    foreach ($process in @(Get-CimInstance Win32_Process -Filter "Name='dotnet.exe'")) {
        if ($process.CommandLine -and $process.CommandLine.Contains($publishedDll)) {
            Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
        }
    }
    Remove-Item $publishDirectory -Recurse -Force -ErrorAction SilentlyContinue
}
