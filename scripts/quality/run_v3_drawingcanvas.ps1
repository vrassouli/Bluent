param(
    [ValidateSet("Edge")]
    [string]$Browser = "Edge"
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$runId = [guid]::NewGuid().ToString("N")
$profilePrefix = "bluent-v3-510-drawingcanvas-$runId-"
$portListener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $portListener.Start(); $port = $portListener.LocalEndpoint.Port } finally { $portListener.Stop() }
$baseUrl = "http://127.0.0.1:$port"
$env:BLUENT_V3_DRAWINGCANVAS_PROFILE_PREFIX = $profilePrefix
$browserPath = if ($env:BLUENT_DRAWINGCANVAS_BROWSER_PATH) { $env:BLUENT_DRAWINGCANVAS_BROWSER_PATH } else { "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" }
if (-not (Test-Path $browserPath)) { throw "Edge executable not found: $browserPath" }
$reportDir = Join-Path $repo "docs\v3\quality\evidence\issue-510\runtime"
New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
$env:BLUENT_V3_DRAWINGCANVAS_REPORT = Join-Path $reportDir "edge-wasm.json"
$env:BLUENT_V3_DRAWINGCANVAS_BROWSER = $browserPath
$stdout = Join-Path $env:TEMP "bluent-v3-510-$runId-stdout.log"
$stderr = Join-Path $env:TEMP "bluent-v3-510-$runId-stderr.log"
$project = Join-Path $repo "src\Bluent.UI.Demo\Bluent.UI.Demo.csproj"
$route = "/components/drawing-canvases"
$hostProcess = $null
try {
    & dotnet build $project --configuration Debug --no-restore --nologo --verbosity quiet
    if ($LASTEXITCODE -ne 0) { throw "Debug WebAssembly demo build failed." }
    $arguments = @("run", "--project", $project, "-c", "Debug", "--no-build", "--no-launch-profile", "--urls", $baseUrl)
    $hostProcess = Start-Process -FilePath dotnet -WorkingDirectory $repo -ArgumentList $arguments -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    $ready = $false
    for ($i = 0; $i -lt 120; $i++) {
        if ($hostProcess.HasExited) { throw "DrawingCanvas host exited; inspect $stdout / $stderr" }
        try {
            $response = Invoke-WebRequest ($baseUrl + $route) -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200) { $ready = $true; break }
        } catch {}
        Start-Sleep -Milliseconds 300
    }
    if (-not $ready) { throw "DrawingCanvas host did not become ready at $baseUrl$route" }
    Write-Output "QA host ready: $baseUrl$route"
    Push-Location $repo
    try {
        & node scripts/quality/probe_v3_drawingcanvas.mjs $baseUrl
        if ($LASTEXITCODE -ne 0) { throw "DrawingCanvas browser probe failed: exit $LASTEXITCODE" }
    } finally { Pop-Location }
} finally {
    if ($hostProcess -and -not $hostProcess.HasExited) { Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue }
    $owned = @(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
    foreach ($process in $owned) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
    $remaining = @()
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        $remaining = @(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
        if ($remaining.Count -eq 0) { break }
        foreach ($process in $remaining) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 250
    }
    Write-Output "QA browser cleanup: owned=$($owned.Count), remaining=$($remaining.Count)"
    if ($remaining.Count -eq 0) {
        Get-ChildItem -Path $env:TEMP -Directory -Filter "$profilePrefix*" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    } else {
        throw "QA owned browser cleanup incomplete: $($remaining.Count) Edge processes remain."
    }
}
