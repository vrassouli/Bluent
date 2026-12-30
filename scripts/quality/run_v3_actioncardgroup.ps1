param(
    [ValidateSet("Server","WebAssembly")][string]$Mode = "Server",
    [ValidateSet("Chrome","Edge")][string]$Browser = "Chrome"
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$project = if($Mode -eq "Server") {
    Join-Path $repo "src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj"
} else {
    Join-Path $repo "src\Bluent.UI.Demo\Bluent.UI.Demo.csproj"
}
$browserPath = if($Browser -eq "Chrome") {
    "C:\Program Files\Google\Chrome\Application\chrome.exe"
} else {
    "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
}
if(-not (Test-Path $browserPath)) { throw "Missing browser executable: $browserPath" }
$run = [guid]::NewGuid().ToString("N")
$publish = Join-Path $env:TEMP "bluent-525-$Mode-$run"
$profile = Join-Path $env:TEMP "bluent-525-qa-$run"
$stdout = Join-Path $env:TEMP "bluent-525-$Mode-$run.log"
$stderr = Join-Path $env:TEMP "bluent-525-$Mode-$run.err.log"
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0)
try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
$base = if($Mode -eq "WebAssembly") { "http://127.0.0.1:$port/Bluent" } else { "http://127.0.0.1:$port" }
$route = if($Mode -eq "Server") { "/compatibility/action-card-groups-server" } else { "/components/action-card-groups" }
$hostProcess = $null
$oldEnvironment = $env:ASPNETCORE_ENVIRONMENT
try {
    & dotnet publish $project --configuration Release --no-restore --output $publish --verbosity quiet
    if($LASTEXITCODE -ne 0) { throw "$Mode publish failed" }

    if($Mode -eq "Server") {
        $dll = Join-Path $publish "Bluent.UI.Demo.SSR.dll"
        if(-not (Test-Path $dll)) { throw "Published SSR host assembly missing: $dll" }
        $env:ASPNETCORE_ENVIRONMENT = "Production"
        $hostProcess = Start-Process dotnet -ArgumentList @($dll,"--urls",$base) -WorkingDirectory $publish -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    } else {
        $staticRoot = Join-Path $publish "wwwroot"
        if(-not (Test-Path (Join-Path $staticRoot "index.html"))) { throw "Published WebAssembly wwwroot/index.html missing: $staticRoot" }
        $serverScript = Join-Path $repo "scripts\quality\serve_v3_actioncardgroup.mjs"
        $hostProcess = Start-Process node -WorkingDirectory $repo -ArgumentList @($serverScript,$staticRoot,[string]$port) -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    }

    $ready = $false
    for($i=0;$i -lt 150;$i++) {
        if($hostProcess.HasExited) { throw "$Mode host exited early. See $stdout and $stderr" }
        try {
            $response = Invoke-WebRequest ($base+$route) -UseBasicParsing -TimeoutSec 3
            if($response.StatusCode -eq 200) { $ready = $true; break }
        } catch {}
        Start-Sleep -Milliseconds 300
    }
    if(-not $ready) { throw "$Mode host did not serve $route. See $stdout and $stderr" }

    $env:BLUENT_MODE = $Mode
    $env:BLUENT_BROWSER = $Browser
    $env:BLUENT_BROWSER_PATH = $browserPath
    $env:BLUENT_PROFILE_PATH = $profile
    Write-Output "ActionCardGroup QA $Browser / $Mode / $base$route"
    Push-Location $repo
    try {
        & node scripts/quality/probe_v3_actioncardgroup.mjs $base
        if($LASTEXITCODE -ne 0) { throw "Browser probe failed: $Browser / $Mode" }
    } finally { Pop-Location }
}
finally {
    if($hostProcess -and -not $hostProcess.HasExited) {
        Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue
    }
    $owned = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profile) })
    foreach($process in $owned) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
    Start-Sleep -Milliseconds 700
    if(Test-Path $profile) { Remove-Item -LiteralPath $profile -Recurse -Force -ErrorAction SilentlyContinue }
    if(Test-Path $publish) { Remove-Item -LiteralPath $publish -Recurse -Force -ErrorAction SilentlyContinue }
    $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment
}
