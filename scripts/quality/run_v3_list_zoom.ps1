$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$runId = [guid]::NewGuid().ToString('N')
$profilePrefix = "bluent-v3-468-list-zoom-$runId-"
$edgeExe = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
if (-not (Test-Path $edgeExe)) { throw "Edge executable not found: $edgeExe" }
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0)
try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
$baseUrl = "http://127.0.0.1:$port"
$published = Join-Path $env:TEMP ("bluent-v3-468-list-zoom-ssr-"+$runId)
$log = Join-Path $env:TEMP ("bluent-v3-468-list-zoom-"+$runId+".log")
$errLog = Join-Path $env:TEMP ("bluent-v3-468-list-zoom-"+$runId+".err.log")
$hostProcess = $null
$oldEnvironment = @{ASPNETCORE_ENVIRONMENT=$env:ASPNETCORE_ENVIRONMENT;CHROME_PATH=$env:CHROME_PATH}
try {
  $project = Join-Path $repo 'src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj'
  & dotnet publish $project --configuration Release --no-restore --output $published --verbosity quiet
  if ($LASTEXITCODE -ne 0) { throw 'Production InteractiveServer publish failed.' }
  $entry = Join-Path $published 'Bluent.UI.Demo.SSR.dll'
  if (-not (Test-Path $entry)) { throw 'Published SSR entry assembly missing.' }
  $env:ASPNETCORE_ENVIRONMENT='Production'
  $hostProcess = Start-Process dotnet -WorkingDirectory $published -ArgumentList @($entry,'--urls',$baseUrl) -PassThru -WindowStyle Hidden -RedirectStandardOutput $log -RedirectStandardError $errLog
  $ready=$false
  for($i=0;$i -lt 150;$i++) { if($hostProcess.HasExited){throw "InteractiveServer host exited. See $log $errLog"};try{$r=Invoke-WebRequest ($baseUrl+'/compatibility/lists-server') -UseBasicParsing -TimeoutSec 3;if($r.StatusCode -eq 200){$ready=$true;break}}catch{};Start-Sleep -Milliseconds 400 }
  if(-not $ready){throw 'Production InteractiveServer route did not become ready.'}
  $env:CHROME_PATH=$edgeExe
  Push-Location $repo
  try { & node scripts/quality/probe_v3_list_zoom.mjs $baseUrl $profilePrefix; if($LASTEXITCODE -ne 0){throw 'Native browser zoom acceptance failed.'} } finally { Pop-Location }
}
finally {
  if($hostProcess -and -not $hostProcess.HasExited){Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue}
  $owned=@(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object {$_.CommandLine -and $_.CommandLine.Contains($profilePrefix)})
  foreach($p in $owned){Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue}
  $remaining=@()
  for($i=0;$i -lt 20;$i++){ $remaining=@(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object {$_.CommandLine -and $_.CommandLine.Contains($profilePrefix)});if($remaining.Count -eq 0){break};foreach($p in $remaining){Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue};Start-Sleep -Milliseconds 250 }
  if($remaining.Count -gt 0){throw "Zoom Edge cleanup incomplete: $($remaining.Count) processes remain."}
  if(Test-Path $published){Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue}
  foreach($name in $oldEnvironment.Keys){if($null -eq $oldEnvironment[$name]){Remove-Item "Env:$name" -ErrorAction SilentlyContinue}else{Set-Item "Env:$name" $oldEnvironment[$name]}}
}
