[CmdletBinding()]
param(
    [ValidateSet("High Contrast Black", "High Contrast White")]
    [string]$Scheme = "High Contrast Black",
    [string]$OutputDirectory = "docs/v3/quality/evidence/issue-475/native-windows-high-contrast"
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$helper = Join-Path $PSScriptRoot 'v3_issue418_native_highcontrast.ps1'
$runId = [guid]::NewGuid().ToString("N")
$profilePrefix = "bluent-v3-475-datalist-native-$runId-"
$published = Join-Path $env:TEMP "bluent-v3-475-datalist-native-published-$runId"
$hostStdout = Join-Path $env:TEMP "bluent-v3-475-datalist-native-host-$runId.out.log"
$hostStderr = Join-Path $env:TEMP "bluent-v3-475-datalist-native-host-$runId.err.log"
$project = Join-Path $repo "src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj"
$evidencePath = Join-Path $repo $OutputDirectory
$envBefore = @{
    ASPNETCORE_ENVIRONMENT=$env:ASPNETCORE_ENVIRONMENT
    BLUENT_DATALIST_HEADFUL=$env:BLUENT_DATALIST_HEADFUL
    BLUENT_DATALIST_NATIVE_HC=$env:BLUENT_DATALIST_NATIVE_HC
    BLUENT_DATALIST_PROFILE_PREFIX=$env:BLUENT_DATALIST_PROFILE_PREFIX
}
$original = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
if (-not $original.success) { throw "Could not read initial native Windows High Contrast state." }
$flagsEnabled = [uint32]([uint32]$original.flags -bor [uint32]1)
$programFilesX86 = [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')
$edge = @("$programFilesX86\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw "Microsoft Edge executable not found." }
$themeFile = if ($Scheme -eq "High Contrast Black") { "hcblack.theme" } else { "hcwhite.theme" }
if (-not (Test-Path (Join-Path $env:SystemRoot "Resources\Ease of Access Themes\$themeFile"))) { throw "Windows theme is unavailable: $themeFile" }
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
$base = "http://127.0.0.1:$port"
$process = $null
try {
    $set = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action set -Flags $flagsEnabled -Scheme $Scheme | ConvertFrom-Json)
    if (-not $set.success -or -not $set.enabled -or $set.flags -ne $flagsEnabled -or $set.scheme -ne $Scheme) { throw "Native High Contrast activation failed: $($set | ConvertTo-Json -Compress)" }
    $readback = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
    if (-not $readback.enabled -or $readback.flags -ne $flagsEnabled -or $readback.scheme -ne $Scheme) { throw "Native High Contrast read-back mismatch." }

    Push-Location $repo
    try {
        & dotnet publish $project --configuration Release --no-restore --output $published --nologo --verbosity quiet
        if ($LASTEXITCODE -ne 0) { throw "Production SSR publish failed: $LASTEXITCODE" }
    } finally { Pop-Location }

    $env:ASPNETCORE_ENVIRONMENT = "Production"
    $entry = Join-Path $published "Bluent.UI.Demo.SSR.dll"
    $process = Start-Process dotnet -WorkingDirectory $published -ArgumentList @($entry, "--urls", $base) -PassThru -WindowStyle Hidden -RedirectStandardOutput $hostStdout -RedirectStandardError $hostStderr
    $ready = $false
    for ($i = 0; $i -lt 120; $i++) {
        if ($process.HasExited) { throw "Production SSR host exited before readiness." }
        try {
            $response = Invoke-WebRequest ($base + "/compatibility/data-lists-server") -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200 -and $response.Content.Contains("datalist-interactive-ready")) { $ready = $true; break }
        } catch { }
        Start-Sleep -Milliseconds 350
    }
    if (-not $ready) { throw "Production DataList SSR route did not become ready." }

    New-Item -ItemType Directory -Force -Path $evidencePath | Out-Null
    $manifest = [ordered]@{
        issue = 475
        capturedAt = (Get-Date).ToUniversalTime().ToString("o")
        host = $env:COMPUTERNAME
        scheme = $Scheme
        original = $original
        testState = $readback
        browser = $edge
        renderMode = "Production-published InteractiveServer"
    }
    $manifest | ConvertTo-Json -Depth 5 | Set-Content -Path (Join-Path $evidencePath 'windows-native-highcontrast-state.json') -Encoding UTF8

    $env:BLUENT_DATALIST_HEADFUL = "1"
    $env:BLUENT_DATALIST_NATIVE_HC = "1"
    $env:BLUENT_DATALIST_PROFILE_PREFIX = $profilePrefix
    Write-Output "Running native Windows $Scheme / headed Edge / production InteractiveServer DataList probe."
    Push-Location $repo
    try {
        & node "scripts/quality/probe_v3_datalist_server.mjs" $base $edge "Edge-Native" $evidencePath
        if ($LASTEXITCODE -ne 0) { throw "Native Windows DataList browser probe failed: $LASTEXITCODE" }
    } finally { Pop-Location }
}
finally {
    if ($process -and -not $process.HasExited) { & taskkill.exe /PID $process.Id /T /F 2>$null | Out-Null }
    $remaining = @()
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
        $remaining = @(Get-CimInstance Win32_Process | Where-Object { $_.Name -in @("chrome.exe","msedge.exe") -and $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
        if ($remaining.Count -eq 0) { break }
        foreach ($item in $remaining) { Stop-Process -Id ([int]$item.ProcessId) -Force -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 250
    }
    if ($remaining.Count -gt 0) { throw "Isolated native QA browser cleanup incomplete." }
    if (Test-Path $published) { Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue }

    $restore = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action set -Flags ([uint32]$original.flags) -Scheme ([string]$original.scheme) | ConvertFrom-Json)
    $finalState = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
    $manifestPath = Join-Path $evidencePath 'windows-native-highcontrast-state.json'
    if (Test-Path $manifestPath) {
        $manifestData = Get-Content $manifestPath -Raw | ConvertFrom-Json
        $manifestData | Add-Member -NotePropertyName restored -NotePropertyValue $finalState -Force
        $manifestData | Add-Member -NotePropertyName restoredExactly -NotePropertyValue ([bool]($restore.success -and $finalState.success -and $finalState.flags -eq $original.flags -and $finalState.enabled -eq $original.enabled -and $finalState.scheme -eq $original.scheme)) -Force
        $manifestData | ConvertTo-Json -Depth 6 | Set-Content -Path $manifestPath -Encoding UTF8
    }
    foreach ($name in $envBefore.Keys) {
        if ($null -eq $envBefore[$name]) { Remove-Item "Env:$name" -ErrorAction SilentlyContinue } else { Set-Item "Env:$name" $envBefore[$name] }
    }
    if (-not $restore.success -or -not $finalState.success -or $finalState.flags -ne $original.flags -or $finalState.enabled -ne $original.enabled -or $finalState.scheme -ne $original.scheme) {
        throw "Original native Windows High Contrast state was not restored exactly. Original=$($original | ConvertTo-Json -Compress) Final=$($finalState | ConvertTo-Json -Compress)"
    }
    Write-Output "Windows High Contrast state restored exactly: $($finalState | ConvertTo-Json -Compress)"
    if (Test-Path $hostStderr) { Write-Output "HOST STDERR: $hostStderr"; Get-Content $hostStderr -Tail 30 }
}