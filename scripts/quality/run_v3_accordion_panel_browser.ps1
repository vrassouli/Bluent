param(
    [ValidateSet("WebAssembly", "Server")]
    [string]$Mode = "WebAssembly",
    [ValidateSet("Chrome", "Edge")]
    [string]$Browser = "Chrome",
    [string]$BaseUrl = ""
)

$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$runId = [guid]::NewGuid().ToString("N")
$profilePrefix = "bluent-v3-507-accordion-panel-$runId-"
$published = $null
$server = $null
$oldEnvironment = $env:ASPNETCORE_ENVIRONMENT
$oldChromePath = $env:CHROME_PATH
$oldMode = $env:BLUENT_V3_ACCORDION_PANEL_MODE
$oldPrefix = $env:BLUENT_V3_ACCORDION_PANEL_PROFILE_PREFIX
$oldEvidence = $env:BLUENT_V3_ACCORDION_PANEL_EVIDENCE_DIR

if (-not $BaseUrl) {
    $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
    try { $listener.Start(); $port = $listener.LocalEndpoint.Port }
    finally { $listener.Stop() }
    $BaseUrl = "http://127.0.0.1:$port"
}

$project = if ($Mode -eq "Server") {
    Join-Path $repo "src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj"
} else {
    Join-Path $repo "src\Bluent.UI.Demo\Bluent.UI.Demo.csproj"
}
$route = if ($Mode -eq "Server") {
    "/compatibility/accordions-server"
} else {
    "/components/accordions"
}

$browserPath = if ($Browser -eq "Edge") {
    @(
        (Join-Path ([Environment]::GetFolderPath("ProgramFilesX86")) "Microsoft\Edge\Application\msedge.exe"),
        (Join-Path $env:ProgramFiles "Microsoft\Edge\Application\msedge.exe")
    ) | Where-Object { Test-Path $_ } | Select-Object -First 1
} else {
    @(
        (Join-Path $env:ProgramFiles "Google\Chrome\Application\chrome.exe"),
        (Join-Path $env:LOCALAPPDATA "Google\Chrome\Application\chrome.exe"),
        (Join-Path ([Environment]::GetFolderPath("ProgramFilesX86")) "Google\Chrome\Application\chrome.exe")
    ) | Where-Object { Test-Path $_ } | Select-Object -First 1
}
if (-not $browserPath -or -not (Test-Path $browserPath)) {
    throw "Could not locate the requested $Browser executable."
}

$evidenceDir = Join-Path $repo "docs\v3\quality\evidence\issue-507\browser"
New-Item -ItemType Directory -Force -Path $evidenceDir | Out-Null
$env:CHROME_PATH = $browserPath
$env:BLUENT_V3_ACCORDION_PANEL_MODE = $Mode
$env:BLUENT_V3_ACCORDION_PANEL_PROFILE_PREFIX = $profilePrefix
$env:BLUENT_V3_ACCORDION_PANEL_EVIDENCE_DIR = $evidenceDir

$stdoutLog = Join-Path $env:TEMP "bluent-v3-469-$runId-host-stdout.log"
$stderrLog = Join-Path $env:TEMP "bluent-v3-469-$runId-host-stderr.log"

try {
    if ($Mode -eq "Server") {
        $published = Join-Path $env:TEMP ("bluent-v3-469-ssr-" + [guid]::NewGuid().ToString("N"))
        & dotnet publish $project -c Release --no-restore -warnaserror -o $published -v quiet
        if ($LASTEXITCODE -ne 0) { throw "Production InteractiveServer publish failed." }
        $entry = Join-Path $published "Bluent.UI.Demo.SSR.dll"
        if (-not (Test-Path $entry)) { throw "Published InteractiveServer host assembly is missing." }
        $env:ASPNETCORE_ENVIRONMENT = "Production"
        $arguments = @($entry, "--urls", $BaseUrl)
        $hostDirectory = $published
    } else {
        & dotnet build $project --configuration Debug --no-restore -warnaserror --nologo --verbosity quiet
        if ($LASTEXITCODE -ne 0) { throw "Current WebAssembly demo source build failed." }
        $arguments = @(
            "run", "--project", $project, "--configuration", "Debug",
            "--no-build", "--no-launch-profile", "--urls", $BaseUrl
        )
        $hostDirectory = $repo
    }

    $server = Start-Process dotnet -WorkingDirectory $hostDirectory -ArgumentList $arguments -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdoutLog -RedirectStandardError $stderrLog
    $ready = $false
    for ($i = 0; $i -lt 120; $i++) {
        if ($server.HasExited) {
            $stderr = if (Test-Path $stderrLog) { Get-Content $stderrLog -Raw } else { "" }
            throw "$Mode host exited unexpectedly. $stderr"
        }
        try {
            $response = Invoke-WebRequest ($BaseUrl + $route) -UseBasicParsing -TimeoutSec 3
            if ($response.StatusCode -eq 200) { $ready = $true; break }
        } catch { }
        Start-Sleep -Milliseconds 350
    }
    if (-not $ready) {
        $stderr = if (Test-Path $stderrLog) { Get-Content $stderrLog -Raw } else { "" }
        throw "$Mode host did not become ready at $BaseUrl$route. $stderr"
    }

    Write-Output "QA #507 $Mode host ready at $BaseUrl$route using $Browser."
    Push-Location $repo
    try {
        & node scripts/quality/probe_v3_accordion_panel_browser.mjs $BaseUrl
        if ($LASTEXITCODE -ne 0) { throw "Accordion $Mode/$Browser browser probe failed with exit code $LASTEXITCODE." }
    } finally { Pop-Location }
}
finally {
    if ($server -and -not $server.HasExited) {
        Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue
    }
    if ($published -and (Test-Path $published)) {
        Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue
    }

    # The following process query is constrained to the unique disposable
    # profile prefix generated above; it never touches the user's browser.
    $owned = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" |
        Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
    foreach ($process in $owned) {
        Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
    }

    $remaining = @()
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        $remaining = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" |
            Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
        if ($remaining.Count -eq 0) { break }
        foreach ($process in $remaining) {
            Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
        }
        Start-Sleep -Milliseconds 250
    }
    Write-Output "QA #507 browser cleanup: owned=$($owned.Count), remaining=$($remaining.Count)"
    if ($remaining.Count -eq 0) {
        Get-ChildItem -Path $env:TEMP -Directory -Filter "$profilePrefix*" -ErrorAction SilentlyContinue |
            Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    } else {
        throw "QA #507 cleanup incomplete: $($remaining.Count) owned Chromium processes remain."
    }

    $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment
    $env:CHROME_PATH = $oldChromePath
    $env:BLUENT_V3_ACCORDION_PANEL_MODE = $oldMode
    $env:BLUENT_V3_ACCORDION_PANEL_PROFILE_PREFIX = $oldPrefix
    $env:BLUENT_V3_ACCORDION_PANEL_EVIDENCE_DIR = $oldEvidence
}
