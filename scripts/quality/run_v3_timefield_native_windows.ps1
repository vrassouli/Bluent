param(
    [ValidateSet("Edge")]
    [string]$Browser = "Edge"
)

$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$evidence = Join-Path $repo 'docs\v3\quality\evidence\BLUENT-TIMEFIELD-NATIVE-WINDOWS-HIGH-CONTRAST-2026-11-28'
$browserPath = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
if (-not (Test-Path $browserPath)) { throw "Microsoft Edge not found: $browserPath" }
if (Test-Path $evidence) { throw "Refusing to overwrite existing native evidence: $evidence" }

if (-not ("NativeTimeFieldHighContrast" -as [type])) {
    Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class NativeTimeFieldHighContrast {
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    public struct HIGHCONTRAST {
        public uint cbSize;
        public uint dwFlags;
        public IntPtr lpszDefaultScheme;
    }
    [DllImport("user32.dll", EntryPoint = "SystemParametersInfoW", SetLastError = true)]
    public static extern bool SystemParametersInfo(uint action, uint param, ref HIGHCONTRAST value, uint flags);
}
"@
}

function Get-NativeHighContrastState {
    $value = New-Object NativeTimeFieldHighContrast+HIGHCONTRAST
    $value.cbSize = [uint32][Runtime.InteropServices.Marshal]::SizeOf($value)
    if (-not [NativeTimeFieldHighContrast]::SystemParametersInfo(0x0042, 0, [ref]$value, 0)) {
        throw "SPI_GETHIGHCONTRAST failed: $([Runtime.InteropServices.Marshal]::GetLastWin32Error())"
    }
    $scheme = if ($value.lpszDefaultScheme -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::PtrToStringUni($value.lpszDefaultScheme)
    } else { $null }
    return [pscustomobject]@{
        Flags = [uint32]$value.dwFlags
        Enabled = (($value.dwFlags -band 1) -ne 0)
        Scheme = $scheme
    }
}

function Set-NativeHighContrastState([uint32]$Flags, [string]$Scheme) {
    $schemePointer = [IntPtr]::Zero
    if ($null -ne $Scheme) {
        $schemePointer = [Runtime.InteropServices.Marshal]::StringToHGlobalUni($Scheme)
    }
    try {
        $value = New-Object NativeTimeFieldHighContrast+HIGHCONTRAST
        $value.cbSize = [uint32][Runtime.InteropServices.Marshal]::SizeOf($value)
        $value.dwFlags = $Flags
        $value.lpszDefaultScheme = $schemePointer
        # SPIF_UPDATEINIFILE | SPIF_SENDCHANGE, with the original scheme untouched.
        if (-not [NativeTimeFieldHighContrast]::SystemParametersInfo(0x0043, $value.cbSize, [ref]$value, 0x03)) {
            throw "SPI_SETHIGHCONTRAST failed: $([Runtime.InteropServices.Marshal]::GetLastWin32Error())"
        }
    } finally {
        if ($schemePointer -ne [IntPtr]::Zero) {
            [Runtime.InteropServices.Marshal]::FreeHGlobal($schemePointer)
        }
    }
}

$envNames = @(
    'BROWSER_PATH',
    'BLUENT_TIMEFIELD_BROWSER',
    'BLUENT_TIMEFIELD_RENDER_MODE',
    'BLUENT_TIMEFIELD_EVIDENCE_DIR',
    'BLUENT_TIMEFIELD_EXPECT_NATIVE_FORCED_COLORS'
)
$previousEnv = @{}
foreach ($name in $envNames) {
    $previousEnv[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
}

$original = Get-NativeHighContrastState
$enabled = $null
$restored = $null
$restoreExact = $false
$testExitCode = 0
$testError = $null
$restoreError = $null
$os = Get-CimInstance Win32_OperatingSystem
$edgeVersion = (Get-Item $browserPath).VersionInfo.FileVersion
New-Item -ItemType Directory -Force -Path $evidence | Out-Null
$stdout = Join-Path $evidence 'native-high-contrast-run.log'
$stderr = Join-Path $evidence 'native-high-contrast-run.err'

try {
    if (-not $original.Enabled) {
        Set-NativeHighContrastState ($original.Flags -bor 1) $original.Scheme
    }
    Start-Sleep -Seconds 2
    $enabled = Get-NativeHighContrastState
    if (-not $enabled.Enabled) { throw 'Windows did not report native High Contrast enabled.' }

    $env:BROWSER_PATH = $browserPath
    $env:BLUENT_TIMEFIELD_BROWSER = $Browser
    $env:BLUENT_TIMEFIELD_RENDER_MODE = 'WebAssembly'
    $env:BLUENT_TIMEFIELD_EVIDENCE_DIR = $evidence
    $env:BLUENT_TIMEFIELD_EXPECT_NATIVE_FORCED_COLORS = '1'

    $runner = Join-Path $repo 'scripts\quality\run_v3_timefield.ps1'
    & pwsh -NoLogo -NoProfile -ExecutionPolicy Bypass -File $runner -Mode WebAssembly -Browser $Browser *> $stdout
    $testExitCode = $LASTEXITCODE
    if ($testExitCode -ne 0) {
        $testError = "TimeField native Windows High Contrast browser run exited with code $testExitCode. See $stdout"
    } else {
        # The shared runner writes to its canonical Edge/WASM directory; copy only after
        # proving that this report came from the native OS state and all assertions passed.
        $standardEvidence = Join-Path $repo 'docs\v3\quality\evidence\BLUENT-TIMEFIELD-Edge-WebAssembly-2026-11-28'
        $sourceReport = Join-Path $standardEvidence 'timefield-probe.json'
        $sourceScreenshot = Join-Path $standardEvidence 'timefield-showcase.png'
        if (-not (Test-Path $sourceReport) -or -not (Test-Path $sourceScreenshot)) {
            throw 'The standard browser runner did not produce both JSON and screenshot artifacts.'
        }
        $reportObject = Get-Content $sourceReport -Raw | ConvertFrom-Json
        if (-not $reportObject.expectsNativeForcedColors -or -not $reportObject.nativeForcedColorsAtLoad -or $reportObject.checksPassed -ne $reportObject.checksTotal -or $reportObject.failures.Count -ne 0) {
            throw 'The browser report does not prove a successful native Windows High Contrast run.'
        }
        Copy-Item -LiteralPath $sourceReport -Destination (Join-Path $evidence 'timefield-probe.json')
        Copy-Item -LiteralPath $sourceScreenshot -Destination (Join-Path $evidence 'timefield-showcase.png')
    }
} catch {
    $testExitCode = 1
    $testError = $_.Exception.Message
} finally {
    try {
        Set-NativeHighContrastState $original.Flags $original.Scheme
        Start-Sleep -Milliseconds 700
        $restored = Get-NativeHighContrastState
        $restoreExact = ($restored.Flags -eq $original.Flags) -and ($restored.Scheme -ceq $original.Scheme)
        if (-not $restoreExact) {
            throw "Native High Contrast restore mismatch. Original flags/scheme=$($original.Flags)/$($original.Scheme); restored=$($restored.Flags)/$($restored.Scheme)"
        }
    } catch {
        $restoreError = $_.Exception.Message
    }

    foreach ($name in $envNames) {
        if ($null -eq $previousEnv[$name]) {
            Remove-Item "Env:$name" -ErrorAction SilentlyContinue
        } else {
            [Environment]::SetEnvironmentVariable($name, $previousEnv[$name], 'Process')
        }
    }

    $metadata = [ordered]@{
        issue = 439
        testedAt = (Get-Date).ToString('o')
        browser = 'Microsoft Edge'
        browserVersion = $edgeVersion
        renderMode = 'WebAssembly'
        operatingSystem = $os.Caption
        windowsBuild = $os.BuildNumber
        nativeHighContrastApi = 'SystemParametersInfoW / SPI_GETHIGHCONTRAST / SPI_SETHIGHCONTRAST'
        original = $original
        enabledDuringTest = $enabled
        restored = $restored
        exactlyRestored = $restoreExact
        browserProbeExitCode = $testExitCode
        browserProbeError = $testError
        restoreError = $restoreError
        probeReport = Join-Path $evidence 'timefield-probe.json'
        showcaseScreenshot = Join-Path $evidence 'timefield-showcase.png'
        note = 'One built-in High Contrast scheme only. Native visual/runtime evidence; not spoken screen-reader certification or human design approval.'
    }
    [IO.File]::WriteAllText(
        (Join-Path $evidence 'native-high-contrast-environment.json'),
        ($metadata | ConvertTo-Json -Depth 10) + [Environment]::NewLine,
        [Text.UTF8Encoding]::new($false)
    )
}

if ($restoreError) { throw "Native Windows High Contrast restoration failed: $restoreError" }
if (-not $restoreExact) { throw 'Native Windows High Contrast settings were not restored exactly.' }
if ($testExitCode -ne 0) { throw $testError }
Write-Output "Native Windows High Contrast TimeField evidence: $evidence"
Write-Output "Original state restored exactly: flags=$($restored.Flags), scheme=$($restored.Scheme)"