param(
    [ValidateSet("Edge", "Chrome")]
    [string]$Browser = "Edge"
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$runId = [guid]::NewGuid().ToString("N")
$profilePrefix = "bluent-v3-538-rect-server-$runId-"
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
$baseUrl = "http://127.0.0.1:$port"
$env:BLUENT_V3_RECT_PROFILE_PREFIX = $profilePrefix
$env:BLUENT_V3_RECT_ROUTE = "/compatibility/basic-shapes-server"
$env:BLUENT_V3_RECT_RENDER_MODE = "InteractiveServer"
$env:BLUENT_V3_RECT_SOURCE_COMMIT = (git -C $repo rev-parse HEAD).Trim()
$browserPath = if ($env:BLUENT_V3_RECT_BROWSER_PATH) { $env:BLUENT_V3_RECT_BROWSER_PATH } elseif ($Browser -eq "Chrome") { "C:\Program Files\Google\Chrome\Application\chrome.exe" } else { "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" }
if (-not (Test-Path $browserPath)) { throw "$Browser executable not found: $browserPath" }
$reportDir = Join-Path $repo "docs\v3\quality\evidence\issue-538\runtime"
New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
$env:BLUENT_V3_RECT_REPORT = Join-Path $reportDir "$($Browser.ToLowerInvariant())-interactive-server.json"
$env:BLUENT_V3_RECT_BROWSER = $browserPath
$stdout = Join-Path $env:TEMP "bluent-v3-538-rect-$runId-stdout.log"
$published = Join-Path $env:TEMP "bluent-v3-538-rect-publish-$runId"
$stderr = Join-Path $env:TEMP "bluent-v3-538-rect-$runId-stderr.log"
$project = Join-Path $repo "src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj"
$hostProcess = $null
$oldEnvironment = $env:ASPNETCORE_ENVIRONMENT
try {
    & dotnet publish $project --configuration Release --no-restore --nologo --verbosity quiet -warnaserror --output $published
    if ($LASTEXITCODE -ne 0) { throw "Production InteractiveServer publish failed." }
    $entry = Join-Path $published "Bluent.UI.Demo.SSR.dll"
    if (-not (Test-Path $entry)) { throw "Published InteractiveServer assembly missing: $entry" }
    $env:ASPNETCORE_ENVIRONMENT = "Production"
    $arguments = @($entry, "--urls", $baseUrl)
    $hostProcess = Start-Process -FilePath dotnet -WorkingDirectory $published -ArgumentList $arguments -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    $ready = $false
    for ($i = 0; $i -lt 120; $i++) {
        if ($hostProcess.HasExited) { throw "SSR host exited; inspect $stdout / $stderr" }
        try {
            $response = Invoke-WebRequest ($baseUrl + $env:BLUENT_V3_RECT_ROUTE) -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200) { $ready = $true; break }
        } catch {}
        Start-Sleep -Milliseconds 300
    }
    if (-not $ready) { throw "InteractiveServer host did not become ready at $baseUrl$($env:BLUENT_V3_RECT_ROUTE)" }
    Write-Output "Rect InteractiveServer QA host ready: $baseUrl$($env:BLUENT_V3_RECT_ROUTE)"
    Push-Location $repo
    try {
        & node scripts/quality/probe_v3_rect.mjs $baseUrl
        if ($LASTEXITCODE -ne 0) { throw "Rect InteractiveServer browser probe failed: exit $LASTEXITCODE" }
    } finally { Pop-Location }
} finally {
    if ($hostProcess -and -not $hostProcess.HasExited) { Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue }
    if ($published -and (Test-Path $published)) { Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue }
    $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment
    $processName = if ($Browser -eq "Chrome") { "chrome.exe" } else { "msedge.exe" }
    $owned = @(Get-CimInstance Win32_Process -Filter "Name='$processName'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
    foreach ($process in $owned) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
    $remaining = @()
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        $remaining = @(Get-CimInstance Win32_Process -Filter "Name='$processName'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
        if ($remaining.Count -eq 0) { break }
        foreach ($process in $remaining) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 250
    }
    Write-Output "QA browser cleanup: owned=$($owned.Count), remaining=$($remaining.Count)"
    if ($remaining.Count -eq 0) {
        Get-ChildItem -Path $env:TEMP -Directory -Filter "$profilePrefix*" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    } else {
        throw "QA owned browser cleanup incomplete: $($remaining.Count) browser processes remain."
    }
}
