param([string]$BaseUrl = '')
$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$runId = [guid]::NewGuid().ToString('N')
$profilePrefix = "bluent-v3-458-overlay-$runId-"
if (-not $BaseUrl) {
    $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
    try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
    $BaseUrl = "http://127.0.0.1:$port"
}
$project = Join-Path $repo 'src\Bluent.UI.Demo\Bluent.UI.Demo.csproj'
$route = '/components/overlays'
$log = Join-Path $env:TEMP "bluent-v3-458-$runId-stdout.log"
$errLog = Join-Path $env:TEMP "bluent-v3-458-$runId-stderr.log"
$server = $null
$env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$env:BLUENT_V3_OVERLAY_EVIDENCE_DIR = Join-Path $repo 'docs\v3\quality\evidence\issue-458'
$env:BLUENT_V3_OVERLAY_PROFILE_PREFIX = $profilePrefix
try {
    & dotnet build $project --configuration Debug --no-restore --nologo --verbosity quiet
    if ($LASTEXITCODE -ne 0) { throw 'Current Debug WebAssembly demo build failed' }
    $arguments = @('run', '--project', $project, '-c', 'Debug', '--no-build', '--no-launch-profile', '--urls', $BaseUrl)
    $server = Start-Process dotnet -WorkingDirectory $repo -ArgumentList $arguments -PassThru -WindowStyle Hidden -RedirectStandardOutput $log -RedirectStandardError $errLog
    $ready = $false
    for ($i=0; $i -lt 100; $i++) {
        if ($server.HasExited) { throw "Demo host exited. $log $errLog" }
        try { $response = Invoke-WebRequest ($BaseUrl + $route) -UseBasicParsing -TimeoutSec 2; if ($response.StatusCode -eq 200) { $ready = $true; break } } catch {}
        Start-Sleep -Milliseconds 300
    }
    if (-not $ready) { throw "Overlay demo not available at $BaseUrl$route. $log $errLog" }
    Write-Output "QA dedicated WASM host ready: $BaseUrl$route"
    Push-Location $repo
    try {
        & node scripts/quality/probe_v3_overlay_runtime.mjs $BaseUrl
        if ($LASTEXITCODE -ne 0) { throw "Overlay Chrome browser probe failed: $LASTEXITCODE" }
    } finally { Pop-Location }
} finally {
    if ($server -and -not $server.HasExited) { Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue }
    $owned = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
    foreach ($process in $owned) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
    $remaining = @()
    for ($attempt=0; $attempt -lt 20; $attempt++) {
        $remaining = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
        if ($remaining.Count -eq 0) { break }
        foreach ($process in $remaining) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 250
    }
    Write-Output "Overlay browser cleanup: owned=$($owned.Count), remaining=$($remaining.Count)"
    if ($remaining.Count -eq 0) {
        Get-ChildItem -Path $env:TEMP -Directory -Filter "$profilePrefix*" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    } else { throw "Overlay QA Chrome cleanup incomplete: $($remaining.Count) processes remain" }
    Remove-Item Env:BLUENT_V3_OVERLAY_EVIDENCE_DIR -ErrorAction SilentlyContinue
    Remove-Item Env:BLUENT_V3_OVERLAY_PROFILE_PREFIX -ErrorAction SilentlyContinue
}
