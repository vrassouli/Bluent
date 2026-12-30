param(
    [ValidateSet("Chrome","Edge")]
    [string]$Browser = "Edge",
    [string]$EvidenceDirectory
)

$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "../..")).Path
Push-Location $root

$hostProcess = $null
$oldEnvironment = $env:ASPNETCORE_ENVIRONMENT
$oldUrls = $env:ASPNETCORE_URLS
$oldDetailedErrors = $env:ASPNETCORE_DETAILEDERRORS
$oldBrowserPath = $env:BLUENT_CHART_BROWSER_PATH
$oldBrowserName = $env:BLUENT_CHART_BROWSER_NAME
$oldEvidenceDirectory = $env:BLUENT_XSCALE_EVIDENCE_DIR
$publish = Join-Path $env:TEMP ("bluent-v3-535-xscale-wasm-" + [guid]::NewGuid().ToString("N"))

try {
    if ($Browser -eq "Chrome") {
        $candidates = @(
            "C:\Program Files\Google\Chrome\Application\chrome.exe",
            "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
        )
    }
    else {
        $candidates = @(
            "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
            "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
        )
    }

    $browserPath = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
    if (-not $browserPath) { throw "Requested browser not installed: $Browser" }

    if ([string]::IsNullOrWhiteSpace($EvidenceDirectory)) {
        $EvidenceDirectory = Join-Path $root "docs/v3/quality/evidence/issue-535/runtime/wasm-$($Browser.ToLowerInvariant())"
    }
    New-Item -ItemType Directory -Force -Path $EvidenceDirectory | Out-Null

    dotnet publish src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore --nologo --verbosity quiet --output $publish
    if ($LASTEXITCODE -ne 0) { throw "SSR publish failed: $LASTEXITCODE" }

    $tcp = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
    $tcp.Start()
    $port = ([System.Net.IPEndPoint]$tcp.LocalEndpoint).Port
    $tcp.Stop()
    $url = "http://127.0.0.1:$port"

    $env:ASPNETCORE_ENVIRONMENT = "Production"
    $env:ASPNETCORE_URLS = $url
    $env:ASPNETCORE_DETAILEDERRORS = "true"
    $hostProcess = Start-Process -FilePath (Get-Command dotnet).Source -ArgumentList "Bluent.UI.Demo.SSR.dll" -WorkingDirectory $publish -PassThru -WindowStyle Hidden -RedirectStandardOutput (Join-Path $publish "stdout.log") -RedirectStandardError (Join-Path $publish "stderr.log")

    $route = "/compatibility/chart-x-scale-wasm"
    $ready = $false
    for ($i = 0; $i -lt 120; $i++) {
        Start-Sleep -Milliseconds 500
        if ($hostProcess.HasExited) { break }
        try {
            $response = Invoke-WebRequest "$url$route" -UseBasicParsing -TimeoutSec 3
            if ($response.StatusCode -eq 200) { $ready = $true; break }
        }
        catch {}
    }

    if (-not $ready) {
        Get-Content (Join-Path $publish "stdout.log") -Tail 60 -ErrorAction SilentlyContinue
        Get-Content (Join-Path $publish "stderr.log") -Tail 60 -ErrorAction SilentlyContinue
        throw "Production SSR host did not serve the XScale WebAssembly probe."
    }

    $env:BLUENT_CHART_BROWSER_PATH = $browserPath
    $env:BLUENT_CHART_BROWSER_NAME = $Browser
    $env:BLUENT_XSCALE_EVIDENCE_DIR = $EvidenceDirectory

    node scripts/quality/probe_v3_chart_x_scale_wasm.mjs $url
    if ($LASTEXITCODE -ne 0) { throw "WebAssembly XScale probe failed: $LASTEXITCODE" }
}
finally {
    $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment
    $env:ASPNETCORE_URLS = $oldUrls
    $env:ASPNETCORE_DETAILEDERRORS = $oldDetailedErrors
    $env:BLUENT_CHART_BROWSER_PATH = $oldBrowserPath
    $env:BLUENT_CHART_BROWSER_NAME = $oldBrowserName
    $env:BLUENT_XSCALE_EVIDENCE_DIR = $oldEvidenceDirectory

    if ($publish -and (Test-Path $publish)) {
        if (-not [string]::IsNullOrWhiteSpace($EvidenceDirectory)) {
            if (Test-Path (Join-Path $publish "stdout.log")) {
                Copy-Item (Join-Path $publish "stdout.log") (Join-Path $EvidenceDirectory "host.log") -Force
            }
            if (Test-Path (Join-Path $publish "stderr.log")) {
                Copy-Item (Join-Path $publish "stderr.log") (Join-Path $EvidenceDirectory "host-error.log") -Force
            }
        }
    }

    if ($hostProcess -and -not $hostProcess.HasExited) {
        Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue
    }
    if ($publish -and (Test-Path $publish)) {
        Remove-Item $publish -Recurse -Force -ErrorAction SilentlyContinue
    }
    Pop-Location
}
