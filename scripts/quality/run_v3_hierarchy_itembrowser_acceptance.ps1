param(
    [ValidateSet("WebAssembly", "Server")][string]$Mode = "WebAssembly",
    [ValidateSet("Chrome", "Edge")][string]$Browser = "Edge",
    [string]$EvidenceDirectory = (Join-Path $PSScriptRoot "../../docs/v3/quality/evidence/issue-539/runtime")
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "../..")).Path
$runId = [guid]::NewGuid().ToString("N")
$profilePrefix = "bluent-v3-539-filebrowser-$runId-"
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
$baseUrl = "http://127.0.0.1:$port"
$stdout = Join-Path $env:TEMP "bluent-v3-539-$runId-out.log"
$stderr = Join-Path $env:TEMP "bluent-v3-539-$runId-err.log"
$published = $null
$server = $null
$oldEnvironment = $env:ASPNETCORE_ENVIRONMENT
$oldUrls = $env:ASPNETCORE_URLS
$oldChromeBin = $env:CHROME_BIN
$oldBrowser = $env:BLUENT_V3_BROWSER
$oldProfilePrefix = $env:BLUENT_V3_PROFILE_PREFIX

$project = if ($Mode -eq "Server") { Join-Path $repo "src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj" } else { Join-Path $repo "src\Bluent.UI.Demo\Bluent.UI.Demo.csproj" }
$route = if ($Mode -eq "Server") { "/compatibility/hierarchy-item-browsers-server" } else { "/components/hierarchy-item-browsers" }
$modeKey = if ($Mode -eq "Server") { "server" } else { "wasm" }
$browserPath = if ($Browser -eq "Edge") { @("C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", "C:\Program Files\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1 } else { @("C:\Program Files\Google\Chrome\Application\chrome.exe", "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1 }
if (-not $browserPath) { throw "$Browser executable not found on this runner" }

try {
    New-Item -ItemType Directory -Force -Path $EvidenceDirectory | Out-Null
    if ($Mode -eq "Server") {
        $published = Join-Path $env:TEMP "bluent-v3-539-ssr-$runId"
        dotnet publish $project -c Release --no-restore -o $published -v minimal
        if ($LASTEXITCODE -ne 0) { throw "HierarchyItemBrowser InteractiveServer publish failed" }
        $serverArguments = @((Join-Path $published "Bluent.UI.Demo.SSR.dll"), "--urls", $baseUrl)
        $working = $published
        $env:ASPNETCORE_ENVIRONMENT = "Production"
    } else {
        dotnet build $project -c Debug --no-restore --nologo --verbosity minimal
        if ($LASTEXITCODE -ne 0) { throw "HierarchyItemBrowser WebAssembly host build failed" }
        $serverArguments = @("run", "--project", $project, "-c", "Debug", "--no-build", "--no-launch-profile", "--urls", $baseUrl)
        $working = $repo
        $env:ASPNETCORE_ENVIRONMENT = "Development"
    }
    $env:ASPNETCORE_URLS = $baseUrl
    $server = Start-Process -FilePath dotnet -WorkingDirectory $working -ArgumentList $serverArguments -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    $ready = $false
    for ($attempt = 0; $attempt -lt 120; $attempt++) {
        if ($server.HasExited) { throw "HierarchyItemBrowser $Mode host exited early. Logs: $stdout / $stderr" }
        try { $response = Invoke-WebRequest -Uri ($baseUrl + $route) -UseBasicParsing -TimeoutSec 3; if ($response.StatusCode -eq 200) { $ready = $true; break } } catch { }
        Start-Sleep -Milliseconds 500
    }
    if (-not $ready) { throw "HierarchyItemBrowser $Mode host did not become ready at $baseUrl$route. Logs: $stdout / $stderr" }

    $env:CHROME_BIN = $browserPath
    $env:BLUENT_V3_BROWSER = $Browser
    $env:BLUENT_V3_PROFILE_PREFIX = $profilePrefix
    $evidenceBase = Join-Path $EvidenceDirectory "hierarchy-$($Browser.ToLowerInvariant())-$modeKey"
    node (Join-Path $PSScriptRoot "probe_v3_hierarchy_itembrowser.mjs") "--mode=$modeKey" "--url=$($baseUrl + $route)" "--output=$evidenceBase"
    if ($LASTEXITCODE -ne 0) { throw "HierarchyItemBrowser browser probe failed: browser=$Browser mode=$Mode" }
    Write-Output "HierarchyItemBrowser #539: $Browser / $Mode passed. Evidence: $EvidenceDirectory"
} finally {
    if ($server -and -not $server.HasExited) { & taskkill.exe /PID $server.Id /T /F 2>$null | Out-Null }
    if ($published -and (Test-Path $published)) { Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue }
    $owned = @()
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        $owned = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
        if ($owned.Count -eq 0) { break }
        foreach ($process in $owned) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 250
    }
    $remaining = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
    if ($remaining.Count -gt 0) { throw "HierarchyItemBrowser QA browser cleanup incomplete: $($remaining.Count) owned process(es) remain" }
    Get-ChildItem $env:TEMP -Directory -Filter "$profilePrefix*" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    if ($null -eq $oldEnvironment) { Remove-Item Env:ASPNETCORE_ENVIRONMENT -ErrorAction SilentlyContinue } else { $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment }
    if ($null -eq $oldUrls) { Remove-Item Env:ASPNETCORE_URLS -ErrorAction SilentlyContinue } else { $env:ASPNETCORE_URLS = $oldUrls }
    if ($null -eq $oldChromeBin) { Remove-Item Env:CHROME_BIN -ErrorAction SilentlyContinue } else { $env:CHROME_BIN = $oldChromeBin }
    if ($null -eq $oldBrowser) { Remove-Item Env:BLUENT_V3_BROWSER -ErrorAction SilentlyContinue } else { $env:BLUENT_V3_BROWSER = $oldBrowser }
    if ($null -eq $oldProfilePrefix) { Remove-Item Env:BLUENT_V3_PROFILE_PREFIX -ErrorAction SilentlyContinue } else { $env:BLUENT_V3_PROFILE_PREFIX = $oldProfilePrefix }
}
