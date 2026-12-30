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
$project = Join-Path $repo 'src\Bluent.UI.Demo\Bluent.UI.Demo.csproj'
$log = Join-Path $env:TEMP "bluent-v3-439-timefield-$qaId.out.log"
$err = Join-Path $env:TEMP "bluent-v3-439-timefield-$qaId.err.log"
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

$profilePrefix = "bluent-v3-439-timefield-$qaId-"
$evidenceDir = Join-Path $repo "docs\v3\quality\evidence\BLUENT-TIMEFIELD-$Browser-$Mode-2026-11-28"
$route = if ($Mode -eq 'InteractiveServer') { '/compatibility/timefield-server' } else { '/compatibility/timefield-probe' }

try {
    New-Item -ItemType Directory -Force -Path $evidenceDir | Out-Null

    if ($Mode -eq 'InteractiveServer') {
        $project = Join-Path $repo 'src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj'
        # The user's interactive SSR host can legitimately keep the shared
        # bin/Release directory locked. Rebuild the changed Bluent.UI assembly,
        # publish the existing Release SSR graph to an isolated directory without
        # rebuilding/copying into the locked host output, then inject that fresh
        # component assembly into the isolated publish. Static Web Assets remain
        # the genuine production-publish output of this exact SSR project.
        $uiProject = Join-Path $repo 'src\Bluent.UI\Bluent.UI.csproj'
        $uiAssembly = Join-Path $repo 'src\Bluent.UI\bin\Release\net10.0\Bluent.UI.dll'
        $publishDir = Join-Path $env:TEMP "bluent-v3-439-ssr-$qaId"
        New-Item -ItemType Directory -Force -Path $publishDir | Out-Null
        & dotnet build $uiProject --configuration Release --no-restore --nologo --verbosity quiet -warnaserror
        if ($LASTEXITCODE -ne 0) { throw 'Bluent.UI current-source Release build failed.' }
        if (-not (Test-Path $uiAssembly)) { throw 'Bluent.UI current-source Release assembly is missing.' }

        & dotnet publish $project -c Release --no-build --no-restore -o $publishDir -v quiet
        if ($LASTEXITCODE -ne 0) { throw 'InteractiveServer Release publish failed.' }

        Copy-Item -LiteralPath $uiAssembly -Destination (Join-Path $publishDir 'Bluent.UI.dll') -Force
        $uiSymbols = [IO.Path]::ChangeExtension($uiAssembly, '.pdb')
        if (Test-Path $uiSymbols) { Copy-Item -LiteralPath $uiSymbols -Destination (Join-Path $publishDir 'Bluent.UI.pdb') -Force }

        $env:ASPNETCORE_ENVIRONMENT = 'Production'
        $entry = Join-Path $publishDir 'Bluent.UI.Demo.SSR.dll'
        $hostProcess = Start-Process dotnet -WorkingDirectory $publishDir -ArgumentList @($entry, '--urls', $base) -PassThru -WindowStyle Hidden -RedirectStandardOutput $log -RedirectStandardError $err
    } else {
        & dotnet build $project --configuration Debug --no-restore --nologo --verbosity quiet
        if ($LASTEXITCODE -ne 0) { throw 'WebAssembly Demo Debug build failed.' }

        $hostProcess = Start-Process dotnet -WorkingDirectory $repo -ArgumentList @('run', '--project', $project, '-c', 'Debug', '--no-build', '--no-launch-profile', '--urls', $base) -PassThru -WindowStyle Hidden -RedirectStandardOutput $log -RedirectStandardError $err
    }

    $ready = $false
    for ($i = 0; $i -lt 120; $i++) {
        if ($hostProcess.HasExited) { throw "Demo host exited before readiness. See $err" }
        try {
            $response = Invoke-WebRequest ($base + $route) -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200) { $ready = $true; break }
        } catch {}
        Start-Sleep -Milliseconds 400
    }
    if (-not $ready) { throw "TimeField route did not become ready at $base$route. See $log and $err" }

    $env:BROWSER_PATH = $browserPath
    $env:BLUENT_TIMEFIELD_BROWSER = $Browser
    $env:BLUENT_TIMEFIELD_RENDER_MODE = $Mode
    $env:BLUENT_TIMEFIELD_ROUTE = $route
    $env:BLUENT_TIMEFIELD_EVIDENCE_DIR = $evidenceDir

    Push-Location $repo
    try {
        & node 'scripts/quality/probe_v3_timefield.mjs' $base
        if ($LASTEXITCODE -ne 0) { throw "TimeField browser probe failed: $Browser / $Mode" }
    }
    finally { Pop-Location }
}
finally {
    Remove-Item Env:BROWSER_PATH,Env:BLUENT_TIMEFIELD_BROWSER,Env:BLUENT_TIMEFIELD_RENDER_MODE,Env:BLUENT_TIMEFIELD_ROUTE,Env:BLUENT_TIMEFIELD_EVIDENCE_DIR -ErrorAction SilentlyContinue
    $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment

    if ($hostProcess) { & taskkill.exe /PID $hostProcess.Id /T /F 2>$null | Out-Null }

    $remaining = @()
    for ($attempt = 0; $attempt -lt 12; $attempt++) {
        $remaining = @(Get-CimInstance Win32_Process | Where-Object { $_.Name -in @('chrome.exe', 'msedge.exe') -and $_.CommandLine -like "*$profilePrefix*" })
        if ($remaining.Count -eq 0) { break }
        foreach ($item in $remaining) { Stop-Process -Id ([int]$item.ProcessId) -Force -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 300
    }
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
}