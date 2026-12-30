# Issue #752 Verification Evidence — ActionCard RTL `.nav-icon` Mirroring

- **Issue**: `vrassouli/Bluent#752` — `ActionCard: .nav-icon is not mirrored in RTL mode`
- **Branch**: `v3/issue-752-actioncard-rtl-icon` (target: `bluent-v3`)
- **Date**: 2026-12-25

## Summary of Changes
- Updated `src/Bluent.UI/Styles/Components/_action-card.scss` to mirror `.bui-action-card > .header > .header-primary > .nav-icon` with `transform: scaleX(-1);` under `.rtl, [dir="rtl"]`.
- Recompiled `src/Bluent.UI/Styles/Components/components.css` (without `--update`) and regenerated `src/Bluent.UI/wwwroot/bluent.ui.components.min.css`.

## Build & Test Results
- `dotnet build Bluent.sln -c Release -warnaserror`: **PASS** (0 warnings, 0 errors).
- `dotnet test Bluent.sln -c Release --no-build`: **PASS** (1108/1108 tests passed).

## Real-Browser Verification
Verified on `/components/action-cards` across both render modes and both Chromium browsers:
- **WebAssembly** (`browser-probe-wasm.json`):
  - Chrome `159.0.8154.113`: **PASS** (`navIconCount: 7`, LTR `transform: none`, `[dir="rtl"]` `matrix(-1, 0, 0, 1, 0, 0)`, `.rtl` `matrix(-1, 0, 0, 1, 0, 0)`, 0 exceptions).
  - Edge `159.0.4402.78`: **PASS** (`navIconCount: 7`, LTR `transform: none`, `[dir="rtl"]` `matrix(-1, 0, 0, 1, 0, 0)`, `.rtl` `matrix(-1, 0, 0, 1, 0, 0)`, 0 exceptions).
- **Published InteractiveServer** (`browser-probe-interactive-server.json`):
  - Chrome `159.0.8154.113`: **PASS** (`navIconCount: 7`, LTR `transform: none`, `[dir="rtl"]` `matrix(-1, 0, 0, 1, 0, 0)`, `.rtl` `matrix(-1, 0, 0, 1, 0, 0)`, 0 exceptions).
  - Edge `159.0.4402.78`: **PASS** (`navIconCount: 7`, LTR `transform: none`, `[dir="rtl"]` `matrix(-1, 0, 0, 1, 0, 0)`, `.rtl` `matrix(-1, 0, 0, 1, 0, 0)`, 0 exceptions).

## Visual Artifacts
- `action-card-ltr-chrome.png` — ActionCard `.nav-icon` in LTR mode.
- `action-card-rtl-chrome.png` — ActionCard `.nav-icon` mirrored in RTL mode (`[dir="rtl"]`).
