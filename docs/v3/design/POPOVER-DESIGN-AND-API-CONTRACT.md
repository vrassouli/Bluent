# Popover — design and API contract (#457)

## Decision and intent

Popover is a lightweight, anchored, non-modal surface for structured contextual content. It supports interactive descendants to expose related actions or contextual controls while the user remains in the surrounding application context. Plain text hints belong in Tooltip; blocking workflows belong in Dialog.

A `role="dialog"` value on a Popover surface is only an explicit accessibility role/name choice. It does not make the surface modal and does not introduce `aria-modal`, a focus trap, or Dialog lifecycle behavior.

## Design provenance

Canonical editable file: **Bluent v3 Design System**, Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.

Page: `76 · Popover anatomy, states & interaction · #457 · DRAFT` (`cbe18687-07f7-8067-8009-0d38c79abe1d`).

| Board | Node | Contents |
|---|---|---|
| Anatomy and public API | `cbe18687-07f7-8067-8009-0d390c808685` | Trigger/surface relationship, detached host, parameters and owner methods |
| Placements, variants and themes | `cbe18687-07f7-8067-8009-0d390fc42d59` | All 12 `Placement` values, three existing appearances, independent surface options |
| Interaction and accessibility | `cbe18687-07f7-8067-8009-0d39180c4653` | Open/dismiss/dispose lifecycle, Escape/focus, outside click, keyboard and consumer-owned semantics |
| Theme, responsive and RTL | `cbe18687-07f7-8067-8009-0d3fd010649f` | Light/Dark × appearance specimens, desktop/mobile content bounds and LTR/RTL behavior |

All four boards are editable native Penpot shapes and text. They have now completed the maintainer-delegated AI/agent self-review and are marked AI REVIEWED · DESIGN ACCEPTED. This task-scoped acceptance is not an independent human designer signature or pixel-diff baseline. Native Windows Contrast Themes and spoken NVDA evidence are recorded in the Issue #457 acceptance report.

## Theme, responsive and RTL matrix

The fourth editable Page 76 board (`cbe18687-07f7-8067-8009-0d3fd010649f`) records six appearance × host-theme specimens (Default/Brand/Inverted × Light/Dark), desktop and 320px mobile content bounds, LTR/RTL direction, and explicit states/exclusions. Colors are illustrative, not final token-value approval.

Runtime follow-up (2026-12-06): real Chrome/Edge WebAssembly checks now switch Light → Dark → Light from an actual Bluent Switch inside the detached Popover. The same surface node and ARIA role remain mounted/open while computed foreground/background change and then return exactly to Light values. This closes the automated runtime-theme-propagation gap; it does not approve the illustrative Penpot colors or replace human design parity review. All four boards now carry AI REVIEWED · DESIGN ACCEPTED status from the delegated agent self-review; this is not an independent human designer signature or pixel-diff sign-off. `Start`/`End` logical alignment and physical `Left`/`Right` behavior must be confirmed in browser; no public `Size` or `MaxWidth` API is implied.

## Fluent 2 crosswalk

| Fluent-aligned principle | Bluent mapping | Boundary |
|---|---|---|
| Small contextual surface anchored to a trigger | `Popover` + `Trigger` + detached `Surface` | Blazor service/portal, not React hooks or React slots. |
| Structured content and interactive descendants | `RenderFragment Surface` | Consumer owns child controls, form state, layout and scroll. |
| Tooltip for plain text; Dialog for blocking flows | Separate Tooltip and Dialog patterns | Popover does not infer a role from its content or become modal. |
| Placement, collision handling and optional arrow | Existing `Placement`, `Offset`, `Padding`, `DisplayArrow` using Floating UI | No new `Size`, `MaxWidth`, or delay API. |
| Theme and appearance | `PopoverAppearance` and existing Bluent theme variables | Retain `Default`, `Brand`, `Inverted`; no upstream React prop API copied. |

## Source audit and public API inventory

See [public API, event, type and asset inventory](POPOVER-API-ASSET-INVENTORY.md) for the full source-checked parameter/method/event/type/package-asset table and public-versus-internal classifications.

Audited source: `Popover.razor`, `Popover.razor.cs`, `PopoverSettings.cs`, `PopoverConfiguration.cs`, `PopoverAppearance.cs`, `PopoverSurface.razor`, `PopoverContainer.razor`, `PopoverSurfaceAccessibilityContract.cs`, `PopoverService.cs`, `IPopoverService.cs`, `PopoverInterop.cs`, `Popover.ts`, `PopoverSettings.ts`, and `_popover.scss`.

Direct component parameters are `Trigger`, `Surface`, `Placement`, `Offset`, `Padding`, `DisplayArrow`, `KeepSurface`, `AccessibleTriggerState`, `SurfaceRole`, `SurfaceAriaLabel`, `SurfaceAriaLabelledBy`, `TriggerEvents`, `HideEvents`, `SameWidth`, and `Appearance`. `Trigger` and `Surface` are required `RenderFragment`s. Defaults: `Placement.Top`, `Offset=6`, `Padding=5`, `DisplayArrow=true`, `KeepSurface=false`, `AccessibleTriggerState=false`, `TriggerEvents="click"`, `HideEvents=null`, `SameWidth=false`, `Appearance=Default`; role/name values default to null.

`PopoverSettings` is the public JS-serialized settings record. `PopoverConfiguration` carries surface-host configuration. `PopoverAppearance` and `Placement` remain existing public enums. Internal Tooltip-only state stays out of the public Popover API; DOM role/name configuration is not serialized as Floating UI geometry settings.

Owner methods: `SetTrigger(IBluentComponent)`, `Show()`, `Close()`, `RefreshSurface(bool updatePosition=false)`, and `Dispose()`. Async service methods are internal. No public Popover-specific .NET event callbacks are declared.

## Semantics, keyboard and focus

- The generic detached surface has no implicit ARIA role or accessible name. The consumer chooses a valid `SurfaceRole` and, where required, `SurfaceAriaLabel` or `SurfaceAriaLabelledBy`.
- The name sources are mutually exclusive. Role/name combinations are checked by the source contract; unsupported tokens, empty names and invalid combinations are rejected.
- `AccessibleTriggerState` is an opt-in bridge for supported button triggers. It manages `aria-expanded` / `aria-controls` only where consumer attributes do not already own them.
- Opening an ordinary Popover does not automatically move focus. Descendants use browser sequential focus order. No generic focus trap or arrow-key navigation is added.
- The existing explicit menu composition has a separate menu-specific path. Do not generalize it to ordinary Popovers.
- Escape closes the latest visible Popover in LIFO order and restores focus to its connected, enabled trigger. The scoped handler yields unrelated Escape events to a parent dialog when appropriate.
- Outside click closes without restoring focus, so the clicked destination retains focus.
- Nested surfaces are separate service registrations; Escape closes the nested/latest surface before its parent.
- A consumer-provided `dialog` role remains non-modal unless the actual Dialog component is used; Popover does not set `aria-modal` or trap focus.

## Positioning, appearance and responsive ownership

The JS module uses Floating UI `computePosition` with `flip`, `shift`, `offset` and optional `arrow` middleware. `Padding` is passed to `shift`; `Offset` to `offset`. `autoUpdate` tracks trigger/surface layout changes. `SameWidth` uses a trigger `ResizeObserver` to synchronize surface width. `DisplayArrow=false` omits the arrow node; positioning continues without arrow geometry.
Because the surface is detached from the trigger DOM subtree, the Popover synchronizes the trigger computed CSS direction onto every open surface before Floating UI positioning. A shared observer follows scoped dir changes while detached surfaces remain open. This direction contract is shared by menu, listbox and generic surfaces, so logical Start/End placement remains correct for RTL callers.

The design matrix and showcase include all twelve `Placement` members. `Start` / `End` are alignment variants; `Left` / `Right` are physical sides. RTL geometry must be verified on the hydrated browser component, not inferred from a static diagram.

`Default`, `Brand`, and `Inverted` are the complete existing `PopoverAppearance` enum. Component SCSS consumes existing Bluent neutral/brand foreground/background, transparent stroke, spacing, typography, shadow and border-radius variables. No global token is added. Dark theme is inherited through current theme scope; the detached surface is mounted in the shared host. The shared surface has `max-height:100vh` and `overflow:auto`; content-specific max-width and inner scroll regions are consumer-owned.

Reduced-motion media handling removes the authored surface transition. Browser-emulated forced-colors and Chromium AX are diagnostic signals only, not native Windows Contrast Themes or spoken assistive technology.

## Lifecycle and cleanup

Each trigger has an independently owned JS registration. Opening renders the detached fragment as needed, updates width/position, installs outside-pointer handling and Floating UI auto-update, and tracks the surface in open order. Hiding releases its owned outside/focus-leave listeners and geometry observers; `KeepSurface` controls whether the Blazor surface stays mounted. Destroying one owner releases only its own handlers, observers and pending hide timer; it must not dispose sibling Popovers. Global interop disposal releases document listeners and all owned resources.

The transition-completion fallback accounts for zero-duration/reduced-motion and interrupted transitions. Reopening cancels a pending hide so an older transition cannot hide a newly opened surface.

## Demo and validation map

- Public showcase: `/components/popovers`, including all 12 placements, three appearances, trigger/hide events, named/opt-in surfaces, manual open/close, optional arrow, `SameWidth`, bounded scroll content and a nested surface.
- Existing stack fixture: `/components/popover-stack-probe` for concurrent Popovers and LIFO Escape/focus checks.
- Renderer contracts: `PopoverSurfaceAccessibilityContractTests` and `PopoverInitializationContractTests`.
- Shared interaction regression: `scripts/quality/probe_v3_popover_runtime.mjs`.
- Source checks: `scripts/quality/check_v3_popover_js_bundle.py`, `scripts/quality/test_v3_popover_js_bundle.py`, and `scripts/quality/test_v3_popover_foundation_compatibility.py`.

Do not describe HtmlRenderer as browser validation. Real browser checks must report browser, render mode, RTL, appearance/theme, keyboard/pointer interaction, viewport and cleanup evidence separately. For Issue #457, native Windows High Contrast Black/White and spoken NVDA acceptance are recorded in the task acceptance evidence; independent human pixel-diff approval is not claimed.
Native accessibility acceptance (2026-12-06): actual Windows High Contrast Black and White were both exercised with the detached surface open; NVDA 2026.3.0.58174 Speech Viewer announced the trigger expanded/collapsed state, detached grouping, in-surface Switch name and on/off change. Space toggled the native Switch; Escape restored trigger focus. See the Issue #457 acceptance README under docs/v3/quality/evidence/issue-457/acceptance-2026-12-06. The original High Contrast OS state and NVDA configuration were both restored after testing.