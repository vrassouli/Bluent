param([ValidateSet("Edge","Chrome")][string]$Browser = "Edge")
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$runId = [guid]::NewGuid().ToString("N")
$profilePrefix = "bluent-v3-543-undo-$runId-"
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
$baseUrl = "http://127.0.0.1:$port"
$browserPath = $env:BLUENT_V3_BROWSER_PATH
if(-not $browserPath) { $browserPath = if($Browser -eq "Edge") { "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" } else { "C:\Program Files\Google\Chrome\Application\chrome.exe" } }
if(-not (Test-Path $browserPath)) { throw "Browser not found: $browserPath" }
$env:BLUENT_V3_BROWSER_PATH = $browserPath
$env:BLUENT_V3_BROWSER_LABEL = $Browser
$env:BLUENT_V3_PROFILE_PREFIX = $profilePrefix
$stdout = Join-Path $env:TEMP "bluent-v3-543-$runId-stdout.log"
$stderr = Join-Path $env:TEMP "bluent-v3-543-$runId-stderr.log"
$project = Join-Path $repo "src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj"
$route = "/components/undo-toolbar-buttons"
$published = Join-Path $env:TEMP "bluent-v3-543-ssr-$runId"
$hostProcess = $null
try {
    & dotnet publish $project -c Release --no-restore -o $published -v quiet
    if($LASTEXITCODE -ne 0) { throw "Production SSR publish failed." }
    $entry = Join-Path $published "Bluent.UI.Demo.SSR.dll"
    if(-not (Test-Path $entry)) { throw "SSR publish assembly is missing." }
    $env:ASPNETCORE_ENVIRONMENT = "Production"
    $hostProcess = Start-Process -FilePath dotnet -WorkingDirectory $published -ArgumentList @($entry,"--urls",$baseUrl) -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    $ready = $false
    for($i=0;$i -lt 120;$i++) {
        if($hostProcess.HasExited) { throw "Production SSR host exited; inspect $stdout / $stderr" }
        try { $response = Invoke-WebRequest ($baseUrl+$route) -UseBasicParsing -TimeoutSec 2; if($response.StatusCode -eq 200) { $ready = $true; break } } catch {}
        Start-Sleep -Milliseconds 300
    }
    if(-not $ready) { throw "Production SSR host did not become ready at $baseUrl$route" }
    Write-Output "QA host ready: $Browser $baseUrl$route"
    Push-Location $repo
    try { & node scripts/quality/probe_v3_undotoolbarbutton.mjs $baseUrl; if($LASTEXITCODE -ne 0) { throw "UndoToolbarButton probe failed: exit $LASTEXITCODE" } } finally { Pop-Location }
} finally {
    if($hostProcess -and -not $hostProcess.HasExited) { Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue }
    if(Test-Path $published) { Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue }
    $owned = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object {$_.CommandLine -and $_.CommandLine.Contains($profilePrefix)})
    foreach($process in $owned) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
    $remaining = @()
    for($attempt=0;$attempt -lt 20;$attempt++) {
        $remaining = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object {$_.CommandLine -and $_.CommandLine.Contains($profilePrefix)})
        if($remaining.Count -eq 0) { break }
        foreach($process in $remaining) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 250
    }
    Write-Output "QA browser cleanup: owned=$($owned.Count), remaining=$($remaining.Count)"
    if($remaining.Count -eq 0) { Get-ChildItem -Path $env:TEMP -Directory -Filter "$profilePrefix*" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue }
    else { throw "QA owned browser cleanup incomplete: $($remaining.Count) Chromium processes remain." }
}
