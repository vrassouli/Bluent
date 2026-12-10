param([ValidateSet('Black','White')][string]$Scheme='Black')
$ErrorActionPreference='Stop'
$repo=(Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$helper=Join-Path $PSScriptRoot 'v3_issue418_native_highcontrast.ps1'
$probe=Join-Path $PSScriptRoot 'probe_v3_tablist_native_highcontrast.mjs'
$edge='C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
if(-not (Test-Path $edge)){throw "Edge not found: $edge"}
if(-not (Test-Path $probe)){throw "Probe not found: $probe"}
$original=(& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
if(-not $original.success){throw 'Unable to read the original Windows High Contrast state.'}
$oldChrome=$env:CHROME_PATH; $oldCI=$env:CI; $oldScheme=$env:BLUENT_NATIVE_HC_SCHEME
$exitCode=1; $restoreError=$null
try {
  $themeFile=if($Scheme -eq 'Black'){'hcblack.theme'}else{'hcwhite.theme'}
  $theme=Join-Path $env:SystemRoot (Join-Path 'Resources\Ease of Access Themes' $themeFile)
  if(-not (Test-Path $theme)){throw "Built-in High Contrast $Scheme theme not found: $theme"}
  $nextFlags=[uint32]([uint32]$original.flags -bor [uint32]1)
  $schemeName="High Contrast $Scheme"
  $enabled=(& powershell.exe -NoProfile -NonInteractive -File $helper -Action set -Flags $nextFlags -Scheme $schemeName | ConvertFrom-Json)
  if(-not $enabled.success -or -not $enabled.enabled -or $enabled.scheme -ne "High Contrast $Scheme"){throw "Failed to activate native High Contrast $Scheme."}
  $env:CHROME_PATH=$edge; $env:CI='1'; $env:BLUENT_NATIVE_HC_SCHEME=$Scheme
  Push-Location $repo
  try {
    $stdout=Join-Path $env:TEMP "bluent465-native-hc-$($Scheme.ToLower())-stdout.log"
    $stderr=Join-Path $env:TEMP "bluent465-native-hc-$($Scheme.ToLower())-stderr.log"
    & node $probe 1>$stdout 2>$stderr; $exitCode=$LASTEXITCODE
    $reportPath=Join-Path $repo "docs\v3\quality\evidence\issue-465\windows-edge-native-hc-$($Scheme.ToLower())-report.json"
    if(Test-Path $reportPath){$report=Get-Content $reportPath -Raw | ConvertFrom-Json; Write-Output ("REPORT scheme={0}; browser={1}; pass={2}; fail={3}; capturedAt={4}" -f $report.nativeHighContrast.scheme,$report.browser,$report.pass,$report.fail,$report.capturedAt)}
    if($exitCode -ne 0){Get-Content $stderr -ErrorAction SilentlyContinue | Select-Object -Last 25; Get-Content $stdout -ErrorAction SilentlyContinue | Select-Object -Last 35}
  } finally { Pop-Location }
} finally {
  try {
    $restored=(& powershell.exe -NoProfile -NonInteractive -File $helper -Action set -Flags ([uint32]$original.flags) -Scheme ([string]$original.scheme) | ConvertFrom-Json)
    $readback=(& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
    if(-not $restored.success -or $readback.flags -ne $original.flags -or $readback.scheme -ne $original.scheme){throw ('Windows High Contrast restoration mismatch: '+($readback|ConvertTo-Json -Compress))}
    Write-Output ('RESTORED='+($readback|ConvertTo-Json -Compress))
  } catch { $restoreError=$_.Exception.Message }
  if($null -eq $oldChrome){Remove-Item Env:CHROME_PATH -ErrorAction SilentlyContinue}else{$env:CHROME_PATH=$oldChrome}
  if($null -eq $oldCI){Remove-Item Env:CI -ErrorAction SilentlyContinue}else{$env:CI=$oldCI}
  if($null -eq $oldScheme){Remove-Item Env:BLUENT_NATIVE_HC_SCHEME -ErrorAction SilentlyContinue}else{$env:BLUENT_NATIVE_HC_SCHEME=$oldScheme}
}
if($restoreError){throw "High Contrast state restoration failed: $restoreError"}
if($exitCode -ne 0){throw "Native Windows High Contrast $Scheme TabList probe failed with exit code $exitCode"}
