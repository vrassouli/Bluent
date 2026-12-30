# MediaQuery — design and API contract (#484)

**Status:** implementation proposal; AI REVIEWED · DESIGN ACCEPTED (DELEGATED). **Scope:** non-visual breakpoint observer. **Release:** isolated, unreleased `bluent-v3` task branch.

## Design source

- Owned Penpot file: Bluent v3 Design System (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`).
- Page: `94 · MediaQuery reactive breakpoint contract · #484 · AI REVIEWED · ACCEPTED (DELEGATED)`, ID `1af586cb-2d33-8029-8009-173384a712ae`.
- Board: `#484 · MediaQuery · AI REVIEWED · DESIGN ACCEPTED (DELEGATED)`, ID `1af586cb-2d33-8029-8009-173384d852bc`.
- Editable design content: public API contract, breakpoint ladder, initial/transition/disposal flow, render-mode and accessibility applicability.
- The board is an engineering contract for a utility with no rendered control. It was visually inspected and accepted under delegated AI design review. Do not invent a styled Fluent surface, focus state, density variant, theme treatment or keyboard state that has no implementation counterpart.

## Source audit and public contract

The starting v3 source exposes a public injected `IDomHelper DomHelper` property and `EventCallback<Breakpoints> OnChange`. `Breakpoints` keeps `Xs=0`, `Sm=576`, `Md=768`, `Lg=992`, `Xl=1200`, `Xxl=1400`. `MediaQuery` derives directly from `ComponentBase`; it does not render markup or expose ChildContent/Class/Style.

Preserve both public properties and every enum value. Keep the existing callback signature; the intended behavior change is to continue observing viewport changes and notify only when the resolved breakpoint changes. No arbitrary media-query string, container query, orientation, visual-state, loading/error/empty or virtualization API is added.

## Behavioral contract

1. On first interactive render, create six `window.matchMedia('(min-width: Npx)')` queries.
2. Evaluate from the largest width to the smallest; `Xs` is the default fallback. Boundaries are inclusive.
3. Emit the initial resolved breakpoint once.
4. On media-query change, resolve the largest current match and suppress duplicates.
5. Keep notification ordering stable across discrete resize transitions; do not generate one callback for every pixel while remaining in a breakpoint.
6. On dispose, remove every registered listener, release JS object/module references and dispose the .NET callback reference. Ignore pending events/callbacks after disposal.

## Render modes, accessibility and design applicability

- Static SSR/prerender must not call browser interop. Begin observation after the interactive render.
- Interactive Server cleanup tolerates a disconnected circuit. Interactive WebAssembly uses the same breakpoint and callback contract.
- No markup means no component-owned role, accessible name, focusability, keyboard interaction, contrast surface, reduced-motion animation or localization surface. Consumer-owned controls/content must meet their own semantics and accessibility requirements.
- RTL does not change physical viewport width thresholds. Verify the callback in an RTL consumer context; do not reverse `min-width` thresholds.
- There is no responsive/density/theme visual state owned by this component. CSS responsive layout and theme remain consumer-owned.

## Architecture mapping

| Concern | Implementation mapping |
|---|---|
| Blazor callback/dispatcher and SSR guard | `MediaQuery.cs` |
| Module/object lifetime and .NET callback reference | `MediaQueryInterop.cs` |
| Browser media-query listeners and transition resolution | `MediaQuery.ts` |
| Export/build integration | `src/Bluent.UI.Scripts/src/index.ts`, generated `dist/` bundles and Release copy target in `Bluent.UI.csproj` |
| Consumer-owned usage and breakpoint telemetry | `MediaQueries.razor` |
| Renderer/API regression checks | `MediaQueryRenderSemanticsTests.cs` |
| Browser observer contract checks | `probe_v3_mediaquery_js.mjs` |

## Fluent 2 mapping

The appropriate Fluent 2 alignment is restraint and predictable behavior: no bespoke visual surface where no control exists; reuse the existing Bluent breakpoint model; preserve the consumer's native semantic content; and clean up listeners deterministically. This does not claim a visual Fluent control design.

## Acceptance limits

The Penpot page and board are marked AI REVIEWED · DESIGN ACCEPTED (DELEGATED); this is not a human sign-off or pixel-diff certification. Local fake-MediaQueryList tests validate the algorithm, not actual browser hosting. `Bluent.UI.csproj` copies generated JS into `wwwroot` for both Debug and Release so the published static web asset cannot lag behind the ESM source export. Release builds and HtmlRenderer tests do not certify Interactive Server/WebAssembly runtime. Browser-emulated forced-colors is not native Windows Contrast Themes, and DOM accessibility inspection is not spoken AT.
