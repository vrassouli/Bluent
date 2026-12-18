$ErrorActionPreference="Stop"
$root=(Resolve-Path (Join-Path $PSScriptRoot "../..")).Path
Push-Location $root
$hostProcess=$null
$oldEnvironment=$env:ASPNETCORE_ENVIRONMENT
$oldUrls=$env:ASPNETCORE_URLS
$oldDetailedErrors=$env:ASPNETCORE_DETAILEDERRORS
$publish=Join-Path $env:TEMP ("bluent-v3-532-subtitle-server-"+[guid]::NewGuid().ToString("N"))
try {
    $browserPath="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    if(-not (Test-Path $browserPath)){throw "Microsoft Edge not found: $browserPath"}
    dotnet publish src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore --nologo --verbosity quiet --output $publish
    if($LASTEXITCODE -ne 0){throw "SSR publish failed: $LASTEXITCODE"}
    $tcp=[System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback,0)
    $tcp.Start();$port=([System.Net.IPEndPoint]$tcp.LocalEndpoint).Port;$tcp.Stop()
    $url="http://127.0.0.1:$port"
$env:ASPNETCORE_ENVIRONMENT="Production"
    $env:ASPNETCORE_URLS=$url
    $env:ASPNETCORE_DETAILEDERRORS="true"
    $hostProcess=Start-Process -FilePath (Get-Command dotnet).Source -ArgumentList "Bluent.UI.Demo.SSR.dll" -WorkingDirectory $publish -PassThru -WindowStyle Hidden -RedirectStandardOutput (Join-Path $publish "stdout.log") -RedirectStandardError (Join-Path $publish "stderr.log")
    $ready=$false
    for($i=0;$i -lt 120;$i++){
        Start-Sleep -Milliseconds 500
        if($hostProcess.HasExited){break}
        try{
            $response=Invoke-WebRequest "$url/compatibility/chart-subtitle-server" -UseBasicParsing -TimeoutSec 3
            if($response.StatusCode -eq 200){$ready=$true;break}
        }catch{}
    }
    if(-not $ready){
        Get-Content (Join-Path $publish "stdout.log") -Tail 40 -ErrorAction SilentlyContinue
        Get-Content (Join-Path $publish "stderr.log") -Tail 40 -ErrorAction SilentlyContinue
        throw "Production SSR host did not serve the Subtitle probe."
    }
    $env:BLUENT_CHART_BROWSER_PATH=$browserPath
    $env:BLUENT_CHART_BROWSER_NAME="Microsoft Edge"
    node scripts/quality/probe_v3_chart_subtitle_server.mjs $url
    if($LASTEXITCODE -ne 0){throw "InteractiveServer Subtitle probe failed: $LASTEXITCODE"}
}
finally{
    $env:ASPNETCORE_ENVIRONMENT=$oldEnvironment
    $env:ASPNETCORE_URLS=$oldUrls
    $env:ASPNETCORE_DETAILEDERRORS=$oldDetailedErrors
    if($publish -and (Test-Path $publish)){
        $evidence=Join-Path $root "docs/v3/quality/evidence/issue-532/runtime"
        New-Item -ItemType Directory -Force -Path $evidence | Out-Null
        if(Test-Path (Join-Path $publish "stdout.log")){Copy-Item (Join-Path $publish "stdout.log") (Join-Path $evidence "server-host.log") -Force}
        if(Test-Path (Join-Path $publish "stderr.log")){Copy-Item (Join-Path $publish "stderr.log") (Join-Path $evidence "server-host-error.log") -Force}
    }
    if($hostProcess -and -not $hostProcess.HasExited){Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue}
    if($publish -and (Test-Path $publish)){Remove-Item $publish -Recurse -Force -ErrorAction SilentlyContinue}
    Pop-Location
}