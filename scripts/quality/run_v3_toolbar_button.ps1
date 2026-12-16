param(
    [ValidateSet("WebAssembly", "Server")]
    [string]$Mode = "WebAssembly"
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$runId = [guid]::NewGuid().ToString("N")
$profilePrefix = "bluent-v3-522-toolbar-$runId-"
$portListener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $portListener.Start(); $port = $portListener.LocalEndpoint.Port } finally { $portListener.Stop() }
$baseUrl = "http://127.0.0.1:$port"
$env:BLUENT_V3_TOOLBAR_MODE = $Mode
$env:BLUENT_V3_TOOLBAR_PROFILE_PREFIX = $profilePrefix
$browserSlug = [IO.Path]::GetFileNameWithoutExtension($env:CHROME_PATH)
if([string]::IsNullOrWhiteSpace($browserSlug)){ $browserSlug = "chrome" }
$report = Join-Path $repo "docs\v3\quality\evidence\issue-522\$($Mode.ToLowerInvariant())-$browserSlug.json"
$env:BLUENT_V3_TOOLBAR_REPORT = $report
$stdout = Join-Path $env:TEMP "bluent-v3-522-$runId-stdout.log"
$stderr = Join-Path $env:TEMP "bluent-v3-522-$runId-stderr.log"
$project = if($Mode -eq "Server") {
    Join-Path $repo "src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj"
} else {
    Join-Path $repo "src\Bluent.UI.Demo\Bluent.UI.Demo.csproj"
}
$route = if($Mode -eq "Server") { "/compatibility/toolbars-server" } else { "/components/toolbars" }
$hostProcess = $null
$published = $null
try {
    if($Mode -eq "Server") {
        $published = Join-Path $env:TEMP "bluent-v3-522-ssr-$runId"
        & dotnet publish $project -c Release --no-restore -o $published -v quiet
        if($LASTEXITCODE -ne 0) { throw "Production SSR publish failed." }
        $entry = Join-Path $published "Bluent.UI.Demo.SSR.dll"
        if(-not (Test-Path $entry)) { throw "SSR publish assembly is missing." }
        $env:ASPNETCORE_ENVIRONMENT = "Production"
        $arguments = @($entry,"--urls",$baseUrl)
        $workingDirectory = $published
    } else {
        & dotnet build $project --configuration Debug --no-restore --nologo --verbosity quiet
        if($LASTEXITCODE -ne 0) { throw "Current WebAssembly demo source build failed." }
        $arguments = @("run","--project",$project,"-c","Debug","--no-build","--no-launch-profile","--urls",$baseUrl)
        $workingDirectory = $repo
    }
    $hostProcess = Start-Process -FilePath dotnet -WorkingDirectory $workingDirectory -ArgumentList $arguments -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    $ready = $false
    for($i=0;$i -lt 100;$i++){
        if($hostProcess.HasExited){throw "Toolbar $Mode host exited; inspect $stdout / $stderr"}
        try { $response=Invoke-WebRequest ($baseUrl+$route) -UseBasicParsing -TimeoutSec 2; if($response.StatusCode -eq 200){$ready=$true;break} } catch {}
        Start-Sleep -Milliseconds 300
    }
    if(-not $ready){throw "Toolbar $Mode host did not become ready at $baseUrl"}
    Write-Output "QA host ready: $Mode $baseUrl$route"
    Push-Location $repo
    try {
        & node scripts/quality/probe_v3_toolbar_button.mjs $baseUrl
        if($LASTEXITCODE -ne 0){throw "Toolbar browser probe failed: exit $LASTEXITCODE"}
    } finally { Pop-Location }
} finally {
    if($hostProcess -and -not $hostProcess.HasExited){Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue}
    if($published -and (Test-Path $published)){Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue}
    $owned=@(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object {$_.CommandLine -and $_.CommandLine.Contains($profilePrefix)})
    foreach($process in $owned){Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue}
    $remaining=@()
    for($attempt=0;$attempt -lt 20;$attempt++){
        $remaining=@(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object {$_.CommandLine -and $_.CommandLine.Contains($profilePrefix)})
        if($remaining.Count -eq 0){break}
        foreach($process in $remaining){Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue}
        Start-Sleep -Milliseconds 250
    }
    Write-Output "QA browser cleanup: owned=$($owned.Count), remaining=$($remaining.Count)"
    if($remaining.Count -eq 0){
        Get-ChildItem -Path $env:TEMP -Directory -Filter "$profilePrefix*" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    } else {throw "QA owned browser cleanup incomplete: $($remaining.Count) Chromium processes remain."}
}
