[CmdletBinding()]
param(
    [ValidateSet("WebAssembly", "InteractiveServer")]
    [string]$Mode = "WebAssembly",
    [ValidateSet("Chrome", "Edge")]
    [string]$Browser = "Chrome"
)

$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$qaId = [guid]::NewGuid().ToString('N')
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
$base = "http://127.0.0.1:$port"
$demoProject = Join-Path $repo 'src\Bluent.UI.Demo\Bluent.UI.Demo.csproj'
$ssrProject = Join-Path $repo 'src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj'
$log = Join-Path $env:TEMP "bluent-v3-440-maskedfield-$qaId.out.log"
$err = Join-Path $env:TEMP "bluent-v3-440-maskedfield-$qaId.err.log"
$isolatedRepo = $null
$publishDir = $null
$hostProcess = $null
$oldEnvironment = $env:ASPNETCORE_ENVIRONMENT
$programFilesX86 = [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')
$browserPath = if ($Browser -eq 'Edge') {
    @("$programFilesX86\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
} else {
    @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "$programFilesX86\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
}
if (-not $browserPath) { throw "$Browser executable not found." }

$profilePrefix = "bluent-v3-440-maskedfield-$qaId-"
$evidenceDir = Join-Path $repo ("docs\v3\quality\evidence\BLUENT-MASKEDFIELD-$Browser-$Mode-2026-11-28")
$route = if ($Mode -eq 'InteractiveServer') { '/compatibility/maskedfield-server' } else { '/compatibility/maskedfield-probe' }

try {
    New-Item -ItemType Directory -Force -Path $evidenceDir | Out-Null

    Push-Location (Join-Path $repo 'src\Bluent.UI.Scripts')
    try {
        npm run build
        if ($LASTEXITCODE -ne 0) { throw 'Bluent.UI.Scripts production build failed.' }
    }
    finally { Pop-Location }

    if ($Mode -eq 'InteractiveServer') {
        $isolatedRepo = Join-Path $env:TEMP "bluent-v3-440-maskedfield-src-$qaId"
        $publishDir = Join-Path $env:TEMP "bluent-v3-440-maskedfield-publish-$qaId"
        New-Item -ItemType Directory -Force -Path $isolatedRepo, $publishDir | Out-Null

        # The running developer SSR host owns its normal bin/obj outputs. Copy
        # source into a temporary build root so this Production publish cannot
        # overwrite or lock any assembly used by that existing process.
        & robocopy.exe $repo $isolatedRepo /E /XD .git .matemcp .vs bin obj node_modules TestResults .idea /NFL /NDL /NJH /NJS /NC /NS
        if ($LASTEXITCODE -ge 8) { throw "Isolated source copy failed with robocopy exit code $LASTEXITCODE." }

        $isolatedSsrProject = Join-Path $isolatedRepo 'src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj'
        Push-Location $isolatedRepo
        try {
            & dotnet restore $isolatedSsrProject --ignore-failed-sources --nologo --verbosity quiet
            if ($LASTEXITCODE -ne 0) { throw 'InteractiveServer isolated restore failed.' }

            & dotnet publish $isolatedSsrProject --configuration Release --no-restore --nologo --verbosity quiet -warnaserror -o $publishDir
            if ($LASTEXITCODE -ne 0) { throw 'InteractiveServer isolated Release publish failed.' }
        }
        finally { Pop-Location }

        $env:ASPNETCORE_ENVIRONMENT = 'Production'
        $entry = Join-Path $publishDir 'Bluent.UI.Demo.SSR.dll'
        if (-not (Test-Path $entry)) { throw 'InteractiveServer isolated publish entry assembly is missing.' }
        $hostProcess = Start-Process dotnet -WorkingDirectory $publishDir -ArgumentList @($entry, '--urls', $base) -PassThru -WindowStyle Hidden -RedirectStandardOutput $log -RedirectStandardError $err
    }
    else {
        & dotnet build $demoProject --configuration Debug --no-restore --nologo --verbosity quiet -warnaserror
        if ($LASTEXITCODE -ne 0) { throw 'WebAssembly Demo Debug build failed.' }
        $hostProcess = Start-Process dotnet -WorkingDirectory $repo -ArgumentList @('run', '--project', $demoProject, '-c', 'Debug', '--no-build', '--no-launch-profile', '--urls', $base) -PassThru -WindowStyle Hidden -RedirectStandardOutput $log -RedirectStandardError $err
    }

    $ready = $false
    for ($i = 0; $i -lt 120; $i++) {
        if ($hostProcess.HasExited) { throw "Demo host exited before readiness. See $err" }
        try {
            $response = Invoke-WebRequest ($base + $route) -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200) { $ready = $true; break }
        } catch { }
        Start-Sleep -Milliseconds 400
    }
    if (-not $ready) { throw "MaskedField route did not become ready at $base$route. See $log and $err" }

    $env:BROWSER_PATH = $browserPath
    $env:BLUENT_MASKEDFIELD_BROWSER = $Browser
    $env:BLUENT_MASKEDFIELD_RENDER_MODE = $Mode
    $env:BLUENT_MASKEDFIELD_ROUTE = $route
    $env:BLUENT_MASKEDFIELD_EVIDENCE_DIR = $evidenceDir

    Push-Location $repo
    try {
        & node 'scripts/quality/probe_v3_maskedfield.mjs' $base
        if ($LASTEXITCODE -ne 0) { throw "MaskedField browser probe failed: $Browser / $Mode" }
    }
    finally { Pop-Location }
}
finally {
    Remove-Item Env:BROWSER_PATH,Env:BLUENT_MASKEDFIELD_BROWSER,Env:BLUENT_MASKEDFIELD_RENDER_MODE,Env:BLUENT_MASKEDFIELD_ROUTE,Env:BLUENT_MASKEDFIELD_EVIDENCE_DIR -ErrorAction SilentlyContinue
    $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment

    if ($hostProcess) { & taskkill.exe /PID $hostProcess.Id /T /F 2>$null | Out-Null }

    $remaining = @()
    for ($attempt = 0; $attempt -lt 12; $attempt++) {
        $remaining = @(Get-CimInstance Win32_Process | Where-Object { $_.Name -in @('chrome.exe', 'msedge.exe') -and $_.CommandLine -like "*$profilePrefix*" })
        if ($remaining.Count -eq 0) { break }
        foreach ($item in $remaining) { Stop-Process -Id ([int]$item.ProcessId) -Force -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 300
    }
    $remaining = @(Get-CimInstance Win32_Process | Where-Object { $_.Name -in @('chrome.exe', 'msedge.exe') -and $_.CommandLine -like "*$profilePrefix*" })
    if ($remaining.Count -gt 0) { throw "QA browser cleanup incomplete: $($remaining.Count) run-owned browser processes remain." }

    Get-ChildItem $env:TEMP -Directory -Filter "$profilePrefix*" -ErrorAction SilentlyContinue | ForEach-Object {
        for ($attempt = 0; $attempt -lt 8; $attempt++) {
            try { Remove-Item $_.FullName -Recurse -Force -ErrorAction Stop; break }
            catch { Start-Sleep -Milliseconds 250 }
        }
    }

    if (Test-Path $log) { Write-Output "HOST LOG: $log"; Get-Content $log -Tail 40 }
    if (Test-Path $err) { Write-Output "HOST ERROR LOG: $err"; Get-Content $err -Tail 60 }
    if ($publishDir -and (Test-Path $publishDir)) { Remove-Item $publishDir -Recurse -Force -ErrorAction SilentlyContinue }
    if ($isolatedRepo -and (Test-Path $isolatedRepo)) { Remove-Item $isolatedRepo -Recurse -Force -ErrorAction SilentlyContinue }
}
