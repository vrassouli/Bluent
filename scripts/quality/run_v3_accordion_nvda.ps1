$ErrorActionPreference='Stop'
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path;$runId=[guid]::NewGuid().ToString('N')
$edge='C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe';if(-not(Test-Path $edge)){$edge='C:\Program Files\Microsoft\Edge\Application\msedge.exe'};if(-not(Test-Path $edge)){throw 'Microsoft Edge not found'}
$nvdaExe='C:\Program Files\NVDA\nvda.exe';if(-not(Test-Path $nvdaExe)){throw 'NVDA not installed'}
$existing=@(Get-CimInstance Win32_Process -Filter "Name='nvda.exe'" | Where-Object {$_.CommandLine -and $_.CommandLine -notmatch [regex]::Escape($runId)});if($existing.Count -gt 0){throw 'Existing NVDA session detected; will not disrupt a user screen-reader session.'}
$nvdaProfile=Join-Path $env:TEMP ("bluent-v3-469-nvda-profile-"+$runId);$nvdaLog=Join-Path $env:TEMP ("bluent-v3-469-nvda-"+$runId+'.log');$nvdaProcess=$null;$hostProcess=$null
$oldEnvironment=$env:ASPNETCORE_ENVIRONMENT;$oldBrowser=$env:BLUENT_NVDA_BROWSER;$oldPid=$env:BLUENT_NVDA_PID;$oldVersion=$env:BLUENT_NVDA_VERSION;$oldLog=$env:BLUENT_NVDA_LOG
$listener=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0);try{$listener.Start();$port=$listener.LocalEndpoint.Port}finally{$listener.Stop()};$baseUrl="http://127.0.0.1:$port"
try{
 New-Item -ItemType Directory -Force -Path $nvdaProfile|Out-Null;$userConfig=Join-Path $env:APPDATA 'nvda';if(Test-Path $userConfig){Copy-Item (Join-Path $userConfig '*') -Destination $nvdaProfile -Recurse -Force}
 $ini=Join-Path $nvdaProfile 'nvda.ini';if(-not(Test-Path $ini)){Set-Content $ini '' -Encoding UTF8};$iniText=[IO.File]::ReadAllText($ini)
 if($iniText -notmatch '(?m)^\[speechViewer\]\s*$'){$iniText+="`r`n[speechViewer]`r`n"};if($iniText -match '(?m)^showSpeechViewerAtStartup\s*='){$iniText=[regex]::Replace($iniText,'(?m)^showSpeechViewerAtStartup\s*=\s*.*$','showSpeechViewerAtStartup = True')}else{$iniText=[regex]::Replace($iniText,'(?m)^\[speechViewer\]\s*$',"[speechViewer]`r`nshowSpeechViewerAtStartup = True")};[IO.File]::WriteAllText($ini,$iniText,[Text.UTF8Encoding]::new($false))
 $nvdaProcess=Start-Process -FilePath $nvdaExe -ArgumentList @('--config-path='+$nvdaProfile,'--log-file='+$nvdaLog,'--debug-logging','--no-sr-flag') -PassThru;$nvdaPid=$nvdaProcess.Id
 Add-Type -AssemblyName UIAutomationClient;Add-Type -AssemblyName UIAutomationTypes;$root=[System.Windows.Automation.AutomationElement]::RootElement;$condition=New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ProcessIdProperty,$nvdaPid);$speech=$null
 for($i=0;$i -lt 100;$i++){if($nvdaProcess.HasExited){throw "NVDA exited before Speech Viewer appeared. $nvdaLog"};$candidate=$root.FindFirst([System.Windows.Automation.TreeScope]::Children,$condition);if($candidate -and $candidate.Current.Name -match 'Speech Viewer'){$speech=$candidate;break};Start-Sleep -Milliseconds 300};if(-not $speech){throw "NVDA Speech Viewer did not appear. $nvdaLog"}
 $env:BLUENT_NVDA_PID=[string]$nvdaPid;$env:BLUENT_NVDA_VERSION=(Get-Item $nvdaExe).VersionInfo.ProductVersion;$env:BLUENT_NVDA_LOG=$nvdaLog;$env:BLUENT_NVDA_BROWSER=$edge;$env:ASPNETCORE_ENVIRONMENT='Development'
 Write-Output "NVDA started: PID=$nvdaPid Version=$env:BLUENT_NVDA_VERSION SpeechViewer=$($speech.Current.Name)"
 Push-Location $repo;try{
  & dotnet build 'src/Bluent.UI.Demo/Bluent.UI.Demo.csproj' --configuration Debug --no-restore -warnaserror --nologo --verbosity quiet;if($LASTEXITCODE -ne 0){throw 'Accordion WebAssembly demo build failed'}
  $stdout=Join-Path $env:TEMP "bluent-v3-469-nvda-$runId-host.log";$stderr=Join-Path $env:TEMP "bluent-v3-469-nvda-$runId-host.err.log";$project=Join-Path $repo 'src\Bluent.UI.Demo\Bluent.UI.Demo.csproj'
  $hostProcess=Start-Process dotnet -WorkingDirectory $repo -ArgumentList @('run','--project',$project,'--configuration','Debug','--no-build','--no-launch-profile','--urls',$baseUrl) -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
  $ready=$false;for($i=0;$i -lt 150;$i++){if($hostProcess.HasExited){throw "Demo host exited: $(Get-Content $stderr -Raw -ErrorAction SilentlyContinue)"};try{$response=Invoke-WebRequest ($baseUrl+'/components/accordions') -UseBasicParsing -TimeoutSec 3;if($response.StatusCode -eq 200){$ready=$true;break}}catch{};Start-Sleep -Milliseconds 350};if(-not $ready){throw 'Accordion showcase did not become ready'}
  & node 'scripts/quality/probe_v3_accordion_nvda.mjs' $baseUrl;if($LASTEXITCODE -ne 0){throw 'Accordion NVDA speech acceptance probe failed'}
 }finally{Pop-Location}
}finally{
 if($hostProcess -and -not $hostProcess.HasExited){Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue}
 if($nvdaProcess){$owned=@(Get-CimInstance Win32_Process|Where-Object {$_.Name -eq 'nvda.exe' -and $_.CommandLine -and $_.CommandLine.Contains($nvdaProfile)});foreach($p in $owned){Stop-Process -Id ([int]$p.ProcessId) -Force -ErrorAction SilentlyContinue};Start-Sleep -Milliseconds 600;$children=@(Get-CimInstance Win32_Process|Where-Object {$_.CommandLine -and $_.CommandLine.Contains($nvdaProfile) -and $_.Name -match '^nvda(_uiAccess)?\.exe$'});foreach($p in $children){Stop-Process -Id ([int]$p.ProcessId) -Force -ErrorAction SilentlyContinue};$left=@(Get-CimInstance Win32_Process|Where-Object {$_.CommandLine -and $_.CommandLine.Contains($nvdaProfile) -and $_.Name -match '^nvda(_uiAccess)?\.exe$'});if($left.Count -gt 0){throw 'Owned NVDA process remained after cleanup'};Write-Output "Owned NVDA processes stopped: $($owned.Count)"}
 if($nvdaProfile -and (Test-Path $nvdaProfile)){Remove-Item -LiteralPath $nvdaProfile -Recurse -Force -ErrorAction SilentlyContinue}
 $env:ASPNETCORE_ENVIRONMENT=$oldEnvironment;$env:BLUENT_NVDA_BROWSER=$oldBrowser;$env:BLUENT_NVDA_PID=$oldPid;$env:BLUENT_NVDA_VERSION=$oldVersion;$env:BLUENT_NVDA_LOG=$oldLog
}
