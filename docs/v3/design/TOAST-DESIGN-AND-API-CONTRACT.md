# Toast v3 — Fluent design and API contract (#470)

> **Task branch:** `v3/issue-470-toast` → `bluent-v3`
> **Issue:** [#470](https://github.com/vrassouli/Bluent/issues/470)
> **Design status:** AI REVIEWED · DESIGN ACCEPTED for implementation under delegated task-level review; independent human sign-off and pixel-parity certification are not claimed.
> **Release status:** unreleased; no stable NuGet API is implied.

## 1. Design provenance

Penpot was not available as the correctly connected Bluent v3 working document for this session. The repository workflow explicitly allows Figma as a fallback. The editable work lives in the owned Bluent v3 Design System Figma file, not the third-party Microsoft Fluent Community kit:

- File: [Bluent v3 Design System](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=0-1), file key `JfxkDgSbNr8W0ppUZPQPHc`.
- Page: `00 · Foundation research (#417)` (node `0:1`).
- [01 · Toast anatomy, API & design decisions · #470](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=336-57), node `336:57`.
- [02 · Toast themes, intent & responsive behavior · #470](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=336-120), node `336:120`.
- [03 · Toast accessibility, lifecycle & acceptance · #470](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=336-219), node `336:219`.

The boards are editable and were visually inspected in the design tool. Their content was corrected against the implemented source, visually rechecked, and their review labels now read **AI REVIEWED · DESIGN ACCEPTED** under delegated task-level review. This accepts the design direction for implementation; it is not an independent human designer signature or automated pixel-diff approval. It also does not certify native OS contrast or assistive-technology behavior.

## 2. Component intent

Toast provides short, non-blocking feedback for a completed action or workflow event. It is not a substitute for persistent page content, a MessageBar, a Dialog or a decision surface. It does not force focus or create a modal interaction.

The design follows Fluent 2's neutral surface, semantic intent icon, fixed edge placement, bounded stack and brief notification model. The implementation uses Bluent semantic theme variables rather than hard-coded intent-tinted card backgrounds.

## 3. Fluent 2 crosswalk

| Topic | Fluent 2 usage direction | Bluent v3 task-branch contract | Disposition |
| --- | --- | --- | --- |
| Surface | Neutral card over application content; intent is communicated with icon/meaning | Neutral theme background/foreground, transparent stroke, medium radius and shadow | Adopted |
| Intent | Success/info/warning/error variants with appropriate icon and announcement behavior | Existing `ToastIntend`: None, Success, Info, Warning, Error; root status/alert semantics follow intent | Adopted with the source enum retained |
| Placement | Fixed placement in the viewport | Six existing `ToastPlacement` values; logical start/end and centered options | Preserved / aligned |
| Stack | Bound the number of visible notifications | Four per placement; newest replaces the oldest in that same stack | Adopted cap; eviction result behavior is Bluent-specific |
| Spacing | Consistent gap between stacked cards | `16px` CSS flex gap | Adopted |
| Width | Compact, responsive content | Maximum `380px`, narrower than viewport minus stack padding | Bluent responsive constraint |
| Duration | Around seven seconds is recommended for passive feedback | Existing 2500ms direct/configuration and 3500ms string-configurator defaults are retained | Documented deviation; unified 7s default requires separate approval |
| Dismiss | Optional user dismissal | Existing `SetDismissTitle` and cascading `Toast.Close` behavior | Preserved |
| Focus | Do not steal focus for passive notifications; keyboard access to actions | No automatic focus; native focusable dismiss action; timeout pauses on focus/pointer | Adopted and extended |
| Motion | Respect user motion preferences | Existing entry/exit animation retained; reduced-motion shortens it to 1ms | Adopted with event-safe CSS |
| Theme/contrast | Use theme surfaces and maintain system contrast | Semantic theme variables; `Canvas` / `CanvasText` border and background in forced colors | Native Windows High Contrast Black visually verified; Edge forced-colors emulation verified; spoken AT pending |

Upstream reference: [Fluent 2 Toast usage](https://fluent2.microsoft.design/components/web/react/core/toast/usage). Fluent's guidance informs the design; Bluent is not a pixel-identical clone of Fluent React or Web Components.

## 4. Accepted-for-implementation decisions in this task branch

These are the implementation decisions represented by the current source, not a maintainer design approval:

1. Keep the existing service-first integration (`IToastService`) and existing three service overloads.
2. Preserve the existing public `Toast` component parameter surface. Keep the standard string-configurator intent internal in `ToastConfiguration` / `ToastContext`, and map it inside `ToastContainer` through the already-inherited `Toast.AdditionalAttributes`. Do not add a public `Toast.Intend` parameter or `ToastConfiguration.Intend` property. A standalone Toast defaults to `status` / `polite` / `atomic=true`; existing callers may override root attributes through `AdditionalAttributes`. Container-delivered None/Info content lives inside one of 24 pre-mounted polite slots (four per placement) and the toast root is presentational. Success/Warning/Error render as alert siblings outside the polite slot, so an urgent message is not also observed by a polite ancestor. Slot assignments remain stable until that Toast closes or is evicted.
3. Retain the current public default durations; document the 2500/3500ms mismatch rather than silently changing consumer timing.
4. Pre-render four stable polite `status` slots per placement (24 total), each `aria-live=polite` / `aria-atomic=true`; put None/Info content inside its assigned slot. Render Success/Warning/Error as `role=alert` / `aria-live=assertive` / `aria-atomic=true` siblings of the empty slot status node. Do not automatically focus a Toast, and ensure each message is announced exactly once.
5. Pause the timeout for pointer hover and focus-within; when both have left, restart the full configured duration (do not preserve elapsed time). A close transition is completed exactly once even when fade and slide animations both finish.
6. Limit each placement independently to four visible items. A fifth replaces the oldest in that placement and completes the displaced service task with `null`.
7. Complete outstanding service tasks with `null` when the shared container is disposed; complete immediately with `null` when no container is subscribed.
8. Keep six placements, neutral tokens, 16px stack gap, logical RTL insets, responsive max width, reduced-motion and forced-colors styles.


Native spoken assistive-technology evidence was added after the initial design checkpoint. On 2026-12-12, production-published InteractiveServer in Edge on Dev01 / Windows 11 Pro with NVDA 2026.3.2 passed **15/15** assertions. Info, Error and Warning each generated exactly one `speech.speak` event sequence; Info used its pre-mounted polite slot, while Error/Warning remained assertive siblings. All three native dismiss buttons closed with Enter. The test used NVDA debug speech events; the Speech Viewer window was available but its document text was not exposed through UI Automation TextPattern. This is not an audio recording, a physical keyboard test, Narrator/VoiceOver acceptance, WCAG conformance or screen-reader certification. Evidence is retained in `docs/v3/quality/evidence/issue-470/native-nvda/`.
## 5. Public API boundaries and non-goals

Preserved service API:

- `ShowAsync(RenderFragment, ToastConfiguration?)`
- `ShowAsync(string, Action<ToastConfigurator>?)`
- `ShowAsync<TContent>(ToastConfiguration?, IEnumerable<KeyValuePair<string, object?>>?)`

Preserved fluent methods: `SetDuration`, `SetPlace`, `SetMessage`, `SetDismissTitle`, `SetIntend`.

The task does not add a CTA/action slot, a Progress intent, a public size/density/shape parameter, a new service dismissal event, a toast-specific theme parameter, a JS module, an overlay/focus trap or a new package dependency. The standard title/message/dismiss composition and custom-render-fragment/component paths remain distinct.

## 6. Source and asset ownership

- Public/service contract: `src/Bluent.UI/Services/Abstractions/IToastService.cs`, `src/Bluent.UI/Components/ToastComponent/Toast*.cs`.
- Root semantics, event lifecycle and host: `src/Bluent.UI/Components/ToastComponent/Toast.razor(.cs)` and `ToastContainer.razor(.cs)`.
- Standard content/icons: `ToastDefaultContent.razor`.
- Styles: `src/Bluent.UI/Styles/Components/_toast.scss`, generated `components.css`, and packaged `wwwroot/bluent.ui.components.min.css`.
- Tests: `tests/RegexSampleGeneratorTest/ToastRenderSemanticsTests.cs`.
- Demo: `/components/toasts`.
- Source-backed inventory: [TOAST-API-ASSET-INVENTORY.md](TOAST-API-ASSET-INVENTORY.md).

## 7. Review and acceptance gates

The current task checkpoint has real Chrome/WebAssembly Debug evidence on MacBook3: desktop `1200×757` and mobile `390×844`; all six placements in LTR and RTL; Light/Dark visual checks; five intent/live-region mappings; native dismiss; five-item burst eviction to four; mobile gutters/no horizontal overflow; and a keyboard-focus timeout pause lasting beyond 30 seconds. Focused renderer tests are 15/15 and the full Release suite on the rebased base is 582/582.

Production-published InteractiveServer was verified on Dev01 / Windows 11 Pro / Chrome: the circuit hydrated; Error rendered as `role=alert`; dismiss removed it; Info rendered as `role=status`; and a five-item burst retained exactly four in one placement. Native Windows High Contrast Black was enabled/read back from the OS and visually captured with the Error Toast visible; the original disabled High Contrast White state was restored exactly. Evidence: `docs/v3/quality/evidence/issue-470/production-interactive-server-report.json` and `docs/v3/quality/evidence/issue-470/native-windows-high-contrast/toast-native-high-contrast-black.png`.

Native Chromium site zoom was also verified on the exact `6a42436f88f60f1f062ded1ad161af299d2823c1` Release-published InteractiveServer host in Chrome 159.0.8154.58. Persisted per-host zoom preferences (not CSS scaling/CDP emulation) yielded 200% and 400%; both passed 10/10, with zero document overflow (632px/624px and 316px/312px viewport/document widths). Native pointer label activation, Tab/focus-visible traversal and exactly-once Enter callback were verified at both levels. Screenshots and JSON: `docs/v3/quality/evidence/issue-470/native-site-zoom/chrome-interactive-server/`; each owned Chrome profile was cleaned with zero matching processes remaining. The temporary SSR probe route was removed. An Edge 158 CDP emulation probe against the production-served Toast stylesheet confirmed `matchMedia('(forced-colors: active)').matches === true`, no decorative shadow, system `Canvas`/`CanvasText` colors and a visible system-color border; the screenshot and computed-style report are under `docs/v3/quality/evidence/issue-470/forced-colors-emulation/`. The probe injects source-matched Toast markup into the real `/components/toasts` host and verifies the shipped CSS; it is browser emulation, not a second native OS test. Spoken NVDA/Narrator/VoiceOver acceptance remains unverified. The shared Dialog/Chrome probe was fixed and passed 31/31 on Chrome/WebAssembly (MacBook3) and 31/31 on Production InteractiveServer (Dev01). It was re-run on the rebased task head `753dbab6` with Chrome 159 / Production InteractiveServer: 31/31, zero runtime errors; the report and seven screenshots use the `chrome-server-rebased` prefix under `docs/v3/quality/evidence/issue-459/`. Renderer tests and successful builds are not spoken AT or pixel-diff certification. No WCAG conformance, screen-reader certification, independent human designer signature or pixel-diff certification is claimed.
