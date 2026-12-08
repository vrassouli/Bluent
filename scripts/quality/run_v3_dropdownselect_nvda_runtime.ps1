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
$nvdaProcess = $null
$nvdaProfile = Join-Path $env:TEMP ("bluent-v3-463-nvda-profile-" + $runId)
$nvdaLog = Join-Path $env:TEMP ("bluent-v3-463-nvda-" + $runId + ".log")
$nvdaExe = 'C:\Program Files\NVDA\nvda.exe'
$oldEnvironment = @{
    ASPNETCORE_ENVIRONMENT = $env:ASPNETCORE_ENVIRONMENT
    BLUENT_V3_DROPDOWNSELECT_MODE = $env:BLUENT_V3_DROPDOWNSELECT_MODE
    CHROME_PATH = $env:CHROME_PATH
    BLUENT_NVDA_PID = $env:BLUENT_NVDA_PID
    BLUENT_NVDA_VERSION = $env:BLUENT_NVDA_VERSION
    BLUENT_NVDA_LOG = $env:BLUENT_NVDA_LOG
}
try {
    if (-not (Test-Path $nvdaExe)) { throw "NVDA executable not found: $nvdaExe" }
    if (Get-CimInstance Win32_Process -Filter "Name='nvda.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains('bluent-v3-463-nvda-profile-') }) { throw 'Another isolated Bluent NVDA QA session is still running.' }
    New-Item -ItemType Directory -Force -Path $nvdaProfile | Out-Null
    $userConfig = Join-Path $env:APPDATA 'nvda'
    if (Test-Path $userConfig) { Copy-Item (Join-Path $userConfig '*') -Destination $nvdaProfile -Recurse -Force }
    $nvdaIni = Join-Path $nvdaProfile 'nvda.ini'
    if (-not (Test-Path $nvdaIni)) { Set-Content -Path $nvdaIni -Value '' -Encoding UTF8 }
    $iniText = [IO.File]::ReadAllText($nvdaIni)
    if ($iniText -notmatch '(?m)^\[speechViewer\]\s*$') { $iniText += "`r`n[speechViewer]`r`n" }
    if ($iniText -match '(?m)^showSpeechViewerAtStartup\s*=') {
        $iniText = [regex]::Replace($iniText, '(?m)^showSpeechViewerAtStartup\s*=\s*.*$', 'showSpeechViewerAtStartup = True')
    } else {
        $iniText = [regex]::Replace($iniText, '(?m)^\[speechViewer\]\s*$', "[speechViewer]`r`nshowSpeechViewerAtStartup = True")
    }
    [IO.File]::WriteAllText($nvdaIni, $iniText, [Text.UTF8Encoding]::new($false))
    $nvdaProcess = Start-Process -FilePath $nvdaExe -ArgumentList @('--config-path=' + $nvdaProfile, '--log-file=' + $nvdaLog, '--debug-logging', '--no-sr-flag') -PassThru
    $nvdaPid = $nvdaProcess.Id
    Add-Type -AssemblyName UIAutomationClient
    Add-Type -AssemblyName UIAutomationTypes
    $speechWindow = $null
    $automationRoot = [System.Windows.Automation.AutomationElement]::RootElement
    $pidCondition = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ProcessIdProperty, $nvdaPid)
    for ($attempt = 0; $attempt -lt 80; $attempt++) {
        if ($nvdaProcess.HasExited) { throw "NVDA exited before Speech Viewer appeared. See $nvdaLog" }
        $candidate = $automationRoot.FindFirst([System.Windows.Automation.TreeScope]::Children, $pidCondition)
        if ($candidate -and $candidate.Current.Name -match 'Speech Viewer') { $speechWindow = $candidate; break }
        Start-Sleep -Milliseconds 250
    }
    if (-not $speechWindow) { throw "NVDA Speech Viewer was not created for process $nvdaPid. See $nvdaLog" }
    $env:BLUENT_NVDA_PID = [string]$nvdaPid
    $env:BLUENT_NVDA_VERSION = (Get-Item $nvdaExe).VersionInfo.ProductVersion
    $env:BLUENT_NVDA_LOG = $nvdaLog
    Write-Output "NVDA started in isolated profile: PID=$nvdaPid Version=$env:BLUENT_NVDA_VERSION SpeechViewerPID=$($speechWindow.Current.ProcessId)"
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
        & node scripts/quality/probe_v3_dropdownselect_nvda_runtime.mjs $baseUrl
        if($LASTEXITCODE -ne 0) { throw "DropdownSelect browser probe failed: $Browser / $Mode" }
    } finally { Pop-Location }
}
finally {
    if($hostProcess -and -not $hostProcess.HasExited) { Stop-Process -Id $hostProcess.Id -Force -ErrorAction SilentlyContinue }
    if($nvdaProcess) {
        $ownedNvda = Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'nvda.exe' -and $_.ProcessId -eq $nvdaProcess.Id -and $_.CommandLine -and $_.CommandLine.Contains($nvdaProfile) }
        if($ownedNvda) { Stop-Process -Id $nvdaProcess.Id -Force -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 500
        $ownedNvdaChildren = Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($nvdaProfile) -and $_.Name -match '^nvda(_uiAccess)?\.exe$' }
        foreach($child in $ownedNvdaChildren) { Stop-Process -Id $child.ProcessId -Force -ErrorAction SilentlyContinue }
        if(Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($nvdaProfile) -and $_.Name -match '^nvda(_uiAccess)?\.exe$' }) { throw 'An isolated NVDA QA process remained after cleanup.' }
    }
    if($nvdaProfile -and (Test-Path $nvdaProfile)) { Remove-Item -LiteralPath $nvdaProfile -Recurse -Force -ErrorAction SilentlyContinue }
    if($published -and (Test-Path $published)) { Remove-Item -LiteralPath $published -Recurse -Force -ErrorAction SilentlyContinue }
    if($null -eq $oldEnvironment.ASPNETCORE_ENVIRONMENT) { Remove-Item Env:ASPNETCORE_ENVIRONMENT -ErrorAction SilentlyContinue } else { $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment.ASPNETCORE_ENVIRONMENT }
    if($null -eq $oldEnvironment.BLUENT_V3_DROPDOWNSELECT_MODE) { Remove-Item Env:BLUENT_V3_DROPDOWNSELECT_MODE -ErrorAction SilentlyContinue } else { $env:BLUENT_V3_DROPDOWNSELECT_MODE = $oldEnvironment.BLUENT_V3_DROPDOWNSELECT_MODE }
    if($null -eq $oldEnvironment.CHROME_PATH) { Remove-Item Env:CHROME_PATH -ErrorAction SilentlyContinue } else { $env:CHROME_PATH = $oldEnvironment.CHROME_PATH }
    if($null -eq $oldEnvironment.BLUENT_NVDA_PID) { Remove-Item Env:BLUENT_NVDA_PID -ErrorAction SilentlyContinue } else { $env:BLUENT_NVDA_PID = $oldEnvironment.BLUENT_NVDA_PID }
    if($null -eq $oldEnvironment.BLUENT_NVDA_VERSION) { Remove-Item Env:BLUENT_NVDA_VERSION -ErrorAction SilentlyContinue } else { $env:BLUENT_NVDA_VERSION = $oldEnvironment.BLUENT_NVDA_VERSION }
    if($null -eq $oldEnvironment.BLUENT_NVDA_LOG) { Remove-Item Env:BLUENT_NVDA_LOG -ErrorAction SilentlyContinue } else { $env:BLUENT_NVDA_LOG = $oldEnvironment.BLUENT_NVDA_LOG }
}
