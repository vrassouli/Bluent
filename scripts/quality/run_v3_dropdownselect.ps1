param(
    [ValidateSet("WebAssembly", "Server")]
    [string]$Mode = "WebAssembly",
    [ValidateSet("Chrome", "Edge")]
    [string]$Browser = "Chrome"
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$runId = [guid]::NewGuid().ToString("N")
if($Browser -eq "Chrome") {
    $browserPath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
} else {
    $browserPath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
}
if(-not (Test-Path $browserPath)) { throw "$Browser executable not found: $browserPath" }
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
$baseUrl = "http://127.0.0.1:$port"
$route = if($Mode -eq "Server") { "/compatibility/dropdown-selects-server" } else { "/components/dropdown-selects" }
$log = Join-Path $env:TEMP "bluent-v3-463-$runId-stdout.log"
$errLog = Join-Path $env:TEMP "bluent-v3-463-$runId-stderr.log"
$published = $null
$hostProcess = $null
$oldEnvironment = @{
    ASPNETCORE_ENVIRONMENT = $env:ASPNETCORE_ENVIRONMENT
    BLUENT_V3_DROPDOWNSELECT_MODE = $env:BLUENT_V3_DROPDOWNSELECT_MODE
    CHROME_PATH = $env:CHROME_PATH
}
try {
    if($Mode -eq "Server") {
        $project = Join-Path $repo "src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj"
        $published = Join-Path $env:TEMP ("bluent-v3-463-dropdownselect-ssr-" + $runId)
        & dotnet publish $project --configuration Release --no-restore --output $published --verbosity quiet
        if($LASTEXITCODE -ne 0) { throw "Production InteractiveServer publish failed" }
        $entry = Join-Path $published "Bluent.UI.Demo.SSR.dll"
        if(-not (Test-Path $entry)) { throw "Published SSR assembly missing" }
        $env:ASPNETCORE_ENVIRONMENT = "Production"
        $arguments = @($entry, "--urls", $baseUrl)
        $hostDirectory = $published
    } else {
        $project = Join-Path $repo "src\Bluent.UI.Demo\Bluent.UI.Demo.csproj"
        $env:ASPNETCORE_ENVIRONMENT = "Development"
        & dotnet build $project --configuration Debug --no-restore --nologo --verbosity quiet -warnaserror
        if($LASTEXITCODE -ne 0) { throw "Current WebAssembly demo host build failed" }
        $arguments = @("run", "--project", $project, "--configuration", "Debug", "--no-build", "--no-launch-profile", "--", "--urls=$baseUrl")
        $hostDirectory = $repo
    }
    $hostProcess = Start-Process dotnet -WorkingDirectory $hostDirectory -ArgumentList $arguments -PassThru -WindowStyle Hidden -RedirectStandardOutput $log -RedirectStandardError $errLog
    $ready = $false
    for($i=0; $i -lt 150; $i++) {
        if($hostProcess.HasExited) { throw "$Mode host exited. See $log and $errLog" }
        try {
            $response = Invoke-WebRequest ($baseUrl + $route) -UseBasicParsing -TimeoutSec 3
            if($response.StatusCode -eq 200) { $ready = $true; break }
        } catch {}
        Start-Sleep -Milliseconds 400
    }
    if(-not $ready) { throw "$Mode host did not serve $route. See $log and $errLog" }
    $env:BLUENT_V3_DROPDOWNSELECT_MODE = $Mode
    $env:CHROME_PATH = $browserPath
    Write-Output "DropdownSelect browser probe: $Browser / $Mode / $baseUrl$route"
    Push-Location $repo
    try {
        & node scripts/quality/probe_v3_dropdownselect_runtime.mjs $baseUrl
        if($LASTEXITCODE -ne 0) { throw "DropdownSelect browser probe failed: $Browser / $Mode" }
    } finally { Pop-Location }
}
finally {
    if($hostProcess -and -not $hostProcess.HasExited) { Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue }
    if($published -and (Test-Path $published)) { Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue }
    if($null -eq $oldEnvironment.ASPNETCORE_ENVIRONMENT) { Remove-Item Env:ASPNETCORE_ENVIRONMENT -ErrorAction SilentlyContinue } else { $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment.ASPNETCORE_ENVIRONMENT }
    if($null -eq $oldEnvironment.BLUENT_V3_DROPDOWNSELECT_MODE) { Remove-Item Env:BLUENT_V3_DROPDOWNSELECT_MODE -ErrorAction SilentlyContinue } else { $env:BLUENT_V3_DROPDOWNSELECT_MODE = $oldEnvironment.BLUENT_V3_DROPDOWNSELECT_MODE }
    if($null -eq $oldEnvironment.CHROME_PATH) { Remove-Item Env:CHROME_PATH -ErrorAction SilentlyContinue } else { $env:CHROME_PATH = $oldEnvironment.CHROME_PATH }
}