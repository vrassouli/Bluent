$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "../..")).Path
Push-Location $root
$hostProcess = $null
$oldEnvironment = $env:ASPNETCORE_ENVIRONMENT
$oldUrls = $env:ASPNETCORE_URLS
$publish = Join-Path $env:TEMP ("bluent-v3-534-tooltip-gallery-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force -Path $publish | Out-Null
try {
    $browserPath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    if (-not (Test-Path $browserPath)) { throw "Microsoft Edge not found: $browserPath" }

    dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Debug --no-restore -warnaserror
    if ($LASTEXITCODE -ne 0) { throw "Debug WebAssembly demo build failed: $LASTEXITCODE" }

    $tcp = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
    $tcp.Start(); $port = ([System.Net.IPEndPoint]$tcp.LocalEndpoint).Port; $tcp.Stop()
    $url = "http://127.0.0.1:$port"
    $env:ASPNETCORE_ENVIRONMENT = "Development"
    $env:ASPNETCORE_URLS = $url
    $hostProcess = Start-Process -FilePath (Get-Command dotnet).Source -ArgumentList @(
        "run", "--project", "src/Bluent.UI.Demo/Bluent.UI.Demo.csproj", "--configuration", "Debug", "--no-build", "--no-launch-profile"
    ) -WorkingDirectory $root -PassThru -WindowStyle Hidden -RedirectStandardOutput (Join-Path $publish "stdout.log") -RedirectStandardError (Join-Path $publish "stderr.log")

    $ready = $false
    for ($i = 0; $i -lt 120; $i++) {
        Start-Sleep -Milliseconds 500
        if ($hostProcess.HasExited) { break }
        try {
            $response = Invoke-WebRequest "$url/" -UseBasicParsing -TimeoutSec 3
            if ($response.StatusCode -eq 200) { $ready = $true; break }
        } catch { }
    }
    if (-not $ready) {
        Get-Content (Join-Path $publish "stdout.log") -Tail 50 -ErrorAction SilentlyContinue
        Get-Content (Join-Path $publish "stderr.log") -Tail 50 -ErrorAction SilentlyContinue
        throw "Blazor WebAssembly Demo host did not start."
    }

    $env:BLUENT_CHART_BROWSER_PATH = $browserPath
    $env:BLUENT_CHART_BROWSER_NAME = "Microsoft Edge"
    node scripts/quality/probe_v3_chart_tooltip_gallery.mjs $url
    if ($LASTEXITCODE -ne 0) { throw "WebAssembly Chart gallery browser probe failed: $LASTEXITCODE" }
}
finally {
    $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment
    $env:ASPNETCORE_URLS = $oldUrls
    $evidence = Join-Path $root "docs/v3/quality/evidence/issue-534/runtime"
    New-Item -ItemType Directory -Force -Path $evidence | Out-Null
    if (Test-Path (Join-Path $publish "stdout.log")) { Copy-Item (Join-Path $publish "stdout.log") (Join-Path $evidence "wasm-demo-host.log") -Force }
    if (Test-Path (Join-Path $publish "stderr.log")) { Copy-Item (Join-Path $publish "stderr.log") (Join-Path $evidence "wasm-demo-host-error.log") -Force }
    if ($hostProcess -and -not $hostProcess.HasExited) { Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue }
    if ($publish -and (Test-Path $publish)) { Remove-Item $publish -Recurse -Force -ErrorAction SilentlyContinue }
    Pop-Location
}
