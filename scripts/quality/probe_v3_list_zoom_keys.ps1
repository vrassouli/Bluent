param([ValidateSet('Increase','Reset')][string]$Action, [string]$ProfilePrefix, [int]$Steps = 5)
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class BuiListZoomNativeKeys {
 [DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr extra);
 [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr handle, out uint processId);
 public static uint ForegroundProcessId() { uint id; GetWindowThreadProcessId(GetForegroundWindow(), out id); return id; }
 public static void Down(byte key) { keybd_event(key,0,0,UIntPtr.Zero); }
 public static void Up(byte key) { keybd_event(key,0,2,UIntPtr.Zero); }
}
"@
$edge = Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($ProfilePrefix) -and $_.CommandLine -notmatch '--type=' } | Select-Object -First 1
if (-not $edge) { throw "Isolated Edge process not found for profile prefix $ProfilePrefix" }
$edgePid = [int]$edge.ProcessId
$shell = New-Object -ComObject WScript.Shell
if (-not $shell.AppActivate($edgePid)) { throw "Could not foreground isolated Edge process $edgePid" }
Start-Sleep -Milliseconds 700
$foreground = [BuiListZoomNativeKeys]::ForegroundProcessId()
if ($foreground -ne [uint32]$edgePid) { throw "Edge is not foreground; expected $edgePid, got $foreground" }
if ($Action -eq 'Increase') {
  for ($i=0; $i -lt $Steps; $i++) {
    [BuiListZoomNativeKeys]::Down(0x11); [BuiListZoomNativeKeys]::Down(0x10); [BuiListZoomNativeKeys]::Down(0xBB); Start-Sleep -Milliseconds 90; [BuiListZoomNativeKeys]::Up(0xBB); [BuiListZoomNativeKeys]::Up(0x10); [BuiListZoomNativeKeys]::Up(0x11); Start-Sleep -Milliseconds 550
  }
} else {
  [BuiListZoomNativeKeys]::Down(0x11); [BuiListZoomNativeKeys]::Down(0x30); Start-Sleep -Milliseconds 100; [BuiListZoomNativeKeys]::Up(0x30); [BuiListZoomNativeKeys]::Up(0x11); Start-Sleep -Milliseconds 900
}
[pscustomobject]@{success=$true;action=$Action;steps=$Steps;edgePid=$edgePid;foregroundPid=$foreground;profilePrefix=$ProfilePrefix} | ConvertTo-Json -Compress
