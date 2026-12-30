param([ValidateSet('Black')][string]$Scheme='Black')
$ErrorActionPreference='Stop'
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$helper=Join-Path $PSScriptRoot 'v3_issue418_native_highcontrast.ps1'
$probe=Join-Path $PSScriptRoot 'probe_v3_messagebar_native_highcontrast.mjs'
$edge='C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
if(-not (Test-Path $edge)){throw "Edge not found: $edge"}
if(-not (Test-Path $probe)){throw "MessageBar native Contrast Theme probe missing: $probe"}
$original=(& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
if(-not $original.success){throw 'Unable to read the original Windows High Contrast state.'}
$listener=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0)
try{$listener.Start();$port=$listener.LocalEndpoint.Port}finally{$listener.Stop()}
$baseUrl="http://127.0.0.1:$port"
$runId=[guid]::NewGuid().ToString('N')
$published=Join-Path $env:TEMP "bluent-v3-471-native-hc-ssr-$runId"
$stdout=Join-Path $env:TEMP "bluent-v3-471-native-hc-$runId-stdout.log"
$stderr=Join-Path $env:TEMP "bluent-v3-471-native-hc-$runId-stderr.log"
$hostProcess=$null
$oldEnvironment=@{ASPNETCORE_ENVIRONMENT=$env:ASPNETCORE_ENVIRONMENT;CHROME_PATH=$env:CHROME_PATH;BLUENT_NATIVE_HC_SCHEME=$env:BLUENT_NATIVE_HC_SCHEME}
$restoreError=$null
$exitCode=1
try{
  $enabledFlags=[uint32]([uint32]$original.flags -bor [uint32]1)
  $schemeFile=if($Scheme -eq 'Black'){'hcblack.theme'}else{'hcwhite.theme'}
  $schemePath=Join-Path $env:SystemRoot (Join-Path 'Resources\Ease of Access Themes' $schemeFile)
  if(-not (Test-Path $schemePath)){throw "Built-in Windows Contrast Theme missing: $schemePath"}
$schemeArgument=$schemePath
  $enabled=(& powershell.exe -NoProfile -NonInteractive -File $helper -Action set -Flags $enabledFlags -Scheme $schemeArgument | ConvertFrom-Json)
  $readback=(& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
  if(-not $enabled.success -or -not $readback.enabled -or (($readback.flags -band 1) -ne 1)){throw "Unable to activate native High Contrast $Scheme. State=$($readback|ConvertTo-Json -Compress)"}
  Write-Output "NATIVE HIGH CONTRAST ACTIVE: $Scheme / flags=$($readback.flags) / scheme=$($readback.scheme)"

  & dotnet publish src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore --output $published --verbosity quiet -warnaserror
  if($LASTEXITCODE -ne 0){throw 'Production InteractiveServer publish failed.'}
  $entry=Join-Path $published 'Bluent.UI.Demo.SSR.dll'
  if(-not (Test-Path $entry)){throw 'Published SSR assembly missing.'}
  $env:ASPNETCORE_ENVIRONMENT='Production'
  $env:CHROME_PATH=$edge
  $env:BLUENT_NATIVE_HC_SCHEME=$Scheme
  $hostProcess=Start-Process dotnet -WorkingDirectory $published -ArgumentList @($entry,'--urls',$baseUrl) -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
  $ready=$false
  for($i=0;$i -lt 150;$i++){
    if($hostProcess.HasExited){throw "InteractiveServer host exited: $stdout $stderr"}
    try{$response=Invoke-WebRequest ($baseUrl+'/compatibility/message-bars-native-highcontrast') -UseBasicParsing -TimeoutSec 3;if($response.StatusCode -eq 200){$ready=$true;break}}catch{}
    Start-Sleep -Milliseconds 400
  }
  if(-not $ready){throw 'Production InteractiveServer host did not become ready.'}
  Write-Output "Native Windows High Contrast test: $Scheme / Edge / Production InteractiveServer / $baseUrl"
  Push-Location $repo
  try{& node $probe $baseUrl;$exitCode=$LASTEXITCODE;if($exitCode -ne 0){Get-Content $stdout -ErrorAction SilentlyContinue|Select-Object -Last 20;Get-Content $stderr -ErrorAction SilentlyContinue|Select-Object -Last 20}}
  finally{Pop-Location}
}finally{
  if($hostProcess -and -not $hostProcess.HasExited){Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue}
  try{
    $restored=(& powershell.exe -NoProfile -NonInteractive -File $helper -Action set -Flags ([uint32]$original.flags) -Scheme ([string]$original.scheme) | ConvertFrom-Json)
    $final=(& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
    if(-not $restored.success -or -not $final.success -or $final.flags -ne $original.flags -or $final.enabled -ne $original.enabled -or $final.scheme -ne $original.scheme){throw "Windows accessibility settings did not restore exactly. Initial=$($original|ConvertTo-Json -Compress) Final=$($final|ConvertTo-Json -Compress)"}
    Write-Output "WINDOWS HIGH CONTRAST RESTORED: $($final|ConvertTo-Json -Compress)"
  }catch{$restoreError=$_.Exception.Message}
  if($published -and (Test-Path $published)){Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue}
  Remove-Item $stdout,$stderr -Force -ErrorAction SilentlyContinue
  foreach($name in @('ASPNETCORE_ENVIRONMENT','CHROME_PATH','BLUENT_NATIVE_HC_SCHEME')){
    $old=$oldEnvironment[$name]
    if($null -eq $old){Remove-Item "Env:$name" -ErrorAction SilentlyContinue}else{Set-Item "Env:$name" $old}
  }
}
if($restoreError){throw "Windows High Contrast restoration failed: $restoreError"}
if($exitCode -ne 0){throw "Native Windows High Contrast $Scheme MessageBar probe failed with exit code $exitCode"}