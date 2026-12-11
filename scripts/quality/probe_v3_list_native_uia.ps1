$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class BuiListNativeKeys {
 [DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr extra);
 [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr handle, out uint processId);
 public static void Tap(byte key, bool extended) {
   uint flag = extended ? 1u : 0u;
   keybd_event(key, 0, flag, UIntPtr.Zero);
   keybd_event(key, 0, flag | 2u, UIntPtr.Zero);
 }
 public static uint ForegroundProcessId() {
   uint id; GetWindowThreadProcessId(GetForegroundWindow(), out id); return id;
 }
}
"@
$profile = $env:BLUENT_PROFILE
$process = Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profile) -and $_.CommandLine -notmatch '--type=' } | Select-Object -First 1
if (-not $process) { throw "Isolated Edge process not found for profile $profile" }
$edgePid = [int]$process.ProcessId
$shell = New-Object -ComObject WScript.Shell
if (-not $shell.AppActivate($edgePid)) { throw "Could not foreground isolated Edge process $edgePid" }
Start-Sleep -Milliseconds 900
if ([BuiListNativeKeys]::ForegroundProcessId() -ne [uint32]$edgePid) { throw "Edge is not foreground; refusing native keyboard injection." }
$root = [System.Windows.Automation.AutomationElement]::RootElement
$condition = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ProcessIdProperty, $edgePid)
$window = $root.FindFirst([System.Windows.Automation.TreeScope]::Children, $condition)
if (-not $window) { $window = $root.FindFirst([System.Windows.Automation.TreeScope]::Descendants, $condition) }
if (-not $window) { throw "Edge UI Automation window missing for process $edgePid" }
$all = $window.FindAll([System.Windows.Automation.TreeScope]::Descendants, [System.Windows.Automation.Condition]::TrueCondition)
$nodes = @()
$workspace = $null
$multi = $null
for ($i=0; $i -lt $all.Count; $i++) {
  $item = $all.Item($i)
  $type = $item.Current.ControlType
  if ($item.Current.Name -or $type -in @([System.Windows.Automation.ControlType]::List,[System.Windows.Automation.ControlType]::ListItem)) {
    $nodes += [pscustomobject]@{Name=$item.Current.Name;Type=$type.ProgrammaticName;ClassName=$item.Current.ClassName;AutomationId=$item.Current.AutomationId;ProcessId=$item.Current.ProcessId;HasKeyboardFocus=$item.Current.HasKeyboardFocus}
  }
  if ($type -eq [System.Windows.Automation.ControlType]::List -and $item.Current.Name -eq 'Workspace sections') { $workspace = $item }
  if ($type -eq [System.Windows.Automation.ControlType]::List -and $item.Current.Name -eq 'Choose categories') { $multi = $item }
}
if (-not $workspace) { throw "Native UIA could not find Workspace sections listbox. Nodes=$($nodes | ConvertTo-Json -Compress -Depth 4)" }
if (-not $multi) { throw "Native UIA could not find Choose categories listbox. Nodes=$($nodes | ConvertTo-Json -Compress -Depth 4)" }
function Find-ListItem($container, [string]$name) {
  $items = $container.FindAll([System.Windows.Automation.TreeScope]::Descendants,
    (New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::ListItem)))
  for ($i=0; $i -lt $items.Count; $i++) { if (([string]$items.Item($i).Current.Name).IndexOf($name,[StringComparison]::OrdinalIgnoreCase) -ge 0) { return $items.Item($i) } }
  return $null
}
$myFiles = Find-ListItem $workspace 'My files'
$recent = Find-ListItem $workspace 'Recent'
$books = Find-ListItem $multi 'Books'
$computers = Find-ListItem $multi 'Computers'
if (-not $myFiles -or -not $recent -or -not $books -or -not $computers) {
  throw "Native UIA option mapping incomplete. Workspace=$($workspace.Current.Name); Multi=$($multi.Current.Name); nodes=$($nodes | ConvertTo-Json -Compress -Depth 4)"
}
$nvdaPid = [int]$env:BLUENT_NVDA_PID
$nvdaLogPath = $env:BLUENT_NVDA_LOG
$speechRoot = [System.Windows.Automation.AutomationElement]::RootElement
$speechCondition = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ProcessIdProperty,$nvdaPid)
$speechWindow = $speechRoot.FindFirst([System.Windows.Automation.TreeScope]::Children,$speechCondition)
if (-not $speechWindow -or $speechWindow.Current.Name -notmatch 'Speech Viewer') { throw "NVDA Speech Viewer missing for process $nvdaPid" }
$speechDoc = $speechWindow.FindFirst([System.Windows.Automation.TreeScope]::Descendants,
  (New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::Document)))
$speechPattern = $null
if (-not $speechDoc -or -not $speechDoc.TryGetCurrentPattern([System.Windows.Automation.TextPattern]::Pattern,[ref]$speechPattern)) { throw 'NVDA Speech Viewer text pattern unavailable' }
function Get-SpeechText { return $speechPattern.DocumentRange.GetText(100000) }
function Get-Focused {
  $f = [System.Windows.Automation.AutomationElement]::FocusedElement
  return [pscustomobject]@{Name=$f.Current.Name;Type=$f.Current.ControlType.ProgrammaticName;ProcessId=$f.Current.ProcessId;HasKeyboardFocus=$f.Current.HasKeyboardFocus}
}
$before = Get-SpeechText
$myFiles.SetFocus()
Start-Sleep -Milliseconds 1500
$focusedFirst = Get-SpeechText
$focusFirst = Get-Focused
[BuiListNativeKeys]::Tap(0x28,$true)
Start-Sleep -Milliseconds 1600
$afterArrow = Get-SpeechText
$focusAfterArrow = Get-Focused
$recentFocused = ([string]$focusAfterArrow.Name).IndexOf('Recent',[StringComparison]::OrdinalIgnoreCase) -ge 0
$books.SetFocus()
Start-Sleep -Milliseconds 1400
$beforeSpace = Get-SpeechText
[BuiListNativeKeys]::Tap(0x20,$false)
Start-Sleep -Milliseconds 1600
$afterSpace = Get-SpeechText
$focusAfterSpace = Get-Focused
$computers.SetFocus()
Start-Sleep -Milliseconds 1400
$afterComputers = Get-SpeechText
$focusAfterComputers = Get-Focused
$speechAnnouncements = @(Select-String -LiteralPath $nvdaLogPath -Pattern 'Speaking \[' | ForEach-Object { $_.Line.Trim() })
$transcript = $speechAnnouncements -join [Environment]::NewLine
$required = @('My files','Recent','Books','Computers')
$matched = @($required | Where-Object { $transcript.IndexOf($_,[StringComparison]::OrdinalIgnoreCase) -ge 0 })
$missing = @($required | Where-Object { $transcript.IndexOf($_,[StringComparison]::OrdinalIgnoreCase) -lt 0 })
$result = [ordered]@{
  browserProcessId=$edgePid; browserWindowTitle=$window.Current.Name
  nvdaProcessId=$nvdaPid; nvdaVersion=$env:BLUENT_NVDA_VERSION
  speechViewerWindow=$speechWindow.Current.Name; speechCaptureSource='NVDA debug speech.speech.speak events'
  singleListbox=$workspace.Current.Name; singleFirstOption=$myFiles.Current.Name; singleNextOption=$recent.Current.Name
  multiListbox=$multi.Current.Name; multiOptions=@($books.Current.Name,$computers.Current.Name)
  focusFirst=$focusFirst; focusAfterArrow=$focusAfterArrow; recentReceivedNativeFocus=$recentFocused
  before=$before; afterFirstFocus=$focusedFirst; afterArrowDown=$afterArrow
  beforeMultiSpace=$beforeSpace; afterMultiSpace=$afterSpace; focusAfterSpace=$focusAfterSpace
  speechAnnouncements=$speechAnnouncements; transcript=$transcript; requiredSpeechTokens=$required
  matchedSpeechTokens=$matched; missingSpeechTokens=$missing
  uiaNodeSummary=$nodes
}
$result | ConvertTo-Json -Depth 7 | Set-Content -Encoding UTF8 $env:BLUENT_NVDA_OUTPUT
$transcript | Set-Content -Encoding UTF8 $env:BLUENT_NVDA_SPEECH
if (-not $recentFocused) { throw "Native ArrowDown did not focus Recent: $($result | ConvertTo-Json -Compress -Depth 5)" }
if ($matched.Count -lt 3) { throw "NVDA speech log did not contain enough option announcements: $($result | ConvertTo-Json -Compress -Depth 5)" }
