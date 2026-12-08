param(
    [ValidateSet("High Contrast Black", "High Contrast White")]
    [string]$Scheme = "High Contrast Black",
    [ValidateSet("Server")]
    [string]$Mode = "Server",
    [ValidateSet("Edge")]
    [string]$Browser = "Edge"
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$runId = [guid]::NewGuid().ToString('N')
$helper = Join-Path $PSScriptRoot 'v3_issue418_native_highcontrast.ps1'
$original = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
if (-not $original.success) { throw 'Could not read the initial Windows High Contrast state.' }
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
$baseUrl = "http://127.0.0.1:$port"
$route = '/compatibility/dropdown-selects-server'
$published = Join-Path $env:TEMP ("bluent-v3-463-native-hc-ssr-" + $runId)
$hostProcess = $null
$oldEnvironment = @{
    ASPNETCORE_ENVIRONMENT = $env:ASPNETCORE_ENVIRONMENT
    BLUENT_V3_DROPDOWNSELECT_MODE = $env:BLUENT_V3_DROPDOWNSELECT_MODE
    CHROME_PATH = $env:CHROME_PATH
    BLUENT_NATIVE_HC_SCHEME = $env:BLUENT_NATIVE_HC_SCHEME
}
try {
    $enabledFlags = [uint32]([uint32]$original.flags -bor [uint32]1)
    $schemeFile = if ($Scheme -eq "High Contrast Black") { "hcblack.theme" } else { "hcwhite.theme" }
    $schemePath = Join-Path $env:SystemRoot ("Resources\Ease of Access Themes\" + $schemeFile)
    if (-not (Test-Path -LiteralPath $schemePath)) { throw "Built-in Windows contrast theme file not found: $schemePath" }
    # Windows resolves Black reliably from its built-in theme file. The White theme is already the active user scheme on this host and must retain its canonical display name.
    $schemeArgument = if ($Scheme -eq "High Contrast Black") { $schemePath } else { $Scheme }
    $set = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action set -Flags $enabledFlags -Scheme $schemeArgument | ConvertFrom-Json)
    if (-not $set.success -or -not $set.enabled -or $set.scheme -ne $Scheme) { throw "Windows failed to enable native $Scheme." }
    $readback = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
    if (-not $readback.enabled -or $readback.flags -ne $enabledFlags -or $readback.scheme -ne $Scheme) { throw "Native High Contrast readback did not match $Scheme." }

    $project = Join-Path $repo 'src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj'
    & dotnet publish $project --configuration Release --no-restore --output $published --verbosity quiet
    if ($LASTEXITCODE -ne 0) { throw 'Production InteractiveServer publish failed.' }
    $entry = Join-Path $published 'Bluent.UI.Demo.SSR.dll'
    if (-not (Test-Path $entry)) { throw 'Published SSR assembly missing.' }
    $env:ASPNETCORE_ENVIRONMENT = 'Production'
    $env:BLUENT_V3_DROPDOWNSELECT_MODE = 'Server'
    $env:CHROME_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
    $env:BLUENT_NATIVE_HC_SCHEME = $Scheme
    $stdout = Join-Path $env:TEMP "bluent-v3-463-native-hc-$runId-stdout.log"
    $stderr = Join-Path $env:TEMP "bluent-v3-463-native-hc-$runId-stderr.log"
    $hostProcess = Start-Process dotnet -WorkingDirectory $published -ArgumentList @($entry, '--urls', $baseUrl) -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    $ready = $false
    for ($i = 0; $i -lt 150; $i++) {
        if ($hostProcess.HasExited) { throw "InteractiveServer host exited: $stdout $stderr" }
        try { $response = Invoke-WebRequest ($baseUrl + $route) -UseBasicParsing -TimeoutSec 3; if ($response.StatusCode -eq 200) { $ready = $true; break } } catch {}
        Start-Sleep -Milliseconds 400
    }
    if (-not $ready) { throw 'Production InteractiveServer host did not become ready.' }
    Write-Output "Native Windows High Contrast test: $Scheme / $Browser / $Mode / $baseUrl$route"
    Push-Location $repo
    try {
        & node scripts/quality/probe_v3_dropdownselect_native_highcontrast.mjs $baseUrl
        if ($LASTEXITCODE -ne 0) { throw "Native Windows High Contrast browser probe failed: $Scheme." }
    } finally { Pop-Location }
}
finally {
    if ($hostProcess -and -not $hostProcess.HasExited) { Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue }
    if (Test-Path $published) { Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue }
    $restore = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action set -Flags ([uint32]$original.flags) -Scheme ([string]$original.scheme) | ConvertFrom-Json)
    $final = (& powershell.exe -NoProfile -NonInteractive -File $helper -Action get | ConvertFrom-Json)
    if (-not $restore.success -or -not $final.success -or $final.flags -ne $original.flags -or $final.enabled -ne $original.enabled -or $final.scheme -ne $original.scheme) {
        throw "Windows accessibility settings did not restore exactly. Initial=$($original | ConvertTo-Json -Compress) Final=$($final | ConvertTo-Json -Compress)"
    }
    if ($null -eq $oldEnvironment.ASPNETCORE_ENVIRONMENT) { Remove-Item Env:ASPNETCORE_ENVIRONMENT -ErrorAction SilentlyContinue } else { $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment.ASPNETCORE_ENVIRONMENT }
    if ($null -eq $oldEnvironment.BLUENT_V3_DROPDOWNSELECT_MODE) { Remove-Item Env:BLUENT_V3_DROPDOWNSELECT_MODE -ErrorAction SilentlyContinue } else { $env:BLUENT_V3_DROPDOWNSELECT_MODE = $oldEnvironment.BLUENT_V3_DROPDOWNSELECT_MODE }
    if ($null -eq $oldEnvironment.CHROME_PATH) { Remove-Item Env:CHROME_PATH -ErrorAction SilentlyContinue } else { $env:CHROME_PATH = $oldEnvironment.CHROME_PATH }
    if ($null -eq $oldEnvironment.BLUENT_NATIVE_HC_SCHEME) { Remove-Item Env:BLUENT_NATIVE_HC_SCHEME -ErrorAction SilentlyContinue } else { $env:BLUENT_NATIVE_HC_SCHEME = $oldEnvironment.BLUENT_NATIVE_HC_SCHEME }
    Write-Output "Windows accessibility settings restored exactly: $($final | ConvertTo-Json -Compress)"
}
