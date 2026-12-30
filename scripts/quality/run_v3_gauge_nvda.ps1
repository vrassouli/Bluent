$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$runId = [guid]::NewGuid().ToString('N')
$nvdaExe = 'C:\Program Files\NVDA\nvda.exe'
$programFilesX86 = [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')
$edge = Join-Path $programFilesX86 'Microsoft\Edge\Application\msedge.exe'
if (-not (Test-Path $nvdaExe)) { throw 'NVDA is not installed.' }
if (-not (Test-Path $edge)) { throw 'Microsoft Edge is not installed.' }
$existing = @(Get-CimInstance Win32_Process -Filter "Name='nvda.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine -notmatch '\s--version(?:\s|$)' })
if ($existing.Count -gt 0) { throw 'An NVDA process is already running; refusing to disrupt a screen-reader session.' }
$profile = Join-Path $env:TEMP ('bluent-v3-487-nvda-profile-' + $runId)
$log = Join-Path $env:TEMP ('bluent-v3-487-nvda-' + $runId + '.log')
$published = Join-Path $env:TEMP ('bluent-v3-487-ssr-' + $runId)
$stdout = Join-Path $env:TEMP ('bluent-v3-487-ssr-' + $runId + '.out.log')
$stderr = Join-Path $env:TEMP ('bluent-v3-487-ssr-' + $runId + '.err.log')
$project = Join-Path $repo 'src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj'
$nvda = $null;$hostProcess = $null
$old = @{
 ASPNETCORE_ENVIRONMENT=$env:ASPNETCORE_ENVIRONMENT
 BLUENT_NVDA_PID=$env:BLUENT_NVDA_PID
 BLUENT_NVDA_VERSION=$env:BLUENT_NVDA_VERSION
 BLUENT_NVDA_LOG=$env:BLUENT_NVDA_LOG
 BLUENT_NVDA_BROWSER=$env:BLUENT_NVDA_BROWSER
}
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0)
try { $listener.Start();$port=$listener.LocalEndpoint.Port } finally { $listener.Stop() }
$baseUrl = 'http://127.0.0.1:' + $port
try {
 New-Item -ItemType Directory -Force -Path $profile | Out-Null
 $userConfig = Join-Path $env:APPDATA 'nvda'
 if (Test-Path $userConfig) { Copy-Item (Join-Path $userConfig '*') -Destination $profile -Recurse -Force }
 $ini = Join-Path $profile 'nvda.ini'
 if (-not (Test-Path $ini)) { Set-Content $ini '' -Encoding UTF8 }
 $cfg = [IO.File]::ReadAllText($ini)
 if ($cfg -notmatch '(?m)^\[speechViewer\]\s*$') { $cfg += [Environment]::NewLine + '[speechViewer]' + [Environment]::NewLine }
 if ($cfg -match '(?m)^showSpeechViewerAtStartup\s*=') {
  $cfg = [regex]::Replace($cfg,'(?m)^showSpeechViewerAtStartup\s*=\s*.*$','showSpeechViewerAtStartup = True')
 } else {
  $cfg = [regex]::Replace($cfg,'(?m)^\[speechViewer\]\s*$','[speechViewer]' + [Environment]::NewLine + 'showSpeechViewerAtStartup = True')
 }
 [IO.File]::WriteAllText($ini,$cfg,[Text.UTF8Encoding]::new($false))
 $nvda = Start-Process -FilePath $nvdaExe -ArgumentList @('--config-path=' + $profile,'--log-file=' + $log,'--debug-logging','--no-sr-flag') -PassThru
 Add-Type -AssemblyName UIAutomationClient
 Add-Type -AssemblyName UIAutomationTypes
 $root = [System.Windows.Automation.AutomationElement]::RootElement
 $condition = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ProcessIdProperty,$nvda.Id)
 $viewer = $null
 for ($i=0;$i -lt 100;$i++) {
  if ($nvda.HasExited) { throw "NVDA exited before Speech Viewer appeared. Log: $log" }
  $candidate = $root.FindFirst([System.Windows.Automation.TreeScope]::Children,$condition)
  if ($candidate -and $candidate.Current.Name -match 'Speech Viewer') { $viewer=$candidate;break }
  Start-Sleep -Milliseconds 300
 }
 if (-not $viewer) { throw "NVDA Speech Viewer did not appear. Log: $log" }
 $env:BLUENT_NVDA_PID = [string]$nvda.Id
 $env:BLUENT_NVDA_VERSION = (Get-Item $nvdaExe).VersionInfo.ProductVersion
 $env:BLUENT_NVDA_LOG = $log
 $env:BLUENT_NVDA_BROWSER = $edge
 $env:ASPNETCORE_ENVIRONMENT = 'Production'
 Write-Output "NVDA started in isolated profile; version=$env:BLUENT_NVDA_VERSION; Speech Viewer ready."
 & dotnet publish $project --configuration Release --no-restore --output $published --nologo --verbosity quiet
 if ($LASTEXITCODE -ne 0) { throw "Production SSR publish failed with exit code $LASTEXITCODE." }
 $entry = Join-Path $published 'Bluent.UI.Demo.SSR.dll'
 if (-not (Test-Path $entry)) { throw 'Published SSR entry assembly missing.' }
 $hostProcess = Start-Process dotnet -WorkingDirectory $published -ArgumentList @($entry,'--urls',$baseUrl) -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
 $ready = $false
 for ($i=0;$i -lt 150;$i++) {
  if ($hostProcess.HasExited) { throw "Production SSR host exited: $(Get-Content $stderr -Raw -ErrorAction SilentlyContinue)" }
  try {
   $response = Invoke-WebRequest ($baseUrl + '/compatibility/gauge-server') -UseBasicParsing -TimeoutSec 3
   if ($response.StatusCode -eq 200 -and $response.Content.Contains('gauge-server-meter') -and $response.Content.Contains('gauge-server-ready')) { $ready=$true;break }
  } catch {}
  Start-Sleep -Milliseconds 350
 }
 if (-not $ready) { throw 'Production InteractiveServer Gauge route did not become ready.' }
 Write-Output "Production InteractiveServer Gauge ready: $baseUrl/compatibility/gauge-server"
 Push-Location $repo
 try {
  & node 'scripts/quality/probe_v3_gauge_nvda.mjs' $baseUrl
  if ($LASTEXITCODE -ne 0) { throw "Gauge NVDA probe failed: $LASTEXITCODE" }
 } finally { Pop-Location }
}
finally {
 if ($hostProcess -and -not $hostProcess.HasExited) {
  & taskkill.exe /PID $hostProcess.Id /T /F 2>$null | Out-Null
 }
 if ($nvda) {
  $owned = @(Get-CimInstance Win32_Process | Where-Object {$_.Name -match '^nvda(_uiAccess)?\.exe$' -and $_.CommandLine -and $_.CommandLine.Contains($profile)})
  foreach ($p in $owned) { Stop-Process -Id ([int]$p.ProcessId) -Force -ErrorAction SilentlyContinue }
  Start-Sleep -Milliseconds 500
  $left = @(Get-CimInstance Win32_Process | Where-Object {$_.Name -match '^nvda(_uiAccess)?\.exe$' -and $_.CommandLine -and $_.CommandLine.Contains($profile)})
  if ($left.Count -gt 0) { throw 'Owned isolated NVDA processes remain after cleanup.' }
  Write-Output ('Owned NVDA processes stopped: ' + $owned.Count)
 }
 if (Test-Path $profile) { Remove-Item -LiteralPath $profile -Recurse -Force -ErrorAction SilentlyContinue }
 if (Test-Path $published) { Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue }
 foreach ($name in @('ASPNETCORE_ENVIRONMENT','BLUENT_NVDA_PID','BLUENT_NVDA_VERSION','BLUENT_NVDA_LOG','BLUENT_NVDA_BROWSER')) {
  if ($null -eq $old[$name]) { Remove-Item ('Env:' + $name) -ErrorAction SilentlyContinue }
  else { Set-Item ('Env:' + $name) $old[$name] }
 }
 if (Test-Path $stderr) { Write-Output "SSR stderr log: $stderr"; Get-Content $stderr -Tail 10 }
}
