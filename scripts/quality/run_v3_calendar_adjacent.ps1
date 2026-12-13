param(
    [ValidateSet("Chrome", "Edge")]
    [string]$Browser = "Chrome",
    [ValidateSet("WebAssembly", "Server")]
    [string]$Mode = "WebAssembly",
    [string]$BaseUrl = ""
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$qaRunId = [guid]::NewGuid().ToString("N")
$profilePrefix = "bluent-v3-478-calendar-$qaRunId-"
$env:BLUENT_478_BROWSER = $Browser
$env:BLUENT_478_MODE = $Mode
$env:BLUENT_478_PROFILE_PREFIX = $profilePrefix
$debugListener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $debugListener.Start(); $debugPort = $debugListener.LocalEndpoint.Port }
finally { $debugListener.Stop() }
$env:BLUENT_478_CDP_PORT = [string]$debugPort
$env:BLUENT_478_EVIDENCE_DIR = Join-Path $repo "docs\v3\quality\evidence\issue-478\runtime"
if (-not $BaseUrl) {
    $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
    try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
    $BaseUrl = "http://127.0.0.1:$port"
}
$env:BLUENT_478_ORIGIN = $BaseUrl
$browserPath = if($Browser -eq "Edge") { "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" } else { "C:\Program Files\Google\Chrome\Application\chrome.exe" }
if (-not (Test-Path $browserPath)) { throw "$Browser executable not found: $browserPath" }
$env:BLUENT_478_BROWSER_PATH = $browserPath
$project = if($Mode -eq "Server") { Join-Path $repo "src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj" } else { Join-Path $repo "src\Bluent.UI.Demo\Bluent.UI.Demo.csproj" }
$route = if($Mode -eq "Server") { "/compatibility/calendar-adjacent-selection-server" } else { "/components/calendar-adjacent-selection-probe" }
$server = $null
$published = $null
$stdout = Join-Path $env:TEMP "bluent-v3-478-$qaRunId-stdout.log"
$stderr = Join-Path $env:TEMP "bluent-v3-478-$qaRunId-stderr.log"
try {
    if($Mode -eq "Server") {
        $published = Join-Path $env:TEMP "bluent-v3-478-ssr-$qaRunId"
        & dotnet publish $project -c Release --no-restore -o $published --verbosity quiet
        if($LASTEXITCODE -ne 0) { throw "SSR publish failed" }
        $entry = Join-Path $published "Bluent.UI.Demo.SSR.dll"
        if(-not (Test-Path $entry)) { throw "Published SSR entry assembly is missing" }
        $env:ASPNETCORE_ENVIRONMENT = "Production"
        $arguments = @($entry, "--urls", $BaseUrl)
        $workingDirectory = $published
    } else {
        & dotnet build $project --configuration Debug --no-restore --nologo --verbosity quiet
        if($LASTEXITCODE -ne 0) { throw "Current WebAssembly demo build failed" }
        $arguments = @("run", "--project", $project, "-c", "Debug", "--no-build", "--no-launch-profile", "--urls", $BaseUrl)
        $workingDirectory = $repo
    }
    $server = Start-Process dotnet -WorkingDirectory $workingDirectory -ArgumentList $arguments -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    $ready = $false
    for($i=0;$i -lt 90;$i++) {
        if($server.HasExited) { throw "$Mode host exited unexpectedly; inspect $stderr" }
        try { $response = Invoke-WebRequest ($BaseUrl + $route) -UseBasicParsing -TimeoutSec 2; if($response.StatusCode -eq 200) { $ready = $true; break } } catch {}
        Start-Sleep -Milliseconds 350
    }
    if(-not $ready) { throw "$Mode host did not become ready at $BaseUrl$route; inspect $stderr" }
    Write-Output "QA host ready: $Mode / $Browser / $BaseUrl$route"
    Push-Location $repo
    try { & node scripts/quality/probe_v3_calendar_adjacent.mjs; if($LASTEXITCODE -ne 0) { throw "Calendar browser probe failed ($Browser/$Mode)" } }
    finally { Pop-Location }
}
finally {
    if($server -and -not $server.HasExited) { Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue }
    $owned = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
    foreach($process in $owned) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
    $remaining = @()
    for($attempt=0;$attempt -lt 20;$attempt++) {
        $remaining = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
        if($remaining.Count -eq 0) { break }
        foreach($process in $remaining) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 250
    }
    if($remaining.Count -gt 0) { throw "Owned browser cleanup leaked $($remaining.Count) process(es) for $profilePrefix" }
    if($published -and (Test-Path $published)) { Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue }
}
