param([ValidateSet("WebAssembly","Server")][string]$Mode="WebAssembly",[ValidateSet("Chrome","Edge")][string]$Browser="Edge")
$ErrorActionPreference="Stop"
$repo=(Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$runId=[guid]::NewGuid().ToString("N")
$profilePrefix="bluent-v3-477-tree-$runId-"
$listener=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0)
try{$listener.Start();$port=$listener.LocalEndpoint.Port}finally{$listener.Stop()}
$baseUrl="http://127.0.0.1:$port"
$stdout=Join-Path $env:TEMP "bluent-v3-477-tree-$runId-out.log"
$stderr=Join-Path $env:TEMP "bluent-v3-477-tree-$runId-err.log"
$project=if($Mode -eq "Server"){Join-Path $repo "src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj"}else{Join-Path $repo "src\Bluent.UI.Demo\Bluent.UI.Demo.csproj"}
$route=if($Mode -eq "Server"){"/compatibility/trees-server"}else{"/components/trees"}
$server=$null;$published=$null;$oldEnvironment=$env:ASPNETCORE_ENVIRONMENT
try{
 if($Mode -eq "Server"){
  $published=Join-Path $env:TEMP "bluent-v3-477-tree-ssr-$runId"
  dotnet publish $project -c Release --no-restore -o $published -v quiet
  if($LASTEXITCODE -ne 0){throw "SSR publish failed"}
  $entry=Join-Path $published "Bluent.UI.Demo.SSR.dll"
  $env:ASPNETCORE_ENVIRONMENT="Production";$args=@($entry,"--urls",$baseUrl);$working=$published
 }else{
  dotnet build $project -c Debug --no-restore --nologo --verbosity quiet
  if($LASTEXITCODE -ne 0){throw "WebAssembly Demo build failed"}
  $args=@("run","--project",$project,"-c","Debug","--no-build","--no-launch-profile","--urls",$baseUrl);$working=$repo
 }
 $server=Start-Process dotnet -WorkingDirectory $working -ArgumentList $args -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
 $ready=$false
 for($i=0;$i -lt 90;$i++){
  if($server.HasExited){throw "Tree $Mode host exited. See $stdout and $stderr"}
  try{$response=Invoke-WebRequest ($baseUrl+$route) -UseBasicParsing -TimeoutSec 2;if($response.StatusCode -eq 200){$ready=$true;break}}catch{}
  Start-Sleep -Milliseconds 350
 }
 if(-not $ready){throw "Tree $Mode host did not become ready at $baseUrl. Logs: $stdout $stderr"}
 $browserPath=if($Browser -eq "Edge"){"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"}else{"C:\Program Files\Google\Chrome\Application\chrome.exe"}
 if(-not (Test-Path $browserPath)){throw "$Browser executable not found"}
 $env:BLUENT_V3_TREE_BROWSER=$Browser;$env:BLUENT_V3_TREE_RENDERER=$Mode;$env:BLUENT_V3_TREE_PROFILE_PREFIX=$profilePrefix;$env:BLUENT_V3_TREE_CHROME_PATH=$browserPath
 node scripts/quality/probe_v3_tree_browser.mjs $baseUrl $route
 if($LASTEXITCODE -ne 0){exit $LASTEXITCODE}
}finally{
 if($server -and -not $server.HasExited){Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue}
 if($published -and (Test-Path $published)){Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue}
 $owned=@(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object {$_.CommandLine -and $_.CommandLine.Contains($profilePrefix)})
 foreach($p in $owned){Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue}
 $remaining=@()
 for($i=0;$i -lt 20;$i++){
  $remaining=@(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object {$_.CommandLine -and $_.CommandLine.Contains($profilePrefix)})
  if($remaining.Count -eq 0){break}
  foreach($p in $remaining){Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue}
  Start-Sleep -Milliseconds 250
 }
 Write-Output "Tree $Mode / $Browser cleanup: started=$($owned.Count), remaining=$($remaining.Count)"
 if($remaining.Count -eq 0){Get-ChildItem $env:TEMP -Directory -Filter "$profilePrefix*" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue}
 else{throw "Tree QA browser cleanup incomplete: $($remaining.Count) processes remain"}
 $env:ASPNETCORE_ENVIRONMENT=$oldEnvironment
}
