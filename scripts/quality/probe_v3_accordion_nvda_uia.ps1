$ErrorActionPreference='Stop'
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class Bui469NvdaKeys {
 [DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr extra);
 [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr handle, out uint pid);
 public static uint ForegroundProcessId(){uint id;GetWindowThreadProcessId(GetForegroundWindow(),out id);return id;}
 public static void Tap(byte key,bool extended){uint f=extended?1u:0u;keybd_event(key,0,f,UIntPtr.Zero);keybd_event(key,0,f|2u,UIntPtr.Zero);}
}
"@
$profile=$env:BLUENT_PROFILE
$process=Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object {$_.CommandLine -and $_.CommandLine.Contains($profile) -and $_.CommandLine -notmatch '--type='} | Select-Object -First 1
if(-not $process){throw "Isolated Edge process not found for $profile"}
$edgePid=[int]$process.ProcessId
$shell=New-Object -ComObject WScript.Shell
function Activate-Edge {if(-not $shell.AppActivate($edgePid)){throw "Could not foreground isolated Edge process $edgePid"};Start-Sleep -Milliseconds 700;if([Bui469NvdaKeys]::ForegroundProcessId() -ne [uint32]$edgePid){throw 'Isolated Edge is not the foreground app; refusing native keyboard input.'}}
$root=[System.Windows.Automation.AutomationElement]::RootElement
$condition=New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ProcessIdProperty,$edgePid)
$window=$root.FindFirst([System.Windows.Automation.TreeScope]::Children,$condition)
if(-not $window){$window=$root.FindFirst([System.Windows.Automation.TreeScope]::Descendants,$condition)}
if(-not $window){throw "Edge UI Automation window missing for process $edgePid"}
$items=$window.FindAll([System.Windows.Automation.TreeScope]::Descendants,[System.Windows.Automation.Condition]::TrueCondition)
$buttons=@();$trigger=$null;$billing=$null;$action=$null
for($i=0;$i -lt $items.Count;$i++){$item=$items.Item($i);if($item.Current.ControlType -eq [System.Windows.Automation.ControlType]::Button){$name=$item.Current.Name;if($name){$buttons += [pscustomobject]@{Name=$name;Class=$item.Current.ClassName;Id=$item.Current.AutomationId;ProcessId=$item.Current.ProcessId}};if($name -match 'Order summary'){$trigger=$item};if($name -match 'Billing contact'){$billing=$item};if($name -match 'Edit contact'){$action=$item}}}
if(-not $trigger){throw ('Order summary UIA button missing: '+($buttons|ConvertTo-Json -Compress))};if(-not $billing){throw ('Billing contact UIA button missing: '+($buttons|ConvertTo-Json -Compress))};if(-not $action){throw ('Edit contact UIA button missing: '+($buttons|ConvertTo-Json -Compress))}
$nvdaPid=[int]$env:BLUENT_NVDA_PID;$nvdaLog=$env:BLUENT_NVDA_LOG
if(-not $nvdaLog -or -not(Test-Path -LiteralPath $nvdaLog)){throw "NVDA debug log missing: $nvdaLog"}
$speechCondition=New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ProcessIdProperty,$nvdaPid)
$speechWindow=$root.FindFirst([System.Windows.Automation.TreeScope]::Children,$speechCondition)
if(-not $speechWindow -or $speechWindow.Current.Name -notmatch 'Speech Viewer'){throw "NVDA Speech Viewer window missing for process $nvdaPid"}
$speechDoc=$speechWindow.FindFirst([System.Windows.Automation.TreeScope]::Descendants,(New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::Document)))
$speechPattern=$null;if(-not $speechDoc -or -not $speechDoc.TryGetCurrentPattern([System.Windows.Automation.TextPattern]::Pattern,[ref]$speechPattern)){throw 'NVDA Speech Viewer text pattern unavailable'}
function Get-SpeechText {return $speechPattern.DocumentRange.GetText(100000)}
function Get-FocusedControl {$f=[System.Windows.Automation.AutomationElement]::FocusedElement;return [pscustomobject]@{Name=$f.Current.Name;ControlType=$f.Current.ControlType.ProgrammaticName;ClassName=$f.Current.ClassName;AutomationId=$f.Current.AutomationId;ProcessId=$f.Current.ProcessId;HasKeyboardFocus=$f.Current.HasKeyboardFocus}}
$before=Get-SpeechText;Activate-Edge;$trigger.SetFocus();Start-Sleep -Milliseconds 1500;$focused=Get-SpeechText;$focusControl=Get-FocusedControl
if($focusControl.Name -notmatch 'Order summary'){throw ('UIA focus did not land on Order summary: '+($focusControl|ConvertTo-Json -Compress))}
Activate-Edge;[Bui469NvdaKeys]::Tap(0x0D,$false);Start-Sleep -Milliseconds 1800;$afterEnter=Get-SpeechText;$enterFocus=Get-FocusedControl
Activate-Edge;$billing.SetFocus();Start-Sleep -Milliseconds 1300;$billingSpeech=Get-SpeechText;$billingFocus=Get-FocusedControl
Activate-Edge;[Bui469NvdaKeys]::Tap(0x09,$false);Start-Sleep -Milliseconds 1300;$afterTab=Get-SpeechText;$tabFocus=Get-FocusedControl
$actionViaTab=$tabFocus.Name -match 'Edit contact' -and $tabFocus.ControlType -eq 'ControlType.Button'
if(-not $actionViaTab){throw ('Native Tab did not reach independent Edit contact UIA Button: '+($tabFocus|ConvertTo-Json -Compress))}
Activate-Edge;[Bui469NvdaKeys]::Tap(0x0D,$false);Start-Sleep -Milliseconds 1500;$afterAction=Get-SpeechText;$actionFocus=Get-FocusedControl
$announcements=@(Select-String -LiteralPath $nvdaLog -Pattern '^\s*Speaking \[' | ForEach-Object {$_.Line.Trim()});$transcript=$announcements -join [Environment]::NewLine
$required=@('Order summary','collapsed','expanded','Billing contact','Edit contact');$matched=@($required|Where-Object {$transcript.IndexOf($_,[StringComparison]::OrdinalIgnoreCase) -ge 0});$missing=@($required|Where-Object {$transcript.IndexOf($_,[StringComparison]::OrdinalIgnoreCase) -lt 0})
$result=[ordered]@{browserProcessId=$edgePid;browserWindow=$window.Current.Name;triggerName=$trigger.Current.Name;triggerControlType=$trigger.Current.ControlType.ProgrammaticName;billingTriggerName=$billing.Current.Name;billingTriggerControlType=$billing.Current.ControlType.ProgrammaticName;headerActionName=$action.Current.Name;headerActionControlType=$action.Current.ControlType.ProgrammaticName;nativeKeyboardTabReachedHeaderAction=$actionViaTab;nvdaProcessId=$nvdaPid;nvdaVersion=$env:BLUENT_NVDA_VERSION;speechViewerProcessId=$speechWindow.Current.ProcessId;speechViewerWindow=$speechWindow.Current.Name;speechViewerText=$afterAction;speechAnnouncements=$announcements;speechTranscript=$transcript;requiredTokens=$required;matchedTokens=$matched;missingTokens=$missing;before=$before;afterTriggerFocus=$focused;afterTriggerEnter=$afterEnter;afterBillingFocus=$billingSpeech;afterTab=$afterTab;afterAction=$afterAction;triggerFocusControl=$focusControl;afterEnterFocusControl=$enterFocus;billingFocusControl=$billingFocus;afterTabFocusControl=$tabFocus;afterActionFocusControl=$actionFocus;buttonInventory=$buttons}
[IO.File]::WriteAllText($env:BLUENT_NVDA_OUTPUT,($result|ConvertTo-Json -Depth 7),[Text.UTF8Encoding]::new($false));[IO.File]::WriteAllText($env:BLUENT_NVDA_SPEECH,$transcript,[Text.UTF8Encoding]::new($false))
