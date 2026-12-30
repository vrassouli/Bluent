$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class Bui487NvdaKeys {
 [DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr extra);
 [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr handle, out uint pid);
 public static uint ForegroundProcessId(){uint id;GetWindowThreadProcessId(GetForegroundWindow(),out id);return id;}
 public static void Tap(byte key,bool extended){uint f=extended?1u:0u;keybd_event(key,0,f,UIntPtr.Zero);keybd_event(key,0,f|2u,UIntPtr.Zero);}
 public static void CtrlHome(){keybd_event(0x11,0,0,UIntPtr.Zero);keybd_event(0x24,0,1,UIntPtr.Zero);keybd_event(0x24,0,3,UIntPtr.Zero);keybd_event(0x11,0,2,UIntPtr.Zero);}
}
"@
$profile=$env:BLUENT_EDGE_PROFILE
$nvdaPid=[int]$env:BLUENT_NVDA_PID
$nvdaLog=$env:BLUENT_NVDA_LOG
if(-not $profile -or -not $nvdaPid -or -not (Test-Path -LiteralPath $nvdaLog)){throw 'Missing isolated Edge profile or NVDA session.'}
$edgeProc=Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object {$_.CommandLine -and $_.CommandLine.Contains($profile) -and $_.CommandLine -notmatch '--type='} | Select-Object -First 1
if(-not $edgeProc){throw "Isolated Edge not found: $profile"}
$edgePid=[int]$edgeProc.ProcessId
$shell=New-Object -ComObject WScript.Shell
function Activate-Edge {
 if(-not $shell.AppActivate($edgePid)){throw 'Could not foreground isolated Edge.'}
 Start-Sleep -Milliseconds 500
 if([Bui487NvdaKeys]::ForegroundProcessId() -ne [uint32]$edgePid){throw 'Edge is not foreground; refusing native key injection.'}
}
$root=[System.Windows.Automation.AutomationElement]::RootElement
$edgeCondition=New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ProcessIdProperty,$edgePid)
$window=$root.FindFirst([System.Windows.Automation.TreeScope]::Children,$edgeCondition)
if(-not $window){$window=$root.FindFirst([System.Windows.Automation.TreeScope]::Descendants,$edgeCondition)}
if(-not $window){throw 'Edge accessibility window missing.'}
$items=$window.FindAll([System.Windows.Automation.TreeScope]::Descendants,[System.Windows.Automation.Condition]::TrueCondition)
$inventory=@()
$meter=$null;$increment=$null
for($i=0;$i -lt $items.Count;$i++){
 $e=$items.Item($i);$name=[string]$e.Current.Name
 if($name){$inventory += [pscustomobject]@{Name=$name;Type=$e.Current.ControlType.ProgrammaticName;LocalizedType=$e.Current.LocalizedControlType;Focusable=$e.Current.IsKeyboardFocusable;Class=$e.Current.ClassName}}
 if($name -match 'Server CPU utilization'){$meter=$e}
 if($name -match 'Increment server value'){$increment=$e}
}
if(-not $meter){throw "Gauge meter name missing from Edge UIA tree. Inventory: $($inventory | ConvertTo-Json -Compress)"}
$meterInfo=[pscustomobject]@{Name=$meter.Current.Name;ControlType=$meter.Current.ControlType.ProgrammaticName;LocalizedControlType=$meter.Current.LocalizedControlType;IsKeyboardFocusable=$meter.Current.IsKeyboardFocusable;ClassName=$meter.Current.ClassName;AutomationId=$meter.Current.AutomationId}
$nvdaCondition=New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ProcessIdProperty,$nvdaPid)
$speech=$root.FindFirst([System.Windows.Automation.TreeScope]::Children,$nvdaCondition)
if(-not $speech -or $speech.Current.Name -notmatch 'Speech Viewer'){throw 'Actual NVDA Speech Viewer window missing.'}
$doc=$speech.FindFirst([System.Windows.Automation.TreeScope]::Descendants,(New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::Document)))
$pattern=$null
if(-not $doc -or -not $doc.TryGetCurrentPattern([System.Windows.Automation.TextPattern]::Pattern,[ref]$pattern)){throw 'NVDA Speech Viewer TextPattern unavailable.'}
function Read-Speech {
 $lines=@(Select-String -LiteralPath $nvdaLog -Pattern '^\s*Speaking \[' | ForEach-Object {$_.Line.Trim()})
 return [pscustomobject]@{Viewer=$pattern.DocumentRange.GetText(100000);Lines=$lines}
}
function Read-Page {
 Activate-Edge
 [Bui487NvdaKeys]::CtrlHome()
 Start-Sleep -Milliseconds 900
 for($k=0;$k -lt 10;$k++){[Bui487NvdaKeys]::Tap(0x28,$true);Start-Sleep -Milliseconds 700}
 Start-Sleep -Milliseconds 500
 return Read-Speech
}
$before=Read-Speech
$initial=Read-Page
$initialTranscript=$initial.Lines -join [Environment]::NewLine
$initialName=$initialTranscript -match 'Server CPU utilization'
$initialValue=$initialTranscript -match '42 percent'
$initialMeter=$initialTranscript -match '\bmeter\b'
$focusInfo=$null;$updated=$null;$updatedTranscript=''
if($increment){
 Activate-Edge
 $increment.SetFocus()
 Start-Sleep -Milliseconds 500
 $focus=[System.Windows.Automation.AutomationElement]::FocusedElement
 $focusInfo=[pscustomobject]@{Name=$focus.Current.Name;ControlType=$focus.Current.ControlType.ProgrammaticName}
 if($focus.Current.Name -notmatch 'Increment server value'){throw "Increment button focus mismatch: $($focusInfo | ConvertTo-Json -Compress)"}
 Activate-Edge
 [Bui487NvdaKeys]::Tap(0x0D,$false)
 Start-Sleep -Milliseconds 1800
 $updated=Read-Page
 $updatedTranscript=$updated.Lines -join [Environment]::NewLine
}
$result=[ordered]@{
 browserProcessId=$edgePid
 browserWindow=$window.Current.Name
 nvdaProcessId=$nvdaPid
 nvdaVersion=$env:BLUENT_NVDA_VERSION
 speechViewerWindow=$speech.Current.Name
 meter=$meterInfo
 nativeKeyboardFocusable=$meter.Current.IsKeyboardFocusable
 initialSpeech=$initialTranscript
 initialViewerText=$initial.Viewer
 initialAnnouncedName=$initialName
 initialAnnouncedValue=$initialValue
 initialAnnouncedMeterRole=$initialMeter
 incrementButtonPresent=($null -ne $increment)
 incrementButtonFocus=$focusInfo
 updatedSpeech=$updatedTranscript
 updatedViewerText=$updated.Viewer
 inventory=$inventory
}
[IO.File]::WriteAllText($env:BLUENT_NVDA_OUTPUT,($result | ConvertTo-Json -Depth 8),[Text.UTF8Encoding]::new($false))
[IO.File]::WriteAllText($env:BLUENT_NVDA_SPEECH,("INITIAL:"+[Environment]::NewLine+$initialTranscript+[Environment]::NewLine+"UPDATED:"+[Environment]::NewLine+$updatedTranscript),[Text.UTF8Encoding]::new($false))
