# DockPanel — design and API contract (#482)

**Status:** source-aligned engineering proposal; the four owned Penpot boards are still DRAFT. This is not an independent human designer signature, maintainer sign-off or pixel-diff certification.

## Design provenance

Owned Penpot file: **Bluent v3 Design System**
File ID: b64f6665-c9ab-80b5-8008-c4ac99d9d000
Page 92: 051a1ecc-751a-80d6-8009-17261af01e17 — DockPanel anatomy, states & accessibility · #482 · DESIGN PROPOSAL

| Board | ID | Scope |
|---|---|---|
| 01 · Anatomy and API ownership | 051a1ecc-751a-80d6-8009-172684171015 | DockBar, DockContainer, named workspace areas and API ownership |
| 02 · Pinned, floating and lifecycle states | 051a1ecc-751a-80d6-8009-172687788750 | Pinned/Floating, active/inactive, register/move/dispose state |
| 03 · Keyboard, accessibility and RTL | 051a1ecc-751a-80d6-8009-17268a5fd287 | Group/region semantics, native controls, focus and direction |
| 04 · Themes, density, focus and token mapping | 1af586cb-2d33-8029-8009-172e11d27dbf | Light/Dark, existing token roles, forced-colors and reduced motion |

All four are editable native Penpot boards. They are marked DRAFT. The Microsoft Fluent 2 design language is the reference for neutral surfaces, compact command controls, clear focus and logical layout; Bluent keeps its existing tokens and component ownership model.

## Product model and ownership

The component family is deliberately composed rather than presented as one monolithic window manager:

- DockPanel owns content identity and registration under DockName.
- DockBar owns the panel-selection command group and delegates activation to IDockService.
- DockContainer owns the active panel presentation, header actions and the transition between Pinned/Floating.
- DockService owns the active panel, registration and mode per named dock area.
- SplitPanel owns region geometry, workspace-level floating overlay layering, constraints, resizing, multi-overlay stacking and its keyboard/pointer behavior.
- Popover and MenuList continue to own menu positioning, traversal, dismissal and menu focus.

There is one active panel per named dock area. Switching panels does not create a second dock area. Moving an active panel deactivates its old slot, moves its registration and activates it in the new slot. Disposal unregisters it and clears the active reference only if that panel owns the slot.

## Interaction and visual decisions

### DockBar

Use a semantic role=group containing native Bluent Buttons. Each button uses Toggled so the existing Button renders the pressed state. DisplayTitle=false creates icon-only commands with the panel title as aria-label and tooltip; DisplayTitle=true exposes visible title text.

This is not a tablist. Panel switching behaves as a set of commands that changes the active content in a separate region; no role=tab, aria-selected, aria-controls, roving tabindex or custom arrow-key navigation is introduced. The consumer names the group.

### DockContainer

When a panel is active, expose role=region and aria-label sourced from the panel title. The header has a named More actions menu trigger and a panel-specific Close name. The existing MenuList/Popover pair remains the only menu interaction owner. An inactive container does not create an empty landmark.

Floating is a non-modal workspace-level overlay owned by the enclosing `SplitPanelContainer` (anchored to its workspace content grid area, outside normal Grid track allocation, below `Header`, above `Footer`, and inside persistent `StartSide`/`EndSide` rails). It is not a dialog, popup window, global portal, or focus-trapped surface. Escape dismisses the open menu through Popover; it does not implicitly dismiss the dock panel. Pinned keeps the panel in normal SplitPanel Grid track allocation.

### RTL and responsive behavior

Map SplitArea Start/End to CSS logical inline-start/inline-end. Top/Bottom use block-axis placement. Floating width is expressed through inline-size, and height through block-size. Let document direction resolve physical left/right.

Responsive layout is owned by the application composition: the host positions bars and regions according to its available width. No DockPanel density/size/breakpoint parameter is added.

### Theme, focus and motion

Use existing neutral background/stroke/foreground roles and existing stacking/focus conventions. Do not add a new global token or alter shared theme foundations. Button owns the toggle focus surface. Reduced motion removes the floating entrance animation. Forced-colors maps the container boundary to system colors. Native OS high-contrast and spoken AT remain separate runtime acceptance activities.

## Public API and compatibility decisions

Preserve the source-backed direct parameters of DockPanel, DockBar and the existing DockContainer parameters. Add only the standard DockContainer.DockModeChanged : EventCallback<DockMode> callback to support parent-owned @bind-DockMode.

DockAreaUpdateEventArgs retains the pre-existing single-string constructor and gains an additive nullable DockMode property plus a two-argument constructor. The new value is populated by the existing PanelDockModeChanged event. No new method is added to IDockService, avoiding an unnecessary requirement on consumer-supplied service implementations.

## DockContainer consumer inventory addendum (#546)

The dedicated editable API/consumer map is in the authoritative **Bluent v3 Design System** Penpot file:

- Page 135: **135 · DockContainer public API & consumer contract · #546 · DRAFT**
- Page ID: **d4e4783c-f3fd-80a3-8009-1fcaf672f447**
- Board 01 — Public API & consumer-facing anatomy: **d4e4783c-f3fd-80a3-8009-1fcaf680f366**
- Board 02 — Ownership, states & acceptance: **d4e4783c-f3fd-80a3-8009-1fcaf8724460**
- [Open the editable Penpot page](https://penpot.matemcp.com/?screen=workspace&team-id=b64f6665-c9ab-80b5-8008-c3c17dfc1705&file-id=b64f6665-c9ab-80b5-8008-c4ac99d9d000&page-id=d4e4783c-f3fd-80a3-8009-1fcaf672f447)

This is an issue-specific engineering/API map, not a new visual feature proposal. It records the four direct and eight inherited parameters, computed Id, cascading SplitPanel, service/region/control ownership and render/lifecycle boundaries. Both boards are editable DRAFT artifacts; their existence is not human designer sign-off or pixel-diff certification.

Fluent 2 is a reference for composed primitives and visual/interaction principles, not a one-to-one DockContainer API. DockContainer remains a Bluent-specific composition over IDockService and SplitPanel, with existing Button and Popover/MenuList primitives owning their respective control behavior. Issue #546 adds no runtime UI behavior or component parameter; see the [compiled consumer surface](DOCKPANEL-API-ASSET-INVENTORY.md#compiled-clr-consumer-surface-issue-546).
Existing 2.x docs and packages remain untouched. This v3 task is only on v3/issue-482-dockpanel and integrates into bluent-v3 through its own PR.

## Acceptance boundaries

- No claim of drag-and-drop docking, tab tear-off, persisted/restored workspaces, modal/focus-trap behavior or custom tab keyboard model.
- No new global design token, runtime package, JavaScript module or external icon asset.
- No claim of visual pixel parity: the owned design page remains DRAFT and browser comparison is not yet complete.
- No independent human design signature, native Windows Contrast Themes or spoken Narrator/NVDA/VoiceOver evidence is claimed.

## DockContainer title contrast follow-up (#662)

Issue [#662](https://github.com/vrassouli/Bluent/issues/662) corrects the built-in title foreground in `.bui-dock-container > .header > .title`. The title consumes the existing semantic `--colorNeutralForeground1` role; the header surface remains `--colorNeutralBackground2`. Do not hard-code a color, add a new token, or add a Dark-only override. The active theme supplies both values consistently across the ten Light and ten Dark theme files.

The editable engineering design is on the owned **Bluent v3 Design System** Penpot Page 135 (`d4e4783c-f3fd-80a3-8009-1fcaf672f447`), board **#662 · DockContainer title foreground contrast · AI REVIEWED DRAFT** (`7a328fe9-730b-808a-8009-1ffc2d210d13`). The board contrasts Light `#242424` on `#fafafa` (14.87:1) and Dark `#ffffff` on `#1f1f1f` (16.48:1). It records the existing Button ownership of action states, RTL/nested parity, and the consumer-owned `HeaderContent` boundary. The artifact is an AI-reviewed engineering design draft, not an independent human designer signature or pixel-diff certification.

The fix changes no public API or runtime behavior: only the default title foreground is made explicit. Custom `HeaderContent`, More/Close buttons, active-panel state, and header surface remain owned by their existing consumers/primitives.

## Workspace-level floating overlay follow-up (#769)

Issue [#769](https://github.com/vrassouli/Bluent/issues/769) completes the separation between Pinned Grid layout and Floating workspace overlays without changing any public `DockContainer`, `DockPanel`, `DockBar`, `IDockService`, or `SplitPanelContainer` API:

- **Design reference:** Owned **Bluent v3 Design System** Penpot Page 137 (`7a328fe9-730b-808a-8009-1ff9e5f8e0ab`), board `#769 · Workspace-level floating overlay · AI engineering proposal` (`be0cce50-6da6-80bd-8009-27c937394b6f`).
- **SplitPanel-owned overlay:** When a `DockContainer` enters `DockMode.Floating` inside a `SplitPanelContainer`, its enclosing `SplitPanel` enters `.floating` and renders out of normal CSS Grid track allocation, anchored to the workspace content grid area (`grid-row: 2 / span 3; grid-column: 2 / span 3`). `Center` retains its exact geometry, and `Header`, `Footer`, `StartSide`, and `EndSide` remain outside the overlay.
- **Standalone fallback:** Outside a `SplitPanelContainer`, `.bui-dock-container.floating` preserves its existing standalone absolute-positioning fallback inside its local host.
- **Nested dock isolation:** `DockContainer.razor` breaks the cascading `SplitPanel` (`Value="@((SplitPanel?)null)"`) around `@ActivePanel.ChildContent` so nested `DockContainer` instances cannot mutate an outer `SplitPanel`.
- **Clean `DockName` switching and disposal:** `DockContainer` reads the service-backed mode when `DockName` changes without mutating `[Parameter] DockMode` internally, resets stale region size/floating state, and clears `SplitPanel` floating/resize/size state on disposal.

## Floating auto-focus and light-dismiss follow-up (#774)

Issue [#774](https://github.com/vrassouli/Bluent/issues/774) refines the interactive UX of floating `DockContainer` overlays to match IDE-style transient side panels while preserving an explicit opt-out for persistent multi-overlay workflows:

- **Additive parameter:** `DockContainer.DismissOnOutsideInteraction : bool = true` (default enabled). No breaking changes to existing parameters, callbacks, or `IDockService`.
- **Focus on open:** An open floating `DockContainer` renders `tabindex="-1"` and moves focus to its root surface via `DockFloatingDismiss.ts` (`focus({ preventScroll: true })`) when activated in floating mode, unless focus is already inside the floating boundary or an active Bluent portal surface.
- **Light-dismiss & containment:** While `DockMode == DockMode.Floating && DismissOnOutsideInteraction`, outside capture-phase `pointerdown` and `focusout` (with non-null `relatedTarget` outside allowed surfaces) invoke `[JSInvokable] RequestDismissFromJs()` to deactivate the active panel cleanly. Allowed surfaces that do not trigger dismissal are:
  - the floating `.split-panel.floating` boundary (including its sibling `PanelResizer`),
  - the matching `.bui-dock-bar[data-dock-name="..."]` rail (avoiding double-toggle races),
  - Bluent portal overlays (`.bui-popover-surface`, `.bui-dialog`, `.bui-drawer`, `.bui-overlay`, `.bui-toast`, `.bui-toast-stack`).
- **Escape key:** Pressing `Escape` inside the floating surface (when not handled by an inner Popover/MenuList) dismisses the panel and restores focus to the matching `DockBar` button.
- **Teardown safety:** `DockFloatingDismissInterop` detaches listeners on panel close, mode switch, `DismissOnOutsideInteraction="false"`, `DockName` change, and `DisposeAsync`, tolerating `JSDisconnectedException` and `TaskCanceledException`. `DomHelper` also guards `OnPointerUp`/`OnPointerMove` callbacks against races when a resizer disposes during `pointerdown` light-dismiss.
