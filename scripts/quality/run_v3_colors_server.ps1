param([ValidateSet("Chrome","Edge")][string]$Browser="Edge")
$ErrorActionPreference="Stop"
$root=(Resolve-Path (Join-Path $PSScriptRoot "../..")).Path
Push-Location $root
$hostProcess=$null
$publish=$null
try {
    if($Browser -eq "Chrome"){$candidates=@("C:\Program Files\Google\Chrome\Application\chrome.exe","C:\Program Files (x86)\Google\Chrome\Application\chrome.exe")}else{$candidates=@("C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe","C:\Program Files\Microsoft\Edge\Application\msedge.exe")}
    $browserPath=$candidates|Where-Object{Test-Path $_}|Select-Object -First 1
    if(-not $browserPath){throw "Browser not found: $Browser"}
    $publish=Join-Path $env:TEMP ("bluent-530-colors-server-"+[guid]::NewGuid().ToString("N"))
    dotnet publish src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore --nologo --verbosity quiet --output $publish
    if($LASTEXITCODE -ne 0){throw "SSR publish failed: $LASTEXITCODE"}
    $tcp=[System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback,0)
    $tcp.Start();$port=([System.Net.IPEndPoint]$tcp.LocalEndpoint).Port;$tcp.Stop()
    $url="http://127.0.0.1:$port"
    $hostProcess=Start-Process -FilePath (Get-Command dotnet).Source -ArgumentList "Bluent.UI.Demo.SSR.dll" -WorkingDirectory $publish -PassThru -WindowStyle Hidden -RedirectStandardOutput (Join-Path $publish "stdout.log") -RedirectStandardError (Join-Path $publish "stderr.log") -Environment @{ASPNETCORE_ENVIRONMENT="Production";ASPNETCORE_URLS=$url;ASPNETCORE_DETAILEDERRORS="true"}
    $ready=$false
    for($i=0;$i -lt 90;$i++){Start-Sleep -Milliseconds 500;if($hostProcess.HasExited){break};try{$r=Invoke-WebRequest "$url/compatibility/colors-server" -UseBasicParsing -TimeoutSec 3;if($r.StatusCode -eq 200){$ready=$true;break}}catch{}}
    if(-not $ready){Get-Content (Join-Path $publish "stdout.log") -Tail 40 -ErrorAction SilentlyContinue;Get-Content (Join-Path $publish "stderr.log") -Tail 40 -ErrorAction SilentlyContinue;throw "Production SSR host did not start"}
    $env:BLUENT_CHART_BROWSER_PATH=$browserPath
    $env:BLUENT_CHART_BROWSER_NAME=$Browser
    $env:BLUENT_CHART_BROWSER_SLUG=$Browser.ToLowerInvariant()
    node scripts/quality/probe_v3_colors_server.mjs $url
    if($LASTEXITCODE -ne 0){throw "$Browser Production InteractiveServer probe failed"}
}
finally {
    if($publish -and (Test-Path $publish)){
        $evidence=Join-Path $root "docs/v3/quality/evidence/issue-530/runtime"
        if(Test-Path (Join-Path $publish "stdout.log")){Copy-Item (Join-Path $publish "stdout.log") (Join-Path $evidence ($Browser.ToLowerInvariant()+"-colors-server-host.log")) -Force}
        if(Test-Path (Join-Path $publish "stderr.log")){Copy-Item (Join-Path $publish "stderr.log") (Join-Path $evidence ($Browser.ToLowerInvariant()+"-colors-server-host-error.log")) -Force}
    }
    if($hostProcess -and -not $hostProcess.HasExited){Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue}
    if($publish -and (Test-Path $publish)){Remove-Item $publish -Recurse -Force -ErrorAction SilentlyContinue}
    Pop-Location
}
