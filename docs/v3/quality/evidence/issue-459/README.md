# Dialog #459 — real-browser evidence

## Current local runs — 2026-12-06

- Browser: **Chrome 158.0.8127.108** on macOS, with an isolated headless Chromium profile per run.
- Probe: `scripts/quality/probe_v3_dialog_issue459.mjs` (31 independent assertions per run).
- WebAssembly: **31/31 passed** against the live Debug WebAssembly demo at `/components/dialogs`.
- InteractiveServer: **31/31 passed** against the production-published SSR host at `/compatibility/dialogs-server`. This route hosts the exact shared `Dialogs` showcase and the `Containers` portal, not a mock Dialog.
- Runtime: Node `v26.14.0`; browser protocol `1.3`.
- Machine-readable reports: [Chrome/WASM](chrome-wasm-issue459-dialog-report.json), [Chrome/InteractiveServer](chrome-server-issue459-dialog-report.json).

Both runs verify legacy unnamed behavior, separate Overlay sibling, 390×480 safe viewport bounds, body-only scrolling, nested animation-end isolation, all four documented sizes, named-modal ARIA and Chromium AX tree, initial focus, Tab/Shift+Tab containment, Escape close, launcher focus restoration, modeless behavior, reduced motion, RTL portal inheritance and bounds, actual Light/Dark token application, Forced Colors system surface/border and 4.5:1 text contrast (21:1 observed), and zero uncaught browser errors.

## Size assertions

The probe waits for the entrance transform to settle before measuring geometry, then verifies each official size against the rendered surface. FullWidth is measured against the actual layout viewport client width, not the physical CDP viewport width; this accounts for classic Windows scrollbars while preserving both 16px safe insets:

| Size | Expected / observed width at 1280px viewport |
|---|---:|
| Small | 300px |
| Medium | 600px |
| Large | 900px |
| FullWidth | `documentElement.clientWidth - 32px`; 1248px when the available layout viewport is 1280px, or 1233px when Windows reserves a 15px classic scrollbar |

## Captures

Chrome/WASM:

- [390×480 long content](chrome-wasm-dialog-390x480-long-content.png) — safe viewport gutters, independently scrolling body, reachable header/actions.
- [Named modal](chrome-wasm-dialog-named-desktop.png) — accessible name/description and initial focus.
- [Reduced motion](chrome-wasm-dialog-reduced-motion.png) — `prefers-reduced-motion` emulation.
- [RTL](chrome-wasm-dialog-rtl.png) — portal inherits `dir=rtl`, actions stay inside the viewport.
- [Light theme](chrome-wasm-dialog-light.png) and [Dark theme](chrome-wasm-dialog-dark.png) — live theme token application.
- [Forced Colors](chrome-wasm-dialog-forced-colors.png) — system Canvas/CanvasText, visible edge and text contrast.

Chrome/InteractiveServer:

- [390×480 long content](chrome-server-dialog-390x480-long-content.png).
- [Named modal](chrome-server-dialog-named-desktop.png).
- [Reduced motion](chrome-server-dialog-reduced-motion.png).
- [RTL](chrome-server-dialog-rtl.png).
- [Light theme](chrome-server-dialog-light.png) and [Dark theme](chrome-server-dialog-dark.png).
- [Forced Colors](chrome-server-dialog-forced-colors.png).

## Native Windows High Contrast checkpoint — 2026-12-06

- Host: **Windows 11 Pro build 28000**, Edge **158.0.4370.61**, task-branch source `920955888852187f50d7bbf79ccd0098f02a190e`.
- Enabled the actual Windows **High Contrast Black** scheme through `SystemParametersInfo(SPI_SETHIGHCONTRAST)` and confirmed `matchMedia('(forced-colors: active)') === true` in Edge. This is native OS contrast mode, not CDP emulation.
- After the Dialog entrance animation settled, Edge reported surface `rgb(32, 32, 32)`, foreground `rgb(255, 255, 255)`, a visible 1px white border, no shadow, and a computed text contrast ratio of **16.29:1**. The modal overlay was visible at opacity 1.
- Edge's Accessibility Tree exposed the named modal as `role=dialog`, name **Review details**, its description, and `modal=true`. The root `.bui-dialog` element itself has no role attribute; the accessible dialog node is represented in the browser accessibility tree.
- Captures: [native High Contrast — default](native-windows-hc-dialog-default.png), [named modal](native-windows-hc-dialog-named.png), and [settled default modal](native-windows-hc-dialog-settled.png). Machine-readable measurements: [native Windows report](native-windows-hc-report.json).
- The first overlay sample was taken during its fade-in; the settled report/capture records the completed state. Escape on the legacy unnamed Dialog did not close it, consistent with the documented legacy contract. The subsequent native named-modal keyboard run verified all six expected checks using Edge keyboard events: initial focus, Tab movement, Tab wrap, Shift+Tab wrap, Escape dismissal, and launcher focus restoration. This is automated keyboard event injection on the real Windows/Edge host, not physical keyboard hardware. Narrator speech is partially verified as described in the checkpoint above; full speech/description auditing, NVDA/VoiceOver, and physical keyboard hardware acceptance remain open.
- Windows settings were restored and verified against the pre-test snapshot: High Contrast disabled, Flags 126, scheme values empty, and `Custom.theme` active. The temporary Edge profile was closed.

## Native Windows named-modal keyboard checkpoint — 2026-12-07

The native High Contrast Black session was reused to verify the named accessible modal on Windows 11 Pro build 28000 / Edge 158.0.4370.61, using the exact task head `803ab42d0e6d271d9151089c060a10a9e801310f`.

All six automated keyboard checks passed:

- Initial focus landed on `#dialog-initial-focus-field` inside the Dialog.
- Tab moved to the dialog close button without leaving the modal.
- Tab from the last focusable wrapped to the input at the beginning.
- Shift+Tab from the first focusable wrapped to the close button at the end.
- Escape dismissed the named modal.
- Focus returned to `#dialog-accessible-launcher` after dismissal.

Edge's Accessibility Tree simultaneously exposed `role=dialog`, the accessible name and description, and `modal=true`. The event sequence was delivered through Edge DevTools Protocol keyboard events while Windows High Contrast Black was enabled. It is a real Windows/Edge runtime test, but **not** physical-keyboard hardware acceptance. No spoken Narrator/NVDA/VoiceOver output was audited.

The machine-readable results are in [native keyboard report](native-windows-hc-keyboard-report.json). Five captures show initial focus, Tab movement, forward wrap, reverse wrap, and dismissal/focus return:

- [Initial focus](native-windows-hc-named-keyboard-initial-focus.png)
- [After Tab](native-windows-hc-named-keyboard-after-tab.png)
- [Tab wraps to first](native-windows-hc-named-keyboard-after-tab-wrap.png)
- [Shift+Tab wraps to last](native-windows-hc-named-keyboard-after-shift-tab-wrap.png)
- [Escape closes and restores focus](native-windows-hc-named-keyboard-after-escape.png)

Windows High Contrast was disabled again and the original settings were verified (Flags 126, scheme values empty, original `Custom.theme` active). The temporary Edge profile and demo host were stopped.
## Windows Narrator speech checkpoint — 2026-12-07

Windows Narrator was started temporarily while the named accessible modal was open in Edge 158 on Windows 11 Pro build 28000. The OS Speech Recap showed actual Narrator utterances:

- `Reference name, edit, Quarterly review,` — the initial-focus field label, role and current value.
- `Review details dialog, Close review details, button,` — the named dialog and its close button.

This verifies that Narrator announced the dialog name/role, close button name/role, and the initial field label/value. The dialog description was not observed in Speech Recap, and no continuous full-dialog reading sequence was audited. The result is therefore **partial Narrator speech evidence**, not a full screen-reader certification. It complements the six native Windows keyboard-event checks above. The keyboard events were injected through Edge DevTools Protocol; they were not generated by physical keyboard hardware.

The machine-readable transcript notes are included in [native keyboard and Narrator report](native-windows-hc-keyboard-report.json), and [Speech Recap capture](native-windows-narrator-speech-recap.png) preserves the actual utterances. Narrator was launched by this test and stopped after Speech Recap was captured; the process returned to its original off state.
## Persistent CI coverage

The `dialog-runtime` job in `.github/workflows/v3-compatibility-browsers.yml` runs the same 31-check probe in a four-cell Windows matrix: Chrome/Edge × InteractiveServer/WebAssembly. Each cell retains its own JSON and seven screenshots. The earlier exact-head run completed the former 25-check Dialog matrix 4/4; this expanded 31-check probe requires a fresh exact-head hosted run.

## Evidence boundaries and remaining acceptance

The Chrome probe includes CDP `forced-colors: active` emulation; in addition, the native Windows checkpoint above verifies the real High Contrast Black OS scheme. Neither browser automation nor the AX-tree snapshot substitutes for physical keyboard testing or spoken Narrator/NVDA/VoiceOver acceptance. They do not constitute a WCAG certification or an independent pixel-diff review. The owned Penpot page and three boards carry **AI REVIEWED · DESIGN ACCEPTED** under maintainer-delegated design review; this is not an independent human signature or pixel-diff certification.

An initial Windows InteractiveServer run on the intermediate head exposed the expected FullWidth geometry difference caused by the 15px classic scrollbar. The probe now calculates FullWidth from `document.documentElement.clientWidth`; this is the intended viewport-safe contract, not a platform-specific width exception.

The existing compatibility workflow also had an unrelated Label Info / Chrome / `fa-IR` disclosure assertion failure on an earlier exact head. It is not a Dialog regression and remains outside this component PR; the updated exact-head CI must be checked after push. After the Menu #461 base synchronization, obtain a fresh exact-head CI result before merge. Issue #459 is in Review and PR #604 is Ready for review; do not mark Done until the exact synchronized head passes the required checks and merges into `bluent-v3`.

## Reproduction

The probe accepts these optional environment variables:

- `CHROME_PATH`: exact Chrome or Edge executable.
- `BLUENT_DIALOG_ROUTE`: direct route for an InteractiveServer fixture; leave empty for the normal WebAssembly demo route.
- `BLUENT_DIALOG_RENDER_MODE`: label stored in the report.
- `BLUENT_DIALOG_BROWSER`: browser name stored in the report.
- `BLUENT_DIALOG_EVIDENCE_KEY`: unique filename prefix (`chrome-wasm`, `edge-server`, etc.).
- `BLUENT_DIALOG_SOURCE_SHA`: source commit recorded in the report.

The InteractiveServer fixture is `src/Bluent.UI.Demo.SSR/Components/Pages/DialogsInteractiveServerProbe.razor`. Run that host from its published output directory so its static web assets load from the production manifest; a DLL started from the non-publish build directory is not equivalent evidence.
