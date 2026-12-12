param(
    [ValidateSet("Chrome", "Edge", "Both")]
    [string]$Browser = "Both",
    [string]$BaseUrl = "",
    [string]$OutputDirectory = "docs/v3/quality/evidence/issue-474/browser-local"
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$qaRunId = [guid]::NewGuid().ToString("N")
$profilePrefix = "bluent-v3-474-datagrid-$qaRunId-"
function Get-FreeLoopbackPort {
    $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
    try { $listener.Start(); return $listener.LocalEndpoint.Port }
    finally { $listener.Stop() }
}

$upstreamPort = Get-FreeLoopbackPort
$proxyPort = Get-FreeLoopbackPort
$upstreamUrl = "http://127.0.0.1:$upstreamPort"
if (-not $BaseUrl) { $BaseUrl = "http://127.0.0.1:$proxyPort/Bluent" }
elseif (-not $BaseUrl.TrimEnd('/').EndsWith('/Bluent')) { $BaseUrl = $BaseUrl.TrimEnd('/') + "/Bluent" }

$outputPath = Join-Path $repo $OutputDirectory
New-Item -ItemType Directory -Force -Path $outputPath | Out-Null
$stdout = Join-Path $env:TEMP "bluent-v3-474-$qaRunId-stdout.log"
$stderr = Join-Path $env:TEMP "bluent-v3-474-$qaRunId-stderr.log"
$proxyStdout = Join-Path $env:TEMP "bluent-v3-474-$qaRunId-proxy.log"
$proxyStderr = Join-Path $env:TEMP "bluent-v3-474-$qaRunId-proxy-error.log"
$project = Join-Path $repo "src\Bluent.UI.Demo\Bluent.UI.Demo.csproj"
$server = $null
$proxy = $null
$oldProfilePrefix = $env:BLUENT_DATAGRID_PROFILE_PREFIX
try {
    Push-Location $repo
    try {
        & dotnet build $project --configuration Release --no-restore --nologo --verbosity quiet
        if ($LASTEXITCODE -ne 0) { throw "Current Release WebAssembly demo build failed: $LASTEXITCODE" }
    } finally { Pop-Location }

    $serverArgs = @("run", "--project", $project, "--configuration", "Release",
                    "--no-build", "--no-launch-profile", "--urls", $upstreamUrl)
    $server = Start-Process dotnet -WorkingDirectory $repo -ArgumentList $serverArgs -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr

    $upstreamReady = $false
    for ($i = 0; $i -lt 100; $i++) {
        if ($server.HasExited) { throw "WebAssembly demo host exited; inspect $stderr" }
        try {
            $response = Invoke-WebRequest ($upstreamUrl + "/components/data-grids") -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200) { $upstreamReady = $true; break }
        } catch { }
        Start-Sleep -Milliseconds 300
    }
    if (-not $upstreamReady) { throw "WebAssembly demo did not start at $upstreamUrl; inspect $stdout and $stderr" }

    $proxyArgs = @("scripts/quality/proxy_v3_datagrid.mjs", "$upstreamPort", "$proxyPort")
    $proxy = Start-Process node -WorkingDirectory $repo -ArgumentList $proxyArgs -PassThru -WindowStyle Hidden -RedirectStandardOutput $proxyStdout -RedirectStandardError $proxyStderr
    $publicReady = $false
    for ($i = 0; $i -lt 50; $i++) {
        if ($proxy.HasExited) { throw "DataGrid base-path proxy exited; inspect $proxyStderr" }
        try {
            $response = Invoke-WebRequest ($BaseUrl + "/components/data-grids") -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200 -and $response.Content.Contains('<base href="/Bluent/"')) {
                $publicReady = $true; break
            }
        } catch { }
        Start-Sleep -Milliseconds 200
    }
    if (-not $publicReady) { throw "DataGrid proxy did not serve the /Bluent/ base path at $BaseUrl; inspect $proxyStdout and $proxyStderr" }
    Write-Output "DataGrid WebAssembly host + /Bluent base-path proxy ready: $BaseUrl"

    $browsers = @()
    if ($Browser -in @("Chrome", "Both")) {
        $chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
        if (-not (Test-Path $chrome)) { throw "Chrome executable not found: $chrome" }
        $browsers += @{ Name = "Chrome"; Path = $chrome }
    }
    if ($Browser -in @("Edge", "Both")) {
        $edgeCandidates = @("C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
                            "C:\Program Files\Microsoft\Edge\Application\msedge.exe")
        $edge = $edgeCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
        if (-not $edge) { throw "Microsoft Edge executable not found" }
        $browsers += @{ Name = "Edge"; Path = $edge }
    }

    $env:BLUENT_DATAGRID_PROFILE_PREFIX = $profilePrefix
    foreach ($item in $browsers) {
        Write-Output "Running $($item.Name) DataGrid CDP probe..."
        Push-Location $repo
        try {
            & node scripts/quality/probe_v3_datagrid.mjs $BaseUrl $item.Path $item.Name $outputPath
            if ($LASTEXITCODE -ne 0) { throw "$($item.Name) DataGrid browser probe failed with exit code $LASTEXITCODE" }
        } finally { Pop-Location }
    }
    Write-Output "DataGrid browser evidence: $outputPath"
}
finally {
    if ($oldProfilePrefix) { $env:BLUENT_DATAGRID_PROFILE_PREFIX = $oldProfilePrefix }
    else { Remove-Item Env:\BLUENT_DATAGRID_PROFILE_PREFIX -ErrorAction SilentlyContinue }

    if ($proxy -and -not $proxy.HasExited) { Stop-Process -Id $proxy.Id -Force -ErrorAction SilentlyContinue }
    if ($server -and -not $server.HasExited) { Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue }

    foreach ($process in @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'")) {
        if ($process.CommandLine -and $process.CommandLine.Contains($profilePrefix)) {
            Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
        }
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
    if ($remaining.Count -gt 0) { throw "DataGrid QA browser cleanup incomplete: $($remaining.Count) owned browser processes remain" }

    foreach ($process in @(Get-CimInstance Win32_Process -Filter "Name='dotnet.exe'")) {
        if ($process.CommandLine -and $process.CommandLine.Contains($upstreamUrl)) {
            Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue
        }
    }
    if ($proxy -and (Get-Process -Id $proxy.Id -ErrorAction SilentlyContinue)) {
        Stop-Process -Id $proxy.Id -Force -ErrorAction SilentlyContinue
    }
}
