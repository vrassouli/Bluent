$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$helper = Join-Path $PSScriptRoot 'v3_issue418_native_highcontrast.ps1'
$runId = [guid]::NewGuid().ToString('N')
$published = Join-Path $env:TEMP "bluent-v3-487-native-published-$runId"
$stdout = Join-Path $env:TEMP "bluent-v3-487-native-host-$runId.out.log"
$stderr = Join-Path $env:TEMP "bluent-v3-487-native-host-$runId.err.log"
$project = Join-Path $repo 'src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj'
$evidence = Join-Path $repo 'docs/v3/quality/evidence/issue-487/native-windows-high-contrast'
$programFilesX86 = [Environment]::GetEnvironmentVariable("ProgramFiles(x86)")
$edgeCandidates = @("$programFilesX86\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")
$edge = $edgeCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw 'Microsoft Edge executable not found.' }
$originalEnvironment = $env:ASPNETCORE_ENVIRONMENT
$originalBrowser = $env:BLUENT_GAUGE_BROWSER_PATH
$originalProfilePrefix = $env:BLUENT_GAUGE_PROFILE_PREFIX
$original = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
if (-not $original.success) { throw 'Could not read original Windows High Contrast state.' }
$flagsEnabled = [uint32]([uint32]$original.flags -bor [uint32]1)
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
$base = "http://127.0.0.1:$port"
$hostProcess = $null
$testState = $null
$probeExit = 1
$restore = $null
$finalState = $null
$manifest = [ordered]@{
  issue = 487
  capturedAt = (Get-Date).ToUniversalTime().ToString('o')
  host = $env:COMPUTERNAME
  os = (Get-CimInstance Win32_OperatingSystem).Caption
  scheme = 'High Contrast Black'
  original = $original
  browser = $edge
  renderMode = 'Production-published InteractiveServer / headed Edge'
  emulatedMedia = $false
}
try {
  New-Item -ItemType Directory -Force -Path $evidence | Out-Null
  $set = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action set -Flags $flagsEnabled -Scheme 'High Contrast Black' | ConvertFrom-Json)
  if (-not $set.success -or -not $set.enabled -or $set.flags -ne $flagsEnabled -or $set.scheme -ne 'High Contrast Black') {
    throw "Native High Contrast activation failed: $($set | ConvertTo-Json -Compress)"
  }
  $testState = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
  if (-not $testState.enabled -or $testState.scheme -ne 'High Contrast Black') { throw 'High Contrast state readback mismatch.' }
  $manifest.testState = $testState
  Push-Location $repo
  try {
    & dotnet publish $project --configuration Release --no-restore --output $published --nologo --verbosity quiet
    if ($LASTEXITCODE -ne 0) { throw "Production SSR publish failed: $LASTEXITCODE" }
  } finally { Pop-Location }
  $env:ASPNETCORE_ENVIRONMENT = 'Production'
  $entry = Join-Path $published 'Bluent.UI.Demo.SSR.dll'
  $hostProcess = Start-Process dotnet -WorkingDirectory $published -ArgumentList @($entry, '--urls', $base) -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
  $ready = $false
  for ($i = 0; $i -lt 150; $i++) {
    if ($hostProcess.HasExited) { throw "Production SSR host exited: $(Get-Content $stderr -Raw -ErrorAction SilentlyContinue)" }
    try {
      $response = Invoke-WebRequest ($base + '/compatibility/gauge-server') -UseBasicParsing -TimeoutSec 2
      if ($response.StatusCode -eq 200 -and $response.Content.Contains('gauge-server-meter') -and $response.Content.Contains('gauge-server-ready')) { $ready = $true; break }
    } catch {}
    Start-Sleep -Milliseconds 350
  }
  if (-not $ready) { throw 'Production Gauge InteractiveServer route did not become ready.' }
  $env:BLUENT_GAUGE_BROWSER_PATH = $edge
  $env:BLUENT_GAUGE_PROFILE_PREFIX = "bui-gauge-native-$runId-"
  Write-Output "Running real Windows High Contrast Black with headed Edge on $base"
  Push-Location $repo
  try {
    & node 'scripts/quality/probe_v3_gauge_native_highcontrast.mjs' $base
    $probeExit = $LASTEXITCODE
    if ($probeExit -ne 0) { throw "Native High Contrast browser probe failed: $probeExit" }
  } finally { Pop-Location }
}
catch {
  $manifest.error = $_.Exception.Message
  throw
}
finally {
  if ($hostProcess -and -not $hostProcess.HasExited) {
    & taskkill.exe /PID $hostProcess.Id /T /F 2>$null | Out-Null
  }
  if ($env:BLUENT_GAUGE_PROFILE_PREFIX) {
    $remaining = @()
    for ($attempt = 0; $attempt -lt 25; $attempt++) {
      $remaining = @(Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'msedge.exe' -and $_.CommandLine -and $_.CommandLine.Contains($env:BLUENT_GAUGE_PROFILE_PREFIX) })
      if ($remaining.Count -eq 0) { break }
      foreach ($item in $remaining) { Stop-Process -Id ([int]$item.ProcessId) -Force -ErrorAction SilentlyContinue }
      Start-Sleep -Milliseconds 250
    }
    if ($remaining.Count -gt 0) { $manifest.edgeCleanupIncomplete = $true }
  }
  if (Test-Path $published) { Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue }
  $restore = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action set -Flags ([uint32]$original.flags) -Scheme ([string]$original.scheme) | ConvertFrom-Json)
  $finalState = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
  $manifest.restored = $finalState
  $manifest.restoredExactly = [bool]($restore.success -and $finalState.success -and $finalState.flags -eq $original.flags -and $finalState.enabled -eq $original.enabled -and $finalState.scheme -eq $original.scheme)
  $manifest.probeExitCode = $probeExit
  $manifest.finishedAt = (Get-Date).ToUniversalTime().ToString('o')
  $manifest | ConvertTo-Json -Depth 8 | Set-Content -Path (Join-Path $evidence 'windows-native-high-contrast-state.json') -Encoding UTF8
  $env:ASPNETCORE_ENVIRONMENT = $originalEnvironment
  $env:BLUENT_GAUGE_BROWSER_PATH = $originalBrowser
  $env:BLUENT_GAUGE_PROFILE_PREFIX = $originalProfilePrefix
  if (-not $manifest.restoredExactly) { throw "Original Windows High Contrast state was not restored exactly: $($finalState | ConvertTo-Json -Compress)" }
  if ($manifest.edgeCleanupIncomplete) { throw 'Isolated native QA Edge process cleanup was incomplete.' }
  Write-Output "Original Windows High Contrast settings restored exactly: $($finalState | ConvertTo-Json -Compress)"
  if (Test-Path $stderr) { Write-Output "SSR stderr log: $stderr"; Get-Content $stderr -Tail 15 }
}
