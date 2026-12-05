param(
    [ValidateSet("WebAssembly", "Server")]
    [string]$Mode = "WebAssembly",
    [ValidateSet("Chrome", "Edge")]
    [string]$Browser = "Chrome"
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$runId = [guid]::NewGuid().ToString("N")
$profilePrefix = "bluent-v3-449-progressbar-$runId-"
if($Browser -eq "Chrome") {
    $browserPath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
} else {
    $browserPath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
}
if(-not (Test-Path $browserPath)) { throw "$Browser executable not found: $browserPath" }
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
$baseUrl = "http://127.0.0.1:$port"
$route = if($Mode -eq "Server") { "/compatibility/progress-bars-server" } else { "/components/progress-bars" }
$log = Join-Path $env:TEMP "bluent-v3-449-progressbar-$runId-stdout.log"
$errLog = Join-Path $env:TEMP "bluent-v3-449-progressbar-$runId-stderr.log"
$published = $null
$hostProcess = $null
$oldEnvironment = $env:ASPNETCORE_ENVIRONMENT
try {
    if($Mode -eq "Server") {
        $project = Join-Path $repo "src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj"
        $published = Join-Path $env:TEMP ("bluent-v3-449-progressbar-ssr-" + $runId)
        & dotnet publish $project --configuration Release --no-restore --output $published --verbosity quiet
        if($LASTEXITCODE -ne 0) { throw "Production InteractiveServer publish failed" }
        $entry = Join-Path $published "Bluent.UI.Demo.SSR.dll"
        if(-not (Test-Path $entry)) { throw "Published SSR assembly missing" }
        $env:ASPNETCORE_ENVIRONMENT = "Production"
        $arguments = @($entry, "--urls", $baseUrl)
        $hostDirectory = $published
    } else {
        $project = Join-Path $repo "src\Bluent.UI.Demo\Bluent.UI.Demo.csproj"
        $env:ASPNETCORE_ENVIRONMENT = "Development"
        & dotnet build $project --configuration Debug --no-restore --nologo --verbosity quiet -warnaserror
        if($LASTEXITCODE -ne 0) { throw "Current WebAssembly host build failed" }
        $arguments = @("run", "--project", $project, "--configuration", "Debug", "--no-build", "--no-launch-profile", "--", "--urls=$baseUrl")
        $hostDirectory = $repo
    }
    $hostProcess = Start-Process dotnet -WorkingDirectory $hostDirectory -ArgumentList $arguments -PassThru -WindowStyle Hidden -RedirectStandardOutput $log -RedirectStandardError $errLog
    $ready = $false
    for($i=0; $i -lt 150; $i++) {
        if($hostProcess.HasExited) { throw "$Mode host exited. See $log and $errLog" }
        try {
            $response = Invoke-WebRequest ($baseUrl + $route) -UseBasicParsing -TimeoutSec 3
            if($response.StatusCode -eq 200) { $ready = $true; break }
        } catch {}
        Start-Sleep -Milliseconds 400
    }
    if(-not $ready) { throw "$Mode host did not serve $route. See $log and $errLog" }
    $env:BLUENT_V3_PROGRESSBAR_MODE = $Mode
    $env:BLUENT_V3_PROGRESSBAR_PROFILE_PREFIX = $profilePrefix
    $env:CHROME_PATH = $browserPath
    Write-Output "ProgressBar browser probe: $Browser / $Mode / $baseUrl$route"
    Push-Location $repo
    try {
        & node scripts/quality/probe_v3_progressbar.mjs $baseUrl
        if($LASTEXITCODE -ne 0) { throw "ProgressBar browser probe failed: $Browser / $Mode" }
    } finally { Pop-Location }
}
finally {
    if($hostProcess -and -not $hostProcess.HasExited) { Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue }
    if($published -and (Test-Path $published)) { Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue }
    $owned = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
    foreach($process in $owned) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
    $remaining = @()
    for($attempt=0; $attempt -lt 20; $attempt++) {
        $remaining = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
        if($remaining.Count -eq 0) { break }
        foreach($process in $remaining) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 250
    }
    Write-Output "ProgressBar QA browser cleanup: owned=$($owned.Count), remaining=$($remaining.Count)"
    if($remaining.Count -eq 0) {
        Get-ChildItem -Path $env:TEMP -Directory -Filter "$profilePrefix*" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    } else {
        throw "ProgressBar QA cleanup incomplete: $($remaining.Count) browser processes remain"
    }
    $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment
}
