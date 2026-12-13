[CmdletBinding()]
param(
    [ValidateSet("Chrome", "Edge", "Both")]
    [string]$Browser = "Both",
    [string]$OutputDirectory = "docs/v3/quality/evidence/issue-475/browser-production"
)
$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$qaId = [guid]::NewGuid().ToString("N")
$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
try { $listener.Start(); $port = $listener.LocalEndpoint.Port } finally { $listener.Stop() }
$base = "http://127.0.0.1:$port"
$published = Join-Path $env:TEMP "bluent-v3-475-datalist-ssr-$qaId"
$stdout = Join-Path $env:TEMP "bluent-v3-475-datalist-$qaId.out.log"
$stderr = Join-Path $env:TEMP "bluent-v3-475-datalist-$qaId.err.log"
$profilePrefix = "bluent-v3-475-datalist-server-$qaId-"
$project = Join-Path $repo "src\Bluent.UI.Demo.SSR\Bluent.UI.Demo.SSR.csproj"
$process = $null
$oldEnvironment = $env:ASPNETCORE_ENVIRONMENT
$programFilesX86 = [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')
$evidencePath = Join-Path $repo $OutputDirectory
$browserList = @()
if ($Browser -in @("Chrome", "Both")) {
    $chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
    if (-not (Test-Path $chrome)) { throw "Chrome executable not found: $chrome" }
    $browserList += @{ Name = "Chrome"; Path = $chrome }
}
if ($Browser -in @("Edge", "Both")) {
    $edge = @("$programFilesX86\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
    if (-not $edge) { throw "Edge executable not found" }
    $browserList += @{ Name = "Edge"; Path = $edge }
}
New-Item -ItemType Directory -Force -Path $evidencePath | Out-Null
try {
    Push-Location $repo
    try {
        & dotnet publish $project --configuration Release --no-restore --output $published --nologo --verbosity quiet
        if ($LASTEXITCODE -ne 0) { throw "Production SSR publish failed: $LASTEXITCODE" }
    } finally { Pop-Location }

    $env:ASPNETCORE_ENVIRONMENT = "Production"
    $entry = Join-Path $published "Bluent.UI.Demo.SSR.dll"
    $process = Start-Process dotnet -WorkingDirectory $published -ArgumentList @($entry, "--urls", $base) -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    $ready = $false
    for ($i = 0; $i -lt 120; $i++) {
        if ($process.HasExited) { throw "Production SSR host exited before readiness; inspect $stderr" }
        try {
            $response = Invoke-WebRequest ($base + "/compatibility/data-lists-server") -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200 -and $response.Content.Contains("datalist-interactive-ready")) { $ready = $true; break }
        } catch { }
        Start-Sleep -Milliseconds 350
    }
    if (-not $ready) { throw "Production DataList SSR route did not become ready at $base; inspect $stdout and $stderr" }
    Write-Output "Production-published DataList InteractiveServer route ready: $base/compatibility/data-lists-server"

    $env:BLUENT_DATALIST_PROFILE_PREFIX = $profilePrefix
    foreach ($item in $browserList) {
        Write-Output "Running $($item.Name) DataList Production InteractiveServer browser probe..."
        Push-Location $repo
        try {
            & node "scripts/quality/probe_v3_datalist_server.mjs" $base $item.Path $item.Name $evidencePath
            if ($LASTEXITCODE -ne 0) { throw "$($item.Name) DataList InteractiveServer probe failed: $LASTEXITCODE" }
        } finally { Pop-Location }
    }
    Write-Output "DataList Production InteractiveServer evidence: $evidencePath"
}
finally {
    $env:ASPNETCORE_ENVIRONMENT = $oldEnvironment
    Remove-Item Env:BLUENT_DATALIST_PROFILE_PREFIX -ErrorAction SilentlyContinue
    if ($process -and -not $process.HasExited) { & taskkill.exe /PID $process.Id /T /F 2>$null | Out-Null }
    $remaining = @()
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        $remaining = @(Get-CimInstance Win32_Process | Where-Object { $_.Name -in @("chrome.exe","msedge.exe") -and $_.CommandLine -and $_.CommandLine.Contains($profilePrefix) })
        if ($remaining.Count -eq 0) { break }
        foreach ($item in $remaining) { Stop-Process -Id ([int]$item.ProcessId) -Force -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 250
    }
    if ($remaining.Count -gt 0) { throw "DataList QA cleanup incomplete: $($remaining.Count) owned browser processes remain" }
    if (Test-Path $published) { Remove-Item $published -Recurse -Force -ErrorAction SilentlyContinue }
    if (Test-Path $stdout) { Write-Output "HOST LOG: $stdout"; Get-Content $stdout -Tail 60 }
    if (Test-Path $stderr) { Write-Output "HOST ERROR LOG: $stderr"; Get-Content $stderr -Tail 80 }
}