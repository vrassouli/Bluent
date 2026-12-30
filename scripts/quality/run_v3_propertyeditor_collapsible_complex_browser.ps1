[CmdletBinding()]
param(
    [ValidateSet("WebAssembly", "Server")]
    [string]$Mode = "WebAssembly",
    [ValidateSet("Chrome", "Edge")]
    [string]$Browser = "Chrome"
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$runId = [guid]::NewGuid().ToString('N')
$profilePrefix = "bluent-v3-736-complex-$runId-"
$published = $null
$server = $null
$oldEnvironment = $env:ASPNETCORE_ENVIRONMENT
$oldChromePath = $env:CHROME_PATH
$oldMode = $env:BLUENT_V3_COMPLEX_MODE
$oldProfile = $env:BLUENT_V3_COMPLEX_PROFILE_PREFIX
$oldEvidence = $env:BLUENT_V3_COMPLEX_EVIDENCE_DIR
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
$base = "http://127.0.0.1:$port"
$project = if ($Mode -eq "Server") { Join-Path $repo 'src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj' } else { Join-Path $repo 'src\Bluent.UI.Demo\Bluent.UI.Demo.csproj' }
$route = if ($Mode -eq 'Server') { '/compatibility/property-editors-server' } else { '/components/property-editors' }
$browserPath = if ($Browser -eq 'Edge') {
    @((Join-Path ([Environment]::GetFolderPath('ProgramFilesX86')) 'Microsoft\Edge\Application\msedge.exe'),(Join-Path $env:ProgramFiles 'Microsoft\Edge\Application\msedge.exe')) | Where-Object { Test-Path $_ } | Select-Object -First 1
} else {
    @((Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe'),(Join-Path $env:LOCALAPPDATA 'Google\Chrome\Application\chrome.exe'),(Join-Path ([Environment]::GetFolderPath('ProgramFilesX86')) 'Google\Chrome\Application\chrome.exe')) | Where-Object { Test-Path $_ } | Select-Object -First 1
}
if (-not $browserPath) { throw "Could not locate $Browser executable." }
$evidence = Join-Path $repo 'docs\v3\quality\evidence\issue-736\browser'
New-Item -ItemType Directory -Force -Path $evidence | Out-Null
$stdout = Join-Path $env:TEMP "bluent-v3-736-$runId-host-stdout.log"
$stderr = Join-Path $env:TEMP "bluent-v3-736-$runId-host-stderr.log"
try {
    if ($Mode -eq 'Server') {
        $published = Join-Path $env:TEMP "bluent-v3-736-ssr-$runId"
        & dotnet publish $project -c Release --no-restore -warnaserror -o $published -v quiet
        if ($LASTEXITCODE -ne 0) { throw 'PropertyEditor InteractiveServer publish failed.' }
        $entry = Join-Path $published 'Bluent.UI.Demo.SSR.dll'
        $env:ASPNETCORE_ENVIRONMENT = 'Production'
        $arguments = @($entry,'--urls',$base)
        $hostDirectory = $published
    } else {
        & dotnet build $project -c Debug --no-restore -warnaserror --nologo --verbosity quiet
        if ($LASTEXITCODE -ne 0) { throw 'PropertyEditor WebAssembly demo build failed.' }
        $arguments = @('run','--project',$project,'-c','Debug','--no-build','--no-launch-profile','--urls',$base)
        $hostDirectory = $repo
    }
    $server = Start-Process dotnet -WorkingDirectory $hostDirectory -ArgumentList $arguments -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    $ready = $false
    for ($i=0; $i -lt 120; $i++) {
        if ($server.HasExited) { $tail=if(Test-Path $stderr){Get-Content $stderr -Raw}else{''}; throw "PropertyEditor $Mode host exited: $tail" }
        try { $response=Invoke-WebRequest ($base+$route) -UseBasicParsing -TimeoutSec 3; if($response.StatusCode -eq 200){$ready=$true;break} } catch { }
        Start-Sleep -Milliseconds 350
    }
    if(-not $ready){$tail=if(Test-Path $stderr){Get-Content $stderr -Raw}else{''};throw "PropertyEditor $Mode route did not become ready: $tail"}
    $env:CHROME_PATH=$browserPath
    $env:BLUENT_V3_COMPLEX_MODE=$Mode
    $env:BLUENT_V3_COMPLEX_PROFILE_PREFIX=$profilePrefix
    $env:BLUENT_V3_COMPLEX_EVIDENCE_DIR=$evidence
    Push-Location $repo
    try { & node scripts/quality/probe_v3_propertyeditor_collapsible_complex.mjs $base; if($LASTEXITCODE -ne 0){throw "Complex Property browser probe failed: $LASTEXITCODE"} }
    finally { Pop-Location }
} finally {
    if($server -and -not $server.HasExited){Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue}
    if($published -and (Test-Path $published)){Remove-Item $published -Recurse -Force -ErrorAction SilentlyContinue}
    $owned=@(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object {$_.CommandLine -and $_.CommandLine.Contains($profilePrefix)})
    foreach($item in $owned){Stop-Process -Id $item.ProcessId -Force -ErrorAction SilentlyContinue}
    $remaining=@()
    for($i=0;$i -lt 16;$i++){
        $remaining=@(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object {$_.CommandLine -and $_.CommandLine.Contains($profilePrefix)})
        if($remaining.Count -eq 0){break};foreach($item in $remaining){Stop-Process -Id $item.ProcessId -Force -ErrorAction SilentlyContinue};Start-Sleep -Milliseconds 250
    }
    if($remaining.Count -gt 0){throw "QA browser cleanup incomplete: $($remaining.Count) owned processes remain."}
    $env:ASPNETCORE_ENVIRONMENT=$oldEnvironment;$env:CHROME_PATH=$oldChromePath;$env:BLUENT_V3_COMPLEX_MODE=$oldMode;$env:BLUENT_V3_COMPLEX_PROFILE_PREFIX=$oldProfile;$env:BLUENT_V3_COMPLEX_EVIDENCE_DIR=$oldEvidence
    if(Test-Path $stdout){Write-Output "HOST LOG: $stdout";Get-Content $stdout -Tail 40}
    if(Test-Path $stderr){Write-Output "HOST ERROR LOG: $stderr";Get-Content $stderr -Tail 80}
}
