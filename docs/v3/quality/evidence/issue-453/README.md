# ActionCard #453 — browser and image evidence

Date: 2026-12-05
Issue: [#453 — ActionCard](https://github.com/vrassouli/Bluent/issues/453)
Branch: `v3/issue-453-actioncard` → `bluent-v3`

## Runtime matrix

All four local runs completed successfully against the shared ActionCards showcase:

| Browser | Mode | Assertions | Runtime / console / network errors | Owned browser cleanup |
|---|---|---:|---:|---:|
| Chrome 158.0.8127.108 | WebAssembly | 16/16 | 0 | remaining=0 |
| Chrome 158.0.8127.108 | Production-published InteractiveServer | 16/16 | 0 | remaining=0 |
| Edge 158.0.4370.45 | WebAssembly | 16/16 | 0 | remaining=0 |
| Edge 158.0.4370.45 | Production-published InteractiveServer | 16/16 | 0 | remaining=0 |
| **Total** | **4 sessions** | **64/64** | **0** | **0 left behind** |

The WebAssembly host was built locally in Debug for its interactive demo route. The InteractiveServer host was published in Release and run with `ASPNETCORE_ENVIRONMENT=Production`. Both use the same `ActionCards.razor` shared showcase; the server probe route is only a hosting wrapper.

Environment: .NET SDK 11.0.100; Node.js v24.19.0; Windows Dev01 QA host.

## Assertions per run

1. Tooltip-bearing card root exposes a named, keyboard-focusable group.
2. Controlled disclosure is a native button with explicit `aria-expanded=false`, matching `aria-controls`, hidden panel and independent HeaderAction select.
3. Action plus expandable content uses sibling native action and disclosure buttons.
4. Navigation plus expandable content uses a native anchor and sibling disclosure button.
5. Disabled action and link expose native unavailable semantics; the link has no `href` and is not in sequential focus.
6. ActionCardGroup is labelled and keeps three independent cards.
7. Real mouse click invokes the primary OnClick callback and updates the live status.
8. Enter expands the panel and updates ARIA state/content.
9. Space collapses the panel without invoking the primary action.
10. HeaderAction select remains independently interactive.
11. Chromium `Accessibility.getFullAXTree` exposes the named group and disclosure button.
12. `prefers-reduced-motion: reduce` is honored by ActionCard controls.
13. Browser-emulated forced-colors removes card elevation and renders a system boundary.
14. 320px LTR viewport has no horizontal overflow.
15. RTL 320px viewport has no horizontal overflow.
16. No unexpected browser runtime exception, console error, failed network request or application HTTP response >=400.

## Retained image artifacts

Each session retains five full-page screenshots: desktop, expanded/collapsed, forced-colors, 320px LTR and 320px RTL. Total: 20 PNGs and four JSON reports. `scripts/quality/inspect_v3_actioncard_evidence.mjs` uses the repository PNG parser to verify PNG signature/chunks/CRC/decompression, image dimensions, nonblank pixel variation, and distinct SHA-256 digests. The 1440px CSS viewport captures are 1425–1440px wide depending on the browser scrollbar; mobile captures are 320px wide. All images cover at least the requested viewport height.

This inspector proves artifact integrity only. It does **not** compare to a reviewed baseline or certify optical parity with Penpot. Browser-emulated forced-colors is not a native Windows Contrast Theme test. A separate native Windows Contrast Themes run now passes 8/8 checks; see the native evidence section above. Chromium's accessibility tree is not a named screen-reader test; spoken Narrator, NVDA and VoiceOver remain untested. The four Penpot boards are now labelled **AI REVIEWED · DESIGN ACCEPTED** under the maintainer-delegated task-level review for #453. This is not an independent human designer signature or pixel-diff certification.

## Browser screenshot capture host condition

The refreshed 20-image Chrome/Edge × WebAssembly/production InteractiveServer matrix was captured on **Windows 11 Pro build 28000 with native High Contrast Black enabled**. Browser emulation was still used for the explicit forced-colors/reduced-motion assertions, but the host OS contrast setting also influenced screenshot colors. These PNGs are valid environment-specific diagnostic captures and passed the artifact-integrity inspector; they are **not** pixel-comparable to the earlier pre-High-Contrast light-theme screenshots, and no cross-host pixel-parity claim is made. The native OS route test is reported separately below.
## Native Windows Contrast Themes

A separate run used the actual Windows Contrast Themes setting already active on the Dev01 host, not Chromium's `Emulation.setEmulatedMedia` or a forced-colors test toggle. Environment: Windows 11 Pro build 28000, Chrome headed, production-published InteractiveServer route `/compatibility/action-cards-server`.

**8/8 native checks passed, 0 browser/runtime/network errors.** The run verified native `forced-colors: active`; `Canvas` / `CanvasText` card surface and contrast border with elevation removed; `ButtonFace` / `ButtonText` disclosure palette; visible primary-action and disclosure focus indicators in the OS `Highlight` color; the named group and disclosure button in Chromium's accessibility tree; and 320px LTR plus RTL layouts without horizontal overflow. The evidence capture and exact machine-readable assertions are `windows-native-high-contrast.png` and `windows-native-high-contrast.json`. The original Windows theme/settings were not changed.

This is native OS contrast/browser evidence for this host and route. It does **not** claim spoken Narrator/NVDA/VoiceOver acceptance, a numeric WCAG contrast audit, VoiceOver coverage, or an overall WCAG conformance result. Chromium's accessibility tree is not screen-reader speech testing.
## Reproduction

Run from the repository root on the Windows Dev01 host:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_actioncard.ps1 -Mode WebAssembly -Browser Chrome
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_actioncard.ps1 -Mode Server -Browser Chrome
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_actioncard.ps1 -Mode WebAssembly -Browser Edge
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_actioncard.ps1 -Mode Server -Browser Edge
node scripts/quality/inspect_v3_actioncard_evidence.mjs
```

Each runner creates a unique temporary profile, waits for DevToolsActivePort, and cleans up only its own browser descendants and temporary published output. JSON and screenshot artifacts remain in this folder.
