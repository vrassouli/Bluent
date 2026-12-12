param([ValidateSet('show-info','show-persistent-status','show-error','show-warning','dismiss')][string]$Action)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName UIAutomationClient;Add-Type -AssemblyName UIAutomationTypes
Add-Type -TypeDefinition @"
using System; using System.Runtime.InteropServices;
public static class BuiToastNvdaKeys {
 [DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr extra);
 [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr handle, out uint processId);
 public static void Tap(byte key) { keybd_event(key,0,0,UIntPtr.Zero); keybd_event(key,0,2,UIntPtr.Zero); }
 public static uint ForegroundProcessId() { uint id; GetWindowThreadProcessId(GetForegroundWindow(),out id); return id; }
}
"@
$nvdaPid=[int]$env:BLUENT_NVDA_PID;$nvdaLog=$env:BLUENT_NVDA_LOG;$profile=$env:BLUENT_EDGE_PROFILE
if(-not $nvdaPid -or -not(Test-Path -LiteralPath $nvdaLog) -or -not $profile){throw 'NVDA PID/log or isolated Edge profile is missing.'}
$edge=Get-CimInstance Win32_Process -Filter "Name='msedge.exe'"|Where-Object {$_.CommandLine -and $_.CommandLine.Contains($profile) -and $_.CommandLine -notmatch '--type='}|Select-Object -First 1
if(-not $edge){throw 'Isolated Edge process not found.'};$edgePid=[int]$edge.ProcessId
$shell=New-Object -ComObject WScript.Shell;if(-not $shell.AppActivate($edgePid)){throw 'Could not foreground isolated Edge.'};Start-Sleep -Milliseconds 500
if([BuiToastNvdaKeys]::ForegroundProcessId() -ne [uint32]$edgePid){throw 'Edge is not foreground; refusing native keyboard injection.'}
$root=[System.Windows.Automation.AutomationElement]::RootElement;$cond=New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ProcessIdProperty,$edgePid)
$window=$root.FindFirst([System.Windows.Automation.TreeScope]::Children,$cond);if(-not $window){$window=$root.FindFirst([System.Windows.Automation.TreeScope]::Descendants,$cond)};if(-not $window){throw 'Edge UIA window missing.'}
$all=$window.FindAll([System.Windows.Automation.TreeScope]::Descendants,[System.Windows.Automation.Condition]::TrueCondition)
$targetName=switch($Action){'show-info'{'Show Info Toast'}'show-persistent-status'{'Show Persistent Status'}'show-error'{'Show Error Toast'}'show-warning'{'Show Warning Toast'}default{'Dismiss notification'}};$target=$null
for($i=0;$i -lt $all.Count;$i++){if([string]$all.Item($i).Current.Name -eq $targetName){$target=$all.Item($i);break}}
if(-not $target){$names=@();for($i=0;$i -lt $all.Count;$i++){if($all.Item($i).Current.Name){$names+=$all.Item($i).Current.Name}};throw "UIA target '$targetName' missing. Available=$($names -join ' | ')"}
$target.SetFocus();Start-Sleep -Milliseconds 400;$focus=[System.Windows.Automation.AutomationElement]::FocusedElement
if($focus.Current.Name -ne $targetName){throw "Focus mismatch: $($focus.Current.Name)"};[BuiToastNvdaKeys]::Tap(0x0D);Start-Sleep -Milliseconds 2200
$nvdaRoot=[System.Windows.Automation.AutomationElement]::RootElement;$nvdaCond=New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ProcessIdProperty,$nvdaPid)
$speech=$nvdaRoot.FindFirst([System.Windows.Automation.TreeScope]::Children,$nvdaCond);if(-not $speech){$speech=$nvdaRoot.FindFirst([System.Windows.Automation.TreeScope]::Descendants,$nvdaCond)}
if(-not $speech -or $speech.Current.Name -notmatch 'Speech Viewer'){throw 'Actual NVDA Speech Viewer was not found.'}
$doc=$speech.FindFirst([System.Windows.Automation.TreeScope]::Descendants,(New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::Document)))
$pattern=$null;if(-not $doc -or -not $doc.TryGetCurrentPattern([System.Windows.Automation.TextPattern]::Pattern,[ref]$pattern)){throw 'Speech Viewer TextPattern unavailable.'}
$text=$pattern.DocumentRange.GetText(100000);$lines=@(Select-String -LiteralPath $nvdaLog -Pattern '^\s*Speaking \['|ForEach-Object {$_.Line.Trim()})
[ordered]@{action=$Action;targetName=$targetName;targetControlType=$target.Current.ControlType.ProgrammaticName;edgeProcessId=$edgePid;nvdaProcessId=$nvdaPid;speechViewerWindow=$speech.Current.Name;speechViewerText=$text;speechAnnouncements=$lines;speechTranscript=($lines -join [Environment]::NewLine);speechViewerHasText=($text.Length -gt 0);announcementCount=$lines.Count}|ConvertTo-Json -Depth 6 -Compress
