param(
    [ValidateSet("Edge", "Chrome")]
    [string]$Browser = "Edge"
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$runId = [guid]::NewGuid().ToString("N")
$profilePrefix = "bluent-v3-537-line-$runId-"
$portListener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $portListener.Start(); $port = $portListener.LocalEndpoint.Port } finally { $portListener.Stop() }
$baseUrl = "http://127.0.0.1:$port"
$env:BLUENT_V3_LINE_PROFILE_PREFIX = $profilePrefix
$browserPath = if ($env:BLUENT_V3_LINE_BROWSER_PATH) { $env:BLUENT_V3_LINE_BROWSER_PATH } elseif ($Browser -eq "Chrome") { "C:\Program Files\Google\Chrome\Application\chrome.exe" } else { "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" }
if (-not (Test-Path $browserPath)) { throw "$Browser executable not found: $browserPath" }
$reportDir = Join-Path $repo "docs\v3\quality\evidence\issue-537\runtime"
New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
$env:BLUENT_V3_LINE_REPORT = Join-Path $reportDir "$($Browser.ToLowerInvariant())-wasm.json"
$env:BLUENT_V3_LINE_BROWSER = $browserPath
$stdout = Join-Path $env:TEMP "bluent-v3-537-$runId-stdout.log"
$stderr = Join-Path $env:TEMP "bluent-v3-537-$runId-stderr.log"
$project = Join-Path $repo "src\Bluent.UI.Demo\Bluent.UI.Demo.csproj"
$route = "/components/basic-shapes"
$hostProcess = $null
try {
    & dotnet build $project --configuration Debug --no-restore --nologo --verbosity quiet
    if ($LASTEXITCODE -ne 0) { throw "Debug WebAssembly demo build failed." }
    $arguments = @("run", "--project", $project, "-c", "Debug", "--no-build", "--no-launch-profile", "--urls", $baseUrl)
    $hostProcess = Start-Process -FilePath dotnet -WorkingDirectory $repo -ArgumentList $arguments -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    $ready = $false
    for ($i = 0; $i -lt 120; $i++) {
        if ($hostProcess.HasExited) { throw "Basic Shapes host exited; inspect $stdout / $stderr" }
        try { $response = Invoke-WebRequest ($baseUrl + $route) -UseBasicParsing -TimeoutSec 2; if ($response.StatusCode -eq 200) { $ready = $true; break } } catch {}
        Start-Sleep -Milliseconds 300
    }
    if (-not $ready) { throw "Basic Shapes host did not become ready at $baseUrl$route" }
    Write-Output "Line QA host ready: $baseUrl$route"
    Push-Location $repo
    try { & node scripts/quality/probe_v3_line.mjs $baseUrl; if ($LASTEXITCODE -ne 0) { throw "Line browser probe failed: exit $LASTEXITCODE" } } finally { Pop-Location }
} finally {
    if ($hostProcess -and -not $hostProcess.HasExited) { Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue }
    $processName = if ($Browser -eq "Chrome") { "chrome.exe" } else { "msedge.exe" }
    $owned = @(Get-CimInstance Win32_Process -Filter "Name='$processName'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
    foreach ($process in $owned) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
    $remaining = @()
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        $remaining = @(Get-CimInstance Win32_Process -Filter "Name='$processName'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
        if ($remaining.Count -eq 0) { break }
        foreach ($process in $remaining) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 250
    }
    Write-Output "QA browser cleanup: owned=$($owned.Count), remaining=$($remaining.Count)"
    if ($remaining.Count -eq 0) { Get-ChildItem -Path $env:TEMP -Directory -Filter "$profilePrefix*" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue }
    else { throw "QA owned browser cleanup incomplete: $($remaining.Count) browser processes remain." }
}
