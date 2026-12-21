param([ValidateSet("Chrome","Edge")][string]$Browser="Chrome",[string]$BaseUrl="")
$ErrorActionPreference="Stop"
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$runId=[guid]::NewGuid().ToString("N")
$profilePrefix="bluent-v3-654-propertyeditor-$runId-"
$project=Join-Path $repo "src\Bluent.UI.Demo\Bluent.UI.Demo.csproj"
$oldChrome=$env:CHROME_PATH
$oldPrefix=$env:BLUENT_V3_PROPERTYEDITOR_COLLAPSIBLE_PROFILE_PREFIX
$oldEvidence=$env:BLUENT_V3_PROPERTYEDITOR_COLLAPSIBLE_EVIDENCE_DIR
$server=$null
if(-not $BaseUrl){$listener=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0);try{$listener.Start();$port=$listener.LocalEndpoint.Port}finally{$listener.Stop()};$BaseUrl="http://127.0.0.1:$port"}
$browserPath=if($Browser -eq "Edge"){@((Join-Path ([Environment]::GetFolderPath("ProgramFilesX86")) "Microsoft\Edge\Application\msedge.exe"),(Join-Path $env:ProgramFiles "Microsoft\Edge\Application\msedge.exe"))|Where-Object{Test-Path $_}|Select-Object -First 1}else{@((Join-Path $env:ProgramFiles "Google\Chrome\Application\chrome.exe"),(Join-Path $env:LOCALAPPDATA "Google\Chrome\Application\chrome.exe"),(Join-Path ([Environment]::GetFolderPath("ProgramFilesX86")) "Google\Chrome\Application\chrome.exe"))|Where-Object{Test-Path $_}|Select-Object -First 1}
if(-not $browserPath){throw "Could not locate $Browser."}
$evidence=Join-Path $repo "docs\v3\quality\evidence\issue-654\browser"
New-Item -ItemType Directory -Force -Path $evidence|Out-Null
$env:CHROME_PATH=$browserPath
$env:BLUENT_V3_PROPERTYEDITOR_COLLAPSIBLE_PROFILE_PREFIX=$profilePrefix
$env:BLUENT_V3_PROPERTYEDITOR_COLLAPSIBLE_EVIDENCE_DIR=$evidence
$out=Join-Path $env:TEMP "bluent-v3-654-$runId-host-out.log"
$err=Join-Path $env:TEMP "bluent-v3-654-$runId-host-err.log"
try{
  & dotnet build $project -c Debug --no-restore -warnaserror --nologo --verbosity quiet
  if($LASTEXITCODE -ne 0){throw "Debug WASM build failed"}
  $server=Start-Process dotnet -WorkingDirectory $repo -ArgumentList @("run","--project",$project,"-c","Debug","--no-build","--no-launch-profile","--urls",$BaseUrl) -PassThru -WindowStyle Hidden -RedirectStandardOutput $out -RedirectStandardError $err
  $ready=$false
  for($i=0;$i -lt 120;$i++){if($server.HasExited){throw "Host exited: $(Get-Content $err -Raw -ErrorAction SilentlyContinue)"};try{$response=Invoke-WebRequest ($BaseUrl+"/components/property-editors") -UseBasicParsing -TimeoutSec 3;if($response.StatusCode -eq 200){$ready=$true;break}}catch{};Start-Sleep -Milliseconds 350}
  if(-not $ready){throw "Demo host did not start: $(Get-Content $err -Raw -ErrorAction SilentlyContinue)"}
  Write-Output "Issue #654 host ready at $BaseUrl"
  Push-Location $repo
  try{& node scripts/quality/probe_v3_propertyeditor_collapsible.mjs $BaseUrl;if($LASTEXITCODE -ne 0){throw "Browser probe failed: $LASTEXITCODE"}}finally{Pop-Location}
}finally{
  if($server -and -not $server.HasExited){Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue}
  $owned=@(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'"|Where-Object{$_.CommandLine -and $_.CommandLine.Contains($profilePrefix)})
  foreach($p in $owned){Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue}
  $remaining=@()
  for($i=0;$i -lt 20;$i++){$remaining=@(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'"|Where-Object{$_.CommandLine -and $_.CommandLine.Contains($profilePrefix)});if($remaining.Count -eq 0){break};foreach($p in $remaining){Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue};Start-Sleep -Milliseconds 250}
  if($remaining.Count -eq 0){Get-ChildItem $env:TEMP -Directory -Filter "$profilePrefix*" -ErrorAction SilentlyContinue|Remove-Item -Recurse -Force -ErrorAction SilentlyContinue}else{throw "Chromium cleanup incomplete: $($remaining.Count)"}
  $env:CHROME_PATH=$oldChrome;$env:BLUENT_V3_PROPERTYEDITOR_COLLAPSIBLE_PROFILE_PREFIX=$oldPrefix;$env:BLUENT_V3_PROPERTYEDITOR_COLLAPSIBLE_EVIDENCE_DIR=$oldEvidence
}