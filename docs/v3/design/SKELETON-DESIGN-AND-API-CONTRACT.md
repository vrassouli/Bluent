# Skeleton — v3 design and API contract

Issue: [#450](https://github.com/vrassouli/Bluent/issues/450)
Task branch: `v3/issue-450-skeleton` → `bluent-v3`
Status: Design/API approved by the maintainer on 2026-12-03 and implemented on v3/issue-450-skeleton. All three editable Penpot boards were exported and visually checked; the API contract is source-backed.

## Source audit

The base commit 29174052 supplied the original Skeleton contract; the approved task branch v3/issue-450-skeleton now implements the additive API described below.

- `Skeleton` in `src/Bluent.UI/Components/SkeletonComponent/`.
- Direct parameters on the task branch: Shape : SkeletonShape (default Rectangle) and Animation : SkeletonAnimation (default Wave).
- `SkeletonShape` currently contains `Rectangle` and `Circle` only.
- The component renders one empty decorative div with bui-skeleton, computed id, style/class and safe unmatched attributes; it always sets aria-hidden=true and reserved semantic/focus attributes are filtered.
- `Skeleton` inherits `BluentUiComponentBase`; inherited `Id`, `Class`, `Style`, tooltip lifecycle and unmatched HTML attributes remain part of the effective consumer surface.
- There is no `ChildContent`, width/height parameter, event, JS interop, focus behavior, loading lifecycle, `aria-busy`, status role or live region.
- The task stylesheet src/Bluent.UI/Styles/Components/_skeleton.scss retains the neutral stencil roles; it now implements 3-second Wave, 1.6-second Pulse, static None, reduced-motion and forced-colors fallbacks.

The source-derived note from #411 is addressed as an explicit semantic boundary below; Skeleton does not own the host region's loading lifecycle.

## Approved product decision

Skeleton is a decorative visual placeholder that approximates the structure of content expected to appear. It is not a progress indicator, status message, content container, or task controller.

- Use it for content expected to take more than a brief moment to load; keep fixed layout chrome visible.
- Compose simple rectangles and circles to suggest the broad structure of the incoming content. Avoid detailed wireframes.
- Keep multiple placeholders in one loading region visually synchronized.
- The host owns the data request, loading state, `aria-busy` state and any completion announcement.
- Do not add automatic delays, transitions to real content, cancellation, task ownership or completion callbacks.

## Approved public API

Retain the existing `Shape` API and defaults. Add only the Fluent-aligned animation selector:

| Parameter | Type | Default | Contract |
|---|---|---|---|
| `Shape` | `SkeletonShape` | `Rectangle` | `Rectangle` or `Circle`; existing API preserved |
| `Animation` | `SkeletonAnimation` | `Wave` | `Wave`, `Pulse` or `None`; `None` is a deliberate Bluent static-mode option |

`SkeletonAnimation` is implemented as the additive v3 enum `Wave`, `Pulse`, `None`. `Width` and `Height` remain CSS-owned through `Style`, `Class` or parent layout; no dedicated sizing parameters are proposed. The component remains childless and does not add `Pattern`, SVG content, `Appearance`, `Size`, `As`, `IsLoaded`, status labels or callbacks.

Inherited surface remains `Id`, `Class`, `Style`, `AdditionalAttributes` and shared tooltip support from `BluentUiComponentBase`. No new base-class contract or global token family is proposed.

## Fluent 2 crosswalk

| Fluent surface | Documented options | Bluent mapping / approved decision |
|---|---|---|
| React animation | wave (default), pulse | Proposed Animation = Wave or Pulse; None is a deliberate Bluent static-mode extension, not a Fluent React value. |
| React shape | circle, square, rectangle | Retain existing Shape = Rectangle or Circle. A square is a rectangle with equal inline and block dimensions; no additional enum value is needed. |
| React size / width | Numeric item height and width | Keep dimensions CSS-owned through Style, Class or parent layout; do not add Width, Height or Size parameters. |
| React appearance | opaque, translucent | No per-instance appearance parameter is proposed yet; retain theme-aware neutral stencil token roles. |
| React as / children | Polymorphic div/span root and nested content | Keep the current fixed decorative root and childless primitive; compose layouts from multiple Skeleton instances. |
| Web Components shimmer | Boolean shimmer switch | Use the strongly typed Blazor Animation property; None provides static rendering. |
| Web Components pattern / custom SVG | URL pattern and SVG content | Deliberately exclude this surface to avoid an open-ended pattern/content slot in the primitive. |
| Accessibility guidance | Loading container owns aria-busy; visual Skeleton alone is insufficient | The host owns loading state and any announcement; each Skeleton stays decorative and does not announce progress. |

Bluent preserves its source-backed, Blazor-native Shape API and inherited base surface, while proposing only one new strongly typed animation selector. The approved Bluent API exposes a compact Blazor-native surface; the Web Components API uses a custom-element and SVG-pattern model. Those APIs are not adopted wholesale.

References:
- https://fluent2.microsoft.design/components/web/react/core/skeleton/usage/
- https://learn.microsoft.com/en-us/fluent-ui/web-components/components/skeleton
- https://fluentuipr.z22.web.core.windows.net/pull/36784/docs/react/components/skeleton
## DOM and accessibility contract

- Each Skeleton is decorative: no `role="status"`, `role="progressbar"`, `aria-live`, tab stop, focus behavior or keyboard interaction.
- Mark the placeholder root `aria-hidden="true"` so the visual silhouette is not mistaken for content. It must not contain accessible text.
- The host applies `aria-busy="true"` to the affected content region while its content is pending and clears it when the real content is ready.
- If completion needs to be announced, the host supplies one concise, appropriately polite status announcement for the region. Do not create one live region per Skeleton.
- A focusable control being replaced must retain a stable focus strategy and meaningful accessible name at the host level.

## Appearance, motion and layout contract

- `Wave` is the default; `Pulse` is a subtle alternative; `None` is static.
- `prefers-reduced-motion: reduce` disables both animations regardless of the selected value.
- The task stylesheet src/Bluent.UI/Styles/Components/_skeleton.scss retains the neutral stencil roles; it now implements 3-second Wave, 1.6-second Pulse, static None, reduced-motion and forced-colors fallbacks.
- `Rectangle` fills the available inline width and uses the existing 1rem default block size. `Circle` uses a circular radius and defaults to a 1rem square; consumers can size it through CSS.
- Use logical layout in composed examples; the Skeleton itself does not mirror asymmetric content because it has no internal content direction.
- At narrow widths, placeholders follow the containing block and must not introduce intrinsic minimum width or horizontal overflow.
- Under forced colors, use system colors and a visible boundary rather than relying on the low-contrast shimmer gradient.

## Explicitly out of scope

`ChildContent`, SVG/pattern masks, `Width`, `Height`, `Size`, `Appearance`, `As`, automatic loading state, `IsLoaded`, fade transitions, task lifecycle, status/live-region behavior, JavaScript, focusability and completion callbacks.

## Implementation parity and evidence

Maintainer design/API acceptance: 2026-12-03, recorded on Issue #450 and reflected in the three DESIGN APPROVED Penpot boards.

The approved API is implemented on v3/issue-450-skeleton:
- Shape remains Rectangle | Circle; Animation is Wave | Pulse | None, default Wave.
- Root is an empty aria-hidden=true div; AdditionalAttributes cannot override aria-hidden or add role, aria-live, aria-busy or tabindex.
- Width/Height remain CSS-owned; there is no ChildContent, Pattern/SVG, Appearance, As, IsLoaded, loading lifecycle, focus, status or callback API.
- Styles use neutral stencil roles, synchronized Wave/Pulse, static None, prefers-reduced-motion and forced-colors fallbacks.

Local verification:
- focused HtmlRenderer tests: 5/5;
- Bluent.UI, Demo.Pages and Demo.SSR Release builds: 0 warnings / 0 errors each;
- Chrome/Edge × WebAssembly/production-published InteractiveServer: 16/16 per cell, 64/64 total;
- real browser assertions cover all six Shape × Animation combinations, decorative DOM/ARIA, host-owned aria-busy, consumer sizing, reduced-motion Wave/Pulse, browser-emulated forced-colors, 320px and RTL reflow, runtime/console/network failures;
- four JSON reports and twenty-four PNGs are retained under docs/v3/quality/evidence/issue-450/; cleanup is zero for each browser cell.

The local matrix does not claim native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver acceptance or WCAG certification. Separately, the full solution Release build/tests passed (0 warnings/errors; 414/414) and exact-head hosted GitHub Actions for PR #588 head `b38bb6ee1408f895522e8892427c638402f1aa8b` passed 13/13 workflows. All 13 exact-head workflows passed, including the 32/32-job Real Compatibility Browsers matrix. A shared NumericField forced-colors probe correction was confined to test instrumentation; NumericField product source/API/CSS was not changed. The corrected local NumericField matrix passed 40/40 in each Chrome/Edge × WebAssembly/Server cell.
## Penpot approved design reference

File: https://penpot.matemcp.com/?screen=workspace&team-id=b64f6665-c9ab-80b5-8008-c3c17dfc1705&file-id=b64f6665-c9ab-80b5-8008-c4ac99d9d000&page-id=5262518f-8df5-8023-8009-0a5dbc2eca16
Page: 72 · Skeleton anatomy, variants & accessibility · #450

Editable boards:
- Anatomy and API contract: 5262518f-8df5-8023-8009-0a5dbcc449b3
- Composition patterns: 52a95bae-f4e7-80c5-8009-0a65fc9d8415
- Theme, density and interaction boundaries: eb3c7847-6053-80d8-8009-0a8ca836e4fe

All three boards have successful PNG exports, visual checks and maintainer approval dated 2026-12-03. Board 1 covers the source API inventory, shape samples, Wave/Pulse/None modes, host-owned accessibility semantics, theme tokens, reduced motion and RTL/layout rules. Board 2 covers profile, article, data-list, responsive and composition patterns. Board 3 covers Light, Dark and Forced Colors themes, Comfortable/Compact parent-layout density, and the focus/keyboard boundary: the host retains focus while Skeleton remains aria-hidden and non-tabbable. A structural audit confirms that all board children stay within bounds, names are unique, text is non-empty and text line-height values are valid. All three boards are editable native Penpot shapes.
## Implementation, delegated review and hosted acceptance update — 2026-12-04

Maintainer approval is recorded on Issue #450: https://github.com/vrassouli/Bluent/issues/450

The approved API is now implemented. Skeleton retains Shape (Rectangle/Circle) and adds Animation (Wave/Pulse/None, default Wave). The DOM root is an empty aria-hidden div; the component filters reserved aria-hidden, aria-live, aria-busy, role and tabindex keys from AdditionalAttributes so consumers cannot turn the primitive into a status or focus target. CSS retains the neutral stencil tokens and now implements Wave, Pulse, static None, reduced-motion and forced-colors fallbacks.

Focused HtmlRenderer tests: 5/5. Chrome/Edge × WebAssembly/production-published InteractiveServer: 16/16 assertions per cell, 64/64 total. Evidence files are under docs/v3/quality/evidence/issue-450/. Browser-emulated forced-colors and reduced-motion are included; native OS Contrast Themes and spoken assistive-technology acceptance remain untested. Full solution Release build: 0 warnings / 0 errors; full solution tests: 414/414. Exact-head hosted GitHub Actions for PR #588 passed 13/13 on `b38bb6ee1408f895522e8892427c638402f1aa8b`.