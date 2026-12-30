[CmdletBinding()]
param(
    [switch]$ChromeOnly,
    [switch]$EdgeOnly
)

$ErrorActionPreference = 'Stop'
$publish = Join-Path $env:TEMP ("bluent-v3-663-publish-" + [guid]::NewGuid().ToString("N"))
$stdout = Join-Path $env:TEMP ("bluent-v3-663-host-" + [guid]::NewGuid().ToString("N") + ".out.log")
$stderr = [System.IO.Path]::ChangeExtension($stdout, ".err.log")
$hostProcess = $null
$exitCode = 0

$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
if ($env:CHROME_PATH) { $chrome = $env:CHROME_PATH }
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$browsers = @()
if (-not $EdgeOnly) {
    if (-not (Test-Path $chrome)) { throw "Chrome executable not found: $chrome" }
    $browsers += @{ Name = 'Chrome'; Path = $chrome }
}
if (-not $ChromeOnly) {
    if (-not (Test-Path $edge)) { throw "Edge executable not found: $edge" }
    $browsers += @{ Name = 'Edge'; Path = $edge }
}

try {
    New-Item -ItemType Directory -Force $publish | Out-Null
    dotnet publish src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror -o $publish
    if ($LASTEXITCODE -ne 0) { throw "Production Demo.SSR publish failed with exit code $LASTEXITCODE" }

    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
    $listener.Start()
    $port = ([System.Net.IPEndPoint]$listener.LocalEndpoint).Port
    $listener.Stop()
    $base = "http://127.0.0.1:$port"

    $hostProcess = Start-Process -FilePath dotnet -ArgumentList @((Join-Path $publish 'Bluent.UI.Demo.SSR.dll'), '--urls', $base) -PassThru -WindowStyle Hidden -WorkingDirectory $publish -RedirectStandardOutput $stdout -RedirectStandardError $stderr

    $ready = $false
    $deadline = (Get-Date).AddSeconds(90)
    while ((Get-Date) -lt $deadline) {
        if ($hostProcess.HasExited) { throw "Published host exited early ($($hostProcess.ExitCode)). See $stderr" }
        try {
            $response = Invoke-WebRequest -Uri "$base/compatibility/dock-panels-server" -UseBasicParsing -TimeoutSec 3
            if ($response.StatusCode -eq 200) { $ready = $true; break }
        } catch { }
        Start-Sleep -Milliseconds 500
    }
    if (-not $ready) { throw "Published host was not ready at $base. See $stdout and $stderr" }

    foreach ($browser in $browsers) {
        Write-Host "Running production DockPanel browser matrix: $($browser.Name)"
        node scripts/quality/probe_v3_dockpanel_issue663_browser.mjs $base $browser.Path $browser.Name docs/v3/quality/evidence/issue-663/browser-production
        $code = $LASTEXITCODE
        if ($code -ne 0) { $exitCode = $code }
    }

    Write-Host "Production host: $base"
    Write-Host "Browser evidence: docs/v3/quality/evidence/issue-663/browser-production"
}
finally {
    $evidenceDirectory = Join-Path (Get-Location) 'docs/v3/quality/evidence/issue-663/browser-production'
    New-Item -ItemType Directory -Force $evidenceDirectory | Out-Null
    if (Test-Path $stdout) { Copy-Item $stdout (Join-Path $evidenceDirectory 'host.stdout.log') -Force }
    if (Test-Path $stderr) { Copy-Item $stderr (Join-Path $evidenceDirectory 'host.stderr.log') -Force }
    if ($hostProcess -and -not $hostProcess.HasExited) { & taskkill.exe /PID $hostProcess.Id /T /F | Out-Null }
    if (Test-Path $publish) { Remove-Item -Recurse -Force $publish }
    Remove-Item $stdout,$stderr -Force -ErrorAction SilentlyContinue
}

if ($exitCode -ne 0) { exit $exitCode }
