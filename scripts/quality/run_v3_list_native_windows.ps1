param([string]$Scheme = "High Contrast White")
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$runId = [guid]::NewGuid().ToString("N")
$helper = Join-Path $PSScriptRoot 'v3_issue418_native_highcontrast.ps1'
$original = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
if (-not $original.success) { throw "Could not read the initial Windows High Contrast state." }
$nvdaExe = 'C:\Program Files\NVDA\nvda.exe'
$edgeExe = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
if (-not (Test-Path $nvdaExe)) { throw "NVDA executable not found: $nvdaExe" }
if (-not (Test-Path $edgeExe)) { throw "Edge executable not found: $edgeExe" }
if (Get-CimInstance Win32_Process -Filter "Name='nvda.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains('bluent-v3-468-nvda-profile-') }) { throw "An isolated List NVDA QA session is already running." }

$published = Join-Path $env:TEMP ("bluent-v3-468-native-ssr-" + $runId)
$nvdaProfile = Join-Path $env:TEMP ("bluent-v3-468-nvda-profile-" + $runId)
$nvdaLog = Join-Path $env:TEMP ("bluent-v3-468-nvda-" + $runId + ".log")
$hostStdout = Join-Path $env:TEMP ("bluent-v3-468-native-host-" + $runId + ".log")
$hostStderr = Join-Path $env:TEMP ("bluent-v3-468-native-host-" + $runId + ".err.log")
$nvdaProcess = $null
$hostProcess = $null
$oldEnvironment = @{
  ASPNETCORE_ENVIRONMENT=$env:ASPNETCORE_ENVIRONMENT
  CHROME_PATH=$env:CHROME_PATH
  BLUENT_NVDA_PID=$env:BLUENT_NVDA_PID
  BLUENT_NVDA_VERSION=$env:BLUENT_NVDA_VERSION
  BLUENT_NVDA_LOG=$env:BLUENT_NVDA_LOG
}
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0)
try { $listener.Start(); $port=$listener.LocalEndpoint.Port } finally { $listener.Stop() }
$baseUrl = "http://127.0.0.1:$port"
$originalFlags = [uint32]$original.flags
$enabledFlags = [uint32]($originalFlags -bor [uint32]1)
try {
  if ($Scheme -ne "High Contrast White") { throw "This host's recorded native scheme is High Contrast White; refusing to switch schemes." }
  $schemeFile = Join-Path $env:SystemRoot 'Resources\Ease of Access Themes\hcwhite.theme'
  if (-not (Test-Path $schemeFile)) { throw "Windows built-in High Contrast White theme file not found: $schemeFile" }
  $set = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action set -Flags $enabledFlags -Scheme $Scheme | ConvertFrom-Json)
  if (-not $set.success -or -not $set.enabled -or $set.scheme -ne $Scheme) { throw "Could not enable native $Scheme." }
  $readback = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
  if (-not $readback.enabled -or $readback.flags -ne $enabledFlags -or $readback.scheme -ne $Scheme) { throw "Native High Contrast readback mismatch: $($readback | ConvertTo-Json -Compress)" }

  New-Item -ItemType Directory -Force -Path $nvdaProfile | Out-Null
  $userConfig = Join-Path $env:APPDATA 'nvda'
  if (Test-Path $userConfig) { Copy-Item (Join-Path $userConfig '*') -Destination $nvdaProfile -Recurse -Force }
  $nvdaIni = Join-Path $nvdaProfile 'nvda.ini'
  if (-not (Test-Path $nvdaIni)) { Set-Content -Path $nvdaIni -Value '' -Encoding UTF8 }
  $iniText = [IO.File]::ReadAllText($nvdaIni)
  if ($iniText -notmatch '(?m)^\[speechViewer\]\s*$') { $iniText += [Environment]::NewLine + '[speechViewer]' + [Environment]::NewLine }
  if ($iniText -match '(?m)^showSpeechViewerAtStartup\s*=') {
    $iniText = [regex]::Replace($iniText,'(?m)^showSpeechViewerAtStartup\s*=\s*.*$','showSpeechViewerAtStartup = True')
  } else {
    $iniText = [regex]::Replace($iniText,'(?m)^\[speechViewer\]\s*$',"[speechViewer]" + [Environment]::NewLine + "showSpeechViewerAtStartup = True")
  }
  [IO.File]::WriteAllText($nvdaIni,$iniText,[Text.UTF8Encoding]::new($false))
  $nvdaProcess = Start-Process -FilePath $nvdaExe -ArgumentList @("--config-path=$nvdaProfile","--log-file=$nvdaLog","--debug-logging","--no-sr-flag") -PassThru
  $nvdaPid = $nvdaProcess.Id
  Add-Type -AssemblyName UIAutomationClient
  Add-Type -AssemblyName UIAutomationTypes
  $speechWindow = $null
  $automationRoot = [System.Windows.Automation.AutomationElement]::RootElement
  $pidCondition = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ProcessIdProperty,$nvdaPid)
  for ($attempt=0; $attempt -lt 80; $attempt++) {
    if ($nvdaProcess.HasExited) { throw "NVDA exited before Speech Viewer appeared. See $nvdaLog" }
    $candidate = $automationRoot.FindFirst([System.Windows.Automation.TreeScope]::Children,$pidCondition)
    if ($candidate -and $candidate.Current.Name -match 'Speech Viewer') { $speechWindow = $candidate; break }
    Start-Sleep -Milliseconds 250
  }
  if (-not $speechWindow) { throw "NVDA Speech Viewer not found for PID $nvdaPid. See $nvdaLog" }
  $env:BLUENT_NVDA_PID = [string]$nvdaPid
  $env:BLUENT_NVDA_VERSION = (Get-Item $nvdaExe).VersionInfo.ProductVersion
  $env:BLUENT_NVDA_LOG = $nvdaLog

  $project = Join-Path $repo 'src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj'
  & dotnet publish $project --configuration Release --no-restore --output $published --verbosity quiet
  if ($LASTEXITCODE -ne 0) { throw "Production-published InteractiveServer build failed." }
  $entry = Join-Path $published 'Bluent.UI.Demo.SSR.dll'
  if (-not (Test-Path $entry)) { throw "Published SSR entry assembly missing." }
  $env:ASPNETCORE_ENVIRONMENT = 'Production'
  $hostProcess = Start-Process dotnet -WorkingDirectory $published -ArgumentList @($entry,'--urls',$baseUrl) -PassThru -WindowStyle Hidden -RedirectStandardOutput $hostStdout -RedirectStandardError $hostStderr
  $ready = $false
  for ($i=0; $i -lt 150; $i++) {
    if ($hostProcess.HasExited) { throw "InteractiveServer host exited. See $hostStdout $hostStderr" }
    try { $response=Invoke-WebRequest ($baseUrl + '/compatibility/lists-server') -UseBasicParsing -TimeoutSec 3; if ($response.StatusCode -eq 200) { $ready=$true; break } } catch {}
    Start-Sleep -Milliseconds 400
  }
  if (-not $ready) { throw "Production InteractiveServer route did not become ready." }
  $env:CHROME_PATH = $edgeExe
  Write-Output "List native acceptance: Windows $Scheme / Edge headed / production InteractiveServer / NVDA $env:BLUENT_NVDA_VERSION"
  Push-Location $repo
  try {
    & node scripts/quality/probe_v3_list_native_windows.mjs $baseUrl
    if ($LASTEXITCODE -ne 0) { throw "List native High Contrast / NVDA probe failed." }
  } finally { Pop-Location }
}
finally {
  if ($hostProcess -and -not $hostProcess.HasExited) { Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue }
  if ($nvdaProcess) {
    $owned = Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'nvda.exe' -and $_.ProcessId -eq $nvdaProcess.Id -and $_.CommandLine -and $_.CommandLine.Contains($nvdaProfile) }
    if ($owned) { Stop-Process -Id $nvdaProcess.Id -Force -ErrorAction SilentlyContinue }
    Start-Sleep -Milliseconds 500
    $children = Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($nvdaProfile) -and $_.Name -match '^nvda(_uiAccess)?\.exe$' }
    foreach ($child in $children) { Stop-Process -Id $child.ProcessId -Force -ErrorAction SilentlyContinue }
    if (Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($nvdaProfile) -and $_.Name -match '^nvda(_uiAccess)?\.exe$' }) { throw "Isolated NVDA process cleanup incomplete." }
  }
  if ($published -and (Test-Path $published)) { Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue }
  if ($nvdaProfile -and (Test-Path $nvdaProfile)) { Remove-Item -LiteralPath $nvdaProfile -Recurse -Force -ErrorAction SilentlyContinue }
  $restore = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action set -Flags $originalFlags -Scheme ([string]$original.scheme) | ConvertFrom-Json)
  $final = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
  if (-not $restore.success -or -not $final.success -or $final.flags -ne $originalFlags -or $final.enabled -ne $original.enabled -or $final.scheme -ne $original.scheme) {
    throw "Windows High Contrast settings were not restored exactly. Initial=$($original | ConvertTo-Json -Compress) Final=$($final | ConvertTo-Json -Compress)"
  }
  foreach ($name in $oldEnvironment.Keys) {
    if ($null -eq $oldEnvironment[$name]) { Remove-Item "Env:$name" -ErrorAction SilentlyContinue } else { Set-Item "Env:$name" $oldEnvironment[$name] }
  }
  Write-Output "Native Windows High Contrast state restored exactly: $($final | ConvertTo-Json -Compress)"
}
