param([ValidateSet("Black","White")][string]$Scheme="Black")
$ErrorActionPreference="Stop"
$repo=(Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$helper=Join-Path $PSScriptRoot "v3_issue418_native_highcontrast.ps1"
$probe=Join-Path $PSScriptRoot "probe_v3_mditab_native_highcontrast.mjs"
$edge="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if(-not (Test-Path $edge)){throw "Edge not found: $edge"}
if(-not (Test-Path $probe)){throw "Probe not found: $probe"}
$original=(& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
if(-not $original.success){throw "Unable to read original native High Contrast state."}
$oldChrome=$env:CHROME_PATH; $oldCI=$env:CI; $oldScheme=$env:BLUENT_NATIVE_HC_SCHEME; $oldNative=$env:BLUENT_MDITAB_NATIVE_HC; $oldPrefix=$env:BLUENT_MDITAB_PROFILE_PREFIX
$profilePrefix="bluent-mdi492-native-hc-$([Guid]::NewGuid().ToString('N'))-"
$exitCode=1; $restoreError=$null; $testState=$null; $restored=$null
$reportPath=Join-Path $repo "docs\v3\quality\evidence\issue-492\windows-edge-native-hc-$($Scheme.ToLower())-report.json"
try {
  $themeFile=if($Scheme -eq "Black"){"hcblack.theme"}else{"hcwhite.theme"}
  $theme=Join-Path $env:SystemRoot (Join-Path "Resources\Ease of Access Themes" $themeFile)
  if(-not (Test-Path $theme)){throw "Built-in High Contrast $Scheme theme not found: $theme"}
  $nextFlags=[uint32]([uint32]$original.flags -bor [uint32]1)
  $schemeName="High Contrast $Scheme"
  $enabled=(& powershell.exe -NoProfile -NonInteractive -File $helper -Action set -Flags $nextFlags -Scheme $schemeName | ConvertFrom-Json)
  if(-not $enabled.success -or -not $enabled.enabled -or $enabled.scheme -ne $schemeName){throw "Failed to enable native High Contrast $Scheme."}
  $testState=(& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
  if(-not $testState.enabled -or $testState.scheme -ne $schemeName){throw "Native High Contrast did not remain at requested scheme."}

  $env:CHROME_PATH=$edge; $env:CI="1"; $env:BLUENT_NATIVE_HC_SCHEME=$Scheme
  $env:BLUENT_MDITAB_NATIVE_HC="1"; $env:BLUENT_MDITAB_PROFILE_PREFIX=$profilePrefix
  Push-Location $repo
  try {
    $stdout=Join-Path $env:TEMP "bluent492-native-hc-$($Scheme.ToLower())-stdout.log"
    $stderr=Join-Path $env:TEMP "bluent492-native-hc-$($Scheme.ToLower())-stderr.log"
    & node $probe 1>$stdout 2>$stderr
    $exitCode=$LASTEXITCODE
    if(Test-Path $stdout){Get-Content $stdout | Select-Object -Last 80}
    if($exitCode -ne 0 -and (Test-Path $stderr)){Get-Content $stderr | Select-Object -Last 30}
  } finally { Pop-Location }
} finally {
  try {
    for($attempt=0;$attempt -lt 6;$attempt++){
      $matching=Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) }
      if(-not $matching){break}
      foreach($process in $matching){& taskkill.exe /PID $process.ProcessId /T /F 2>$null | Out-Null}
      Start-Sleep -Milliseconds 300
    }
  } catch { Write-Warning "Isolated Edge profile cleanup: $($_.Exception.Message)" }

  try {
    $restoredSet=(& powershell.exe -NoProfile -NonInteractive -File $helper -Action set -Flags ([uint32]$original.flags) -Scheme ([string]$original.scheme) | ConvertFrom-Json)
    $restored=(& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
    if(-not $restoredSet.success -or $restored.flags -ne $original.flags -or $restored.scheme -ne $original.scheme){throw ("Windows High Contrast restoration mismatch: "+($restored|ConvertTo-Json -Compress))}
    Write-Output ("RESTORED="+($restored|ConvertTo-Json -Compress))
  } catch { $restoreError=$_.Exception.Message }

  foreach($pair in @(@("CHROME_PATH",$oldChrome),@("CI",$oldCI),@("BLUENT_NATIVE_HC_SCHEME",$oldScheme),@("BLUENT_MDITAB_NATIVE_HC",$oldNative),@("BLUENT_MDITAB_PROFILE_PREFIX",$oldPrefix))){
    if($null -eq $pair[1]){Remove-Item ("Env:"+$pair[0]) -ErrorAction SilentlyContinue}else{Set-Item ("Env:"+$pair[0]) $pair[1]}
  }

  if(Test-Path $reportPath){
    try {
      $report=Get-Content $reportPath -Raw | ConvertFrom-Json
      $report | Add-Member -Force -NotePropertyName windowsHighContrastState -NotePropertyValue ([pscustomobject]@{original=$original;test=$testState;restored=$restored;restoredExactly=($null -eq $restoreError)})
      $report | ConvertTo-Json -Depth 16 | Set-Content $reportPath -Encoding utf8
    } catch { Write-Warning "Could not enrich native High Contrast report: $($_.Exception.Message)" }
  }
}
if($restoreError){throw "Native High Contrast state restoration failed: $restoreError"}
if($exitCode -ne 0){throw "Native MdiTab High Contrast $Scheme probe failed with exit code $exitCode"}
