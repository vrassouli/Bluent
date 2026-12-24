Integration: PR #599 merged into bluent-v3 on 2026-12-06 (merge 784738166eae915f7dc1a34c0e3f76a914355694); Issue #457 Closed; Project #5 Done. This remains unreleased v3 work.

# Popover — v3 implementation record (#457)

> **Development-only, unreleased v3 task branch.** This record describes `v3/issue-457-popover`, targeting `bluent-v3`. The existing 2.x Popover documentation remains authoritative for released consumers.

## Identity

| Field | Value |
|---|---|
| Issue / branch | [#457](https://github.com/vrassouli/Bluent/issues/457) · `v3/issue-457-popover` → `bluent-v3` |
| Package / namespace | `Bluent.UI` / `Bluent.UI.Components` |
| Component / interop / style | `src/Bluent.UI/Components/PopoverComponent/` · `src/Bluent.UI.Scripts/src/Popover/` · `src/Bluent.UI/Styles/Components/_popover.scss` |
| Shared host | `Containers` / `IPopoverService` |
| Showcase | `/components/popovers` · `src/Bluent.UI.Demo.Pages/Pages/Components/Popovers.razor` |
| Design | Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 76 `cbe18687-07f7-8067-8009-0d38c79abe1d` |

## Purpose and Fluent 2 mapping

Popover is an anchored, non-modal contextual surface for structured content. It may contain links, form controls, or other interactive components. The consumer owns the content, semantics, and content-specific size/scroll region. Use Tooltip for a short, non-interactive text hint and Dialog for a blocking workflow that requires a modal boundary.

A Popover with `SurfaceRole="dialog"` receives only that explicit ARIA role and accessible name. It does not acquire modal behavior, `aria-modal`, a focus trap, or Dialog lifecycle semantics. Fluent 2 supplies interaction/design guidance; this Blazor API is not a one-to-one wrapper around Fluent React props.

## Public API

For the complete source-checked parameter, method, service command, event/callback, CLR type, interop and package asset inventory, see [Popover API and asset inventory](../design/POPOVER-API-ASSET-INVENTORY.md).

`Popover` exposes two required content fragments and these direct parameters:

| Parameter | Type | Default | Contract |
|---|---|---|---|
| `Trigger` | `RenderFragment` | required | Trigger content in the owning Blazor tree; use an accessible native control. |
| `Surface` | `RenderFragment` | required | Content rendered into the shared detached surface host. |
| `Placement` | `Placement` | `Top` | All 12 existing values: `Top`, `TopStart`, `TopEnd`, `Bottom`, `BottomStart`, `BottomEnd`, `Left`, `LeftStart`, `LeftEnd`, `Right`, `RightStart`, `RightEnd`. |
| `Offset` / `Padding` | `int` | `6` / `5` | Floating UI anchor offset / viewport-shift padding. |
| `DisplayArrow` | `bool` | `true` | Renders the decorative arrow. |
| `KeepSurface` | `bool` | `false` | Keeps the detached surface mounted while hidden. |
| `AccessibleTriggerState` | `bool` | `false` | Opt-in managed `aria-expanded` / `aria-controls` for supported triggers; preserves caller-owned attributes. |
| `SurfaceRole` | `string?` | `null` | Optional explicit ARIA role on the detached surface. |
| `SurfaceAriaLabel` | `string?` | `null` | Optional accessible name; mutually exclusive with `SurfaceAriaLabelledBy`. |
| `SurfaceAriaLabelledBy` | `string?` | `null` | Optional space-separated ID references naming the surface. |
| `TriggerEvents` | `string?` | `"click"` | Trigger DOM event names; `null` disables automatic registration for imperative use. |
| `HideEvents` | `string?` | `null` | Optional trigger DOM event names that dismiss the surface. |
| `SameWidth` | `bool` | `false` | Matches surface width to trigger and observes trigger size changes. |
| `Appearance` | `PopoverAppearance` | `Default` | Existing values: `Default`, `Brand`, `Inverted`. |

No public size, maximum-width, delay, modal, focus-trap, or content-direction parameter is added. `Placement` and `PopoverAppearance` keep their existing enum values. `PopoverSettings` remains the JS-facing settings record; DOM role/name configuration is not serialized as Floating UI geometry settings.

Owner methods: `SetTrigger(IBluentComponent)`, `Show()`, `Close()`, `RefreshSurface(bool updatePosition = false)`, and `Dispose()`. `RefreshSurface(true)` also asks the service to show/reposition the surface. Async service methods remain internal.

## Interaction and accessibility

- The generic surface has no implicit ARIA role or accessible name. Consumers opt in through `SurfaceRole`, `SurfaceAriaLabel` or `SurfaceAriaLabelledBy`; the source contract validates supplied role/name combinations.
- The two name sources cannot both be supplied. Roles requiring an author-provided name must receive one.
- `AccessibleTriggerState` is opt-in and author-preserving; it does not overwrite consumer-owned ARIA values.
- Opening an ordinary Popover does not automatically move focus into the surface. Descendants follow browser Tab order; the generic component does not create a focus trap or intercept ordinary Tab / Shift+Tab navigation.
- Escape dismisses the most recently opened active surface and restores focus to its connected, enabled trigger. Outside-pointer dismissal does not steal focus from the clicked target.
- Explicit menu composition uses its existing menu-specific keyboard path; that is not the generic Popover keyboard model. Merely containing controls does not make a surface a `menu`, `listbox`, or `dialog`.
- Nested surfaces are separate registrations; Escape closes the most recently opened surface first.
- Consumers own content-specific max-width and inner scroll regions. The shared detached surface uses `max-height: 100vh` and `overflow: auto`.
- Reduced-motion styles use zero transition duration under `prefers-reduced-motion: reduce`. Native OS contrast and spoken screen-reader acceptance are separate gates.

## Positioning, theme and lifecycle

Floating UI `computePosition` uses `flip`, `shift` (configured `Padding`), `offset`, and optional arrow middleware. `autoUpdate` tracks active trigger/surface geometry. `SameWidth` observes the trigger and synchronizes surface width. `DisplayArrow=false` omits the arrow node; positioning remains anchored.

The stylesheet uses existing Bluent theme variables for neutral/brand/inverted appearance, typography, spacing, elevation and corner radius; no global token vocabulary is added. The active theme scope is carried to the detached surface through the shared container. The trigger stays in page layout; the surface renders through `Containers` outside page clipping.
The surface is portalled outside the trigger local DOM subtree, so the shared Popover copies the trigger computed CSS direction to every detached surface before positioning. A shared observer tracks scoped dir changes while surfaces remain open. This preserves logical Start/End alignment for RTL triggers and applies uniformly to menus, listboxes and generic Popover content.

## Usage

```razor
@using Bluent.UI.Components

<Popover Placement="Placement.BottomStart" SameWidth="true" KeepSurface="true">
    <Trigger><Button Text="Filters" /></Trigger>
    <Surface>
        <div class="p-3">
            <h3>Filter records</h3>
            <Checkbox @bind-Checked="_includeArchived">Include archived</Checkbox>
            <Button Text="Apply" OnClick="ApplyFilters" />
        </div>
    </Surface>
</Popover>
```

Register Bluent services and render the shared `<Containers />` host in the interactive layout. For click-triggered use, provide a keyboard-accessible control with an accessible name. Bound long content with a consumer-owned scroll region.

## Migration and compatibility

No existing public Popover parameter, event, enum value, callback, or method signature is removed or renamed. All 12 `Placement` values and three `PopoverAppearance` values are retained. The source fix in this task corrects the initialization diagnostic: a missing service now names `IPopoverService` rather than the unrelated `ITooltipService`.

This v3 record and showcase are development-only until the PR is accepted and merged into `bluent-v3`. Do not rewrite `docs/components/popover.md`; it remains authoritative for released 2.x consumers.

## Validation evidence and limits

Append exact test, build and browser results as the task proceeds. The shared #420 Popover runtime probe is regression coverage but does not alone prove full placement/theme/RTL/assistive-technology acceptance. HtmlRenderer and Chromium AX are not native OS contrast or spoken screen-reader certification.

See the [design/API contract](../design/POPOVER-DESIGN-AND-API-CONTRACT.md), [migration impact M44](../design/MIGRATION-IMPACT-LEDGER.md#m44--popover-contextual-surface-issue-457-unreleased), and [task Skill](../../../.agents/skills/bluent-v3-popover/SKILL.md).
## Browser evidence (2026-12-06)

Local Dev01 real-browser matrix: Chrome/Edge × WebAssembly /components/popovers **114/114 each**, including all 12 placement inventory/open/geometry/Escape checks and six detached-surface Light/Dark/Light theme assertions; Chrome/Edge × production-published InteractiveServer /compatibility/popover-server **83/83 each** using the dedicated interactive compatibility fixture. Total **394/394** assertions, zero runtime errors, owned-browser cleanup remaining=0, and **18** validated, distinct PNG captures. Each WASM run adds a fifth screenshot showing the same detached Popover surface open in Dark mode. The live theme test confirms computed background/foreground changes while the same DOM node and ARIA role remain open, then confirms exact restoration to Light.

The Popover showroom is static SSR on the SSR host, so it is deliberately not described as an interactive Server run. See [retained reports, screenshots and verifier](../quality/evidence/issue-457/README.md). Native Windows High Contrast Black and White were both tested with the detached Popover visibly open in Edge, and the original OS state was restored. NVDA 2026.3.0.58174 Speech Viewer announced trigger expanded/collapsed state, detached grouping, in-surface Switch name and on/off status; Space toggled the Switch and Escape restored focus to the trigger. The original NVDA configuration was byte-for-byte restored. The four Penpot boards completed delegated AI/agent self-review and are marked AI REVIEWED · DESIGN ACCEPTED; this is not an independent human designer signature or pixel-diff sign-off. See [native acceptance record](../quality/evidence/issue-457/acceptance-2026-12-06/README.md). Hosted exact-head GitHub Actions on 31f618de2cf38796ba309ffa2a14f188bb00722d passed 56/56.
## Design and native accessibility acceptance (2026-12-06)

The four Page 76 Penpot boards have completed the requested delegated AI/agent self-review and are marked **AI REVIEWED · DESIGN ACCEPTED**. This status is not an independent human designer signature or pixel-diff approval.

Native Windows High Contrast Black and White were tested with the detached Popover actually open in Edge. The same group surface remained visible at 479.7 × 90.6px with readable foreground/background in both schemes; the screenshots and native setting restoration record are in the Issue #457 design and accessibility acceptance README.

NVDA 2026.3.0.58174 Speech Viewer was used with the live demo. It announced the trigger expanded/collapsed state, detached grouping name, Switch name and on/off status. Space toggled the focused Switch, Escape dismissed the surface and restored focus to the trigger. The selected speech transcript and exact NVDA preference restoration hash are retained in the acceptance evidence folder. Browser matrix: 394/394; exact-head hosted PR CI: 56/56.