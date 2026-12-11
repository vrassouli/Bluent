# Toast #470 — forced-colors browser-emulation evidence

Date: 2026-12-12
Browser: Microsoft Edge 158.0.4370.61 on Windows 11 Pro
Host: `http://127.0.0.1:5189/components/toasts` (local production-published SSR host)

A dedicated Edge profile was launched with remote debugging enabled. The page loaded Bluent's real shipped stylesheet from `/_content/Bluent.UI/bluent.ui.components.min.css`. A DOM fixture matching the Toast root/content classes and its status/alert semantics was injected into the rendered page, then CDP `Emulation.setEmulatedMedia` activated `forced-colors: active`.

Observed assertions (all passed):

- `matchMedia('(forced-colors: active)').matches` returned `true`.
- Root decorative `box-shadow` computed to `none`.
- Toast content text computed to white (`CanvasText` under the active Windows high-contrast palette).
- Toast content background computed to black (`Canvas`).
- Toast content border computed to solid white (`CanvasText`).
- The fixture retained `role="alert"` and the dismiss control's accessible name.

Files:

- `toast-forced-colors-emulated.json` — browser/version, computed styles and exact scope.
- `toast-forced-colors-emulated.png` — screenshot of the emulated state.

Scope limitation: this verifies the shipped Toast CSS under Chromium's browser-emulated forced-colors media feature. The markup fixture is source-matched static DOM inserted into the real host, not a Toast created through `IToastService`; it does not re-run the live Blazor component lifecycle. It is not the native Windows High Contrast test (that has separate OS-read-back/screenshot evidence) and is not spoken NVDA/Narrator/VoiceOver acceptance. No WCAG conformance or screen-reader certification is claimed.
