param(
    [string]$OutputDirectory = "docs/v3/quality/evidence/issue-769/browser-production",
    [switch]$ChromeOnly,
    [switch]$EdgeOnly
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$publishDir = Join-Path ([System.IO.Path]::GetTempPath()) ("bluent-v3-769-ssr-" + [Guid]::NewGuid().ToString("N"))
$probeScript = Join-Path $PSScriptRoot "probe_v3_splitpanel_floating_issue769_browser.mjs"
$serverProcess = $null

try {
    dotnet publish (Join-Path $repoRoot "src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj") `
        --configuration Release --no-restore -warnaserror -o $publishDir | Out-Host
    if ($LASTEXITCODE -ne 0) { throw "dotnet publish failed with exit code $LASTEXITCODE" }

    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
    $listener.Start()
    $port = $listener.LocalEndpoint.Port
    $listener.Stop()
    $baseUrl = "http://127.0.0.1:$port"

    $serverProcess = Start-Process -FilePath "dotnet" `
        -ArgumentList @("Bluent.UI.Demo.SSR.dll", "--urls", $baseUrl) `
        -WorkingDirectory $publishDir -PassThru -WindowStyle Hidden

    $deadline = (Get-Date).AddSeconds(45)
    $ready = $false
    while ((Get-Date) -lt $deadline) {
        try {
            $resp = Invoke-WebRequest -Uri "$baseUrl/compatibility/split-panel-floating-server" -UseBasicParsing -TimeoutSec 5
            if ($resp.StatusCode -eq 200) { $ready = $true; break }
        } catch { Start-Sleep -Milliseconds 300 }
    }
    if (-not $ready) { throw "Demo.SSR did not become ready at $baseUrl" }

    $browsers = @()
    if (-not $EdgeOnly) { $browsers += @{ Name = "Chrome"; Path = "C:\Program Files\Google\Chrome\Application\chrome.exe" } }
    if (-not $ChromeOnly) { $browsers += @{ Name = "Edge"; Path = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" } }

    foreach ($b in $browsers) {
        if (-not (Test-Path $b.Path)) { throw "Browser not found: $($b.Path)" }
        node $probeScript $baseUrl $b.Path $b.Name (Join-Path $repoRoot $OutputDirectory) | Out-Host
        if ($LASTEXITCODE -ne 0) { throw "$($b.Name) probe failed with exit code $LASTEXITCODE" }
    }
}
finally {
    if ($serverProcess -and -not $serverProcess.HasExited) {
        Stop-Process -Id $serverProcess.Id -Force -ErrorAction SilentlyContinue
    }
    if (Test-Path $publishDir) {
        Remove-Item -Path $publishDir -Recurse -Force -ErrorAction SilentlyContinue
    }
}
