## Native Windows 11 High Contrast evidence — 2026-12-10

- Code-bearing task head: `705c093f5f7681f97840cbe4f99e2725d002d2e2` (no component-source changes after that commit).
- Host: Windows 11 Pro, build 28000.
- Browser: Microsoft Edge 158.0.4370.61, visible foreground page (`document.hasFocus=true`, `visibilityState=visible`).
- Native theme: **High Contrast Black**, enabled through the Windows accessibility API. The browser's `forced-colors` media feature was **not** emulated through DevTools.
- Result: **33/33 assertions passed; 0 failed**.
- Verified native forced-colors activation and focus ring: `:focus-visible=true`, 2px solid outline, system high-contrast color `rgb(142, 227, 240)`.
- Also exercised panel/ARIA relationships, Arrow/Home/End/Enter/Space/Tab/Shift+Tab, vertical navigation, disabled-tab skipping, RTL ordering, shared Popover/MenuList overflow selection and focus restoration, and 320px reflow without horizontal document scrolling.
- Windows accessibility state was restored after the run. Post-test readback: `flags=126`, `enabled=false`, remembered scheme `High Contrast Black` (the theme is off).

Artifacts: `windows-edge-native-hc-report.json` and the five `windows-edge-native-hc-*.png` screenshots. The separate spoken Narrator/NVDA/VoiceOver acceptance and product-owner design approval are not asserted by this native contrast run.
