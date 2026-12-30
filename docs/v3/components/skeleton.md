# Skeleton — v3 component record

> **Unreleased v3 implementation for Issue [#450](https://github.com/vrassouli/Bluent/issues/450).** Work is isolated to v3/issue-450-skeleton and targets bluent-v3. This is not a released NuGet API. For existing 2.x consumers, the [2.x Skeleton reference](../../components/skeleton.md) remains authoritative.

## Identity and provenance

| Field | Record |
|---|---|
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Source | src/Bluent.UI/Components/SkeletonComponent/ |
| Style source | src/Bluent.UI/Styles/Components/_skeleton.scss |
| Compiled stylesheet | src/Bluent.UI/Styles/Components/components.css |
| WebAssembly demo | /components/skeletons — src/Bluent.UI.Demo.Pages/Pages/Components/Skeletons.razor |
| InteractiveServer fixture | /compatibility/skeletons-server — src/Bluent.UI.Demo.SSR/Components/Pages/SkeletonServerProbe.razor |
| Renderer tests | tests/RegexSampleGeneratorTest/SkeletonRenderSemanticsTests.cs |
| Browser runner / probe | scripts/quality/run_v3_skeleton.ps1, scripts/quality/probe_v3_skeleton.mjs |
| Evidence | docs/v3/quality/evidence/issue-450/ |
| Issue / branch | [#450](https://github.com/vrassouli/Bluent/issues/450) / v3/issue-450-skeleton |
| Integration target | bluent-v3 only |
| Design source | Owned Penpot file Bluent v3 Design System, page 72 |

The [design and API contract](../design/SKELETON-DESIGN-AND-API-CONTRACT.md) contains the Fluent crosswalk, decisions, and full Penpot provenance. The task-specific maintainer acceptance is recorded in [Issue #450](https://github.com/vrassouli/Bluent/issues/450).

## Public API

Skeleton is a CSS-driven decorative placeholder. Its direct parameters are:

| Parameter | CLR type | Default | Contract |
|---|---|---|---|
| Shape | SkeletonShape | Rectangle | Rectangle or Circle; existing values and default preserved |
| Animation | SkeletonAnimation | Wave | Wave, Pulse or None |

SkeletonAnimation is a new v3 enum. None is a Bluent static-mode option. No Width, Height or Size parameter is provided; dimensions remain CSS-owned through Style, Class or the parent layout.

### Inherited surface

The component inherits Id, Class, Style, unmatched HTML attributes and shared Tooltip parameters/lifecycle from BluentUiComponentBase. No component-specific JavaScript, event, binding, loading lifecycle, ChildContent or disposal implementation is added.

The root always renders as one empty div with aria-hidden="true". To preserve the decorative contract, AdditionalAttributes cannot override aria-hidden, add role, aria-live, aria-busy or tabindex. Other useful attributes such as title, data-* and consumer metadata remain available.

## DOM, loading state and accessibility

- Skeleton contains no content and is not an actionable control. It has no tab stop, role, live region, focus behavior, keyboard interaction, progress value or completion callback.
- The placeholder is always hidden from the accessibility tree with aria-hidden="true".
- The host owns the pending operation and applies aria-busy="true" to the affected content region when appropriate. The host clears it when real content is ready.
- If completion needs to be announced, the host supplies one concise status announcement for that region. Do not create a status/live region for every placeholder.
- A focusable control being replaced must retain a stable focus strategy and meaningful accessible name at the host level.

Example:

    <section aria-busy="true">
        <div class="d-flex align-items-center gap-3">
            <Skeleton Shape="SkeletonShape.Circle"
                      Style="width: 3rem; height: 3rem; flex: 0 0 3rem;" />
            <div class="flex-grow-1">
                <Skeleton Class="mb-3" Style="width: 60%;" />
                <Skeleton Animation="SkeletonAnimation.None" Style="width: 35%;" />
            </div>
        </div>
    </section>
    <p role="status">Loading profile details.</p>

The role=status belongs to the host announcement, not to any Skeleton instance.

## Shape, animation and layout

| Setting | Behavior |
|---|---|
| Rectangle | Fills the available inline width; default block size is 1rem. |
| Circle | Uses a circular radius and defaults to a 1rem × 1rem square; consumer CSS can change its dimensions. |
| Wave | Default synchronized 3-second linear shimmer using the existing neutral stencil roles. |
| Pulse | Subtle synchronized opacity rhythm; no gradient sweep. |
| None | Static neutral stencil; no CSS animation. |

The shared theme roles --colorNeutralStencil1 and --colorNeutralStencil2 remain the component's base colors. No new global tokens are introduced.

prefers-reduced-motion: reduce removes both animations and shimmer backgrounds. Under browser forced-colors: active, Skeleton uses Canvas / CanvasText, a visible one-pixel boundary and no animation. Browser media emulation is not native Windows Contrast Themes certification.

Use normal flex/grid/layout composition around placeholders. Skeleton has no internal text direction; the parent owns RTL/LTR composition and narrow viewport reflow.

## Fluent 2 mapping and intentional differences

The API preserves Bluent's existing strongly typed Shape and adds only the approved strongly typed Animation selector. Fluent React's polymorphic root, children, appearance and dedicated size/width properties are not copied into the Blazor primitive. The Fluent Web Components pattern/SVG surface is also intentionally excluded. None is an explicit Bluent static-mode extension.

See the complete [Fluent 2 crosswalk and API decision](../design/SKELETON-DESIGN-AND-API-CONTRACT.md).

## Demo

The /components/skeletons page provides:
- live Shape and Animation selectors covering all six enum combinations;
- profile, article and data-row composition examples;
- a host-owned aria-busy region and one host status message;
- guidance on reduced motion, forced colors, RTL and responsive layout.

The shared page is also rendered by the production-published InteractiveServer fixture at /compatibility/skeletons-server.

## Migration impact

This is additive for consumers: existing Shape values and defaults, inherited parameters and CSS sizing remain. Existing markup continues to compile unchanged. Animation defaults to Wave, matching the prior shimmer presentation; callers can explicitly choose Pulse or None.

The root is now explicitly decorative and reserves conflicting ARIA/focus attributes. A consumer that previously attempted to attach a status role, live region, aria-busy or tabindex directly to Skeleton must move those semantics to the host region. Existing 2.x source, assets, packages and docs/components/skeleton.md are unchanged.

## Verification and evidence

- Focused HtmlRenderer contract tests: **5/5 passed**.
- Bluent.UI Demo.Pages Release build: **0 warnings / 0 errors**.
- Sass compilation completed; Sass currently emits existing Bootstrap / @import deprecation warnings.
- Local real-browser matrix: **Chrome and Edge × WebAssembly and production-published InteractiveServer; 16/16 assertions per cell, 64/64 total**.
- Each browser cell checks default appearance, all six Shape × Animation combinations via real Blazor-bound native selects, decorative ARIA/tab behavior, host-owned aria-busy, CSS sizing, reduced-motion Wave/Pulse, browser-emulated forced-colors, 320px reflow, RTL 320px reflow, and absence of unexpected exceptions, console errors and HTTP failures.
- Four JSON reports and twenty-four desktop/reduced-motion/forced-colors/mobile PNG captures are retained under docs/v3/quality/evidence/issue-450/. All four runners completed cleanup with zero remaining owned browser processes.
- Browser-emulated forced-colors is not native Windows Contrast Themes evidence. Native OS contrast and spoken Narrator/NVDA/VoiceOver output have not been tested.
- Full solution Release build: **0 warnings / 0 errors**; full solution Release tests: **414/414**. Compiled public API census regression: **15/15**; Issue #418 additive API ledger regression: **8/8**.
- Exact-head hosted GitHub Actions for PR #588 head `b38bb6ee1408f895522e8892427c638402f1aa8b`: **13/13 workflows succeeded**. All 13 exact-head workflows passed; Real Compatibility Browsers passed 32/32 jobs. The shared NumericField forced-colors probe was stabilized to inspect an enabled and disabled stepper on the same bounded fixture. No NumericField runtime/API/CSS was changed; local regression tests passed 14/14 and Chrome/Edge × WebAssembly/Server probes passed 40/40 per cell.
- Delegated technical review by the project owner/ChatGPT was completed on 2026-12-04 with no blocking code defects found. PR #588 is merge-ready against `bluent-v3`. Browser-emulated forced-colors is not native Windows Contrast Themes, and no spoken assistive-technology acceptance is claimed.

Run a local matrix cell with PowerShell, for example:

    pwsh -NoProfile -File scripts/quality/run_v3_skeleton.ps1 -Browser Chrome -Mode WebAssembly
    pwsh -NoProfile -File scripts/quality/run_v3_skeleton.ps1 -Browser Chrome -Mode Server
    pwsh -NoProfile -File scripts/quality/run_v3_skeleton.ps1 -Browser Edge -Mode WebAssembly
    pwsh -NoProfile -File scripts/quality/run_v3_skeleton.ps1 -Browser Edge -Mode Server

This work remains unreleased. Do not merge to Dev / main, change v2.x, publish NuGet or deploy.
