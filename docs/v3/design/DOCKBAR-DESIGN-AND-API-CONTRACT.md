# DockBar — design and API contract (#545)

> **Issue-scoped engineering proposal · unreleased v3.** This contract preserves the current consumer-facing API; it does not approve new product behavior or a new keyboard model.

## Design source

- Product/design system: **Bluent v3 Design System**.
- Penpot file: b64f6665-c9ab-80b5-8008-c4ac99d9d000.
- Issue page: **132 · DockBar public API & consumer contract · #545**, ece5d74f-da10-808d-8009-1f385c1828b7.
- Board 1 — anatomy, API and states: ece5d74f-da10-808d-8009-1f385c783b86.
- Board 2 — Fluent mapping and acceptance matrix: ece5d74f-da10-808d-8009-1f39186a7644.
- [Open the editable Penpot page](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=ece5d74f-da10-808d-8009-1f385c1828b7).

The two boards are editable engineering/design artifacts and were previously inspected. They remain **DRAFT**. The Penpot plugin was suspended during this implementation pass, so no new Penpot edit or fresh visual re-review is claimed. This is not independent human designer sign-off or pixel-diff certification.

## Product intent and anatomy

DockBar is the action strip for one named DockPanel collection. Each registered panel becomes one child Bluent Button. The root is a named group; the child Buttons own toggle state and native keyboard operation.

1. Host/application composes the bar at a region boundary and supplies its accessible group name.
2. DockBar queries IDockService for registered panels matching DockName.
3. Each panel contributes its icon and title; visible title is conditional on DisplayTitle.
4. Child Button reflects the active DockPanel through its Toggled state.
5. DockService owns registration and active state; DockContainer presents content; SplitPanel owns region geometry.

## API decision — preserve source contract

| API | Contract |
| --- | --- |
| DockName | required string, case-sensitive service key |
| DisplayTitle | bool, default false |
| Orientation | Orientation, default Horizontal |
| RotateItems | bool, default false, forwarded to child Button Rotated |
| Inherited base members | Id, Class, Style, AdditionalAttributes, Tooltip configuration |
| Events/callbacks/binding | none declared by DockBar |

No parameter, enum, event, callback, child-content slot, keyboard/navigation feature or service member is added by #545.

## State and semantics

| State / variant | Source behavior | Consumer/design consequence |
| --- | --- | --- |
| Horizontal | Root flex row; child Button receives Horizontal | Default composition. |
| Vertical | Root flex column; child Button receives Vertical | Host still owns available size and overflow. |
| DisplayTitle=false | Panel title is applied as child Button aria-label and Tooltip | Each icon-only action is named individually. |
| DisplayTitle=true | Panel title is rendered as visible child Button text | Do not duplicate the title as an explicit aria-label. |
| RotateItems=false | Child Button Rotated=false | Default title writing mode. |
| RotateItems=true | Child Button Rotated=true | Shared Button CSS owns direction-aware writing mode. |
| Inactive panel | Child Button gets Toggled=false | Native aria-pressed=false. |
| Active panel | Child Button gets Toggled=true | Native aria-pressed=true. |

## Fluent 2 crosswalk

No direct Fluent 2 Web DockBar primitive is claimed. The composition is Bluent-specific and built from Bluent Buttons. It shares general Fluent grouped-action visual language but is not a TabList and does not inherit a Fluent Toolbar arrow-key interaction contract. No direct Fluent component equivalence is asserted.

| Concern | Owner |
| --- | --- |
| Group root, accessible name | DockBar root + consumer-provided aria-label / aria-labelledby |
| Active panel and registration | IDockService / DockService |
| Focus, native button role, Enter/Space, aria-pressed | Child Bluent Button |
| Root orientation and child rotation forwarding | DockBar |
| Button writing mode and focus visual | Shared Button styles / design system |
| Content rendering and named region | DockContainer |
| Resizing / constraints | SplitPanel |
| Placement, responsive overflow, host scroll policy | Application host |

## Accessibility and keyboard contract

- Root semantics remain role=group; consumers must name it.
- Child Buttons are sequential native button controls. Tab / Shift+Tab follows native document order; Enter and Space activation are child Button behavior.
- No roving tabindex, ArrowLeft/ArrowRight, tab selection, or Toolbar navigation is introduced.
- The active state is represented by aria-pressed on each native toggle Button, not aria-selected.
- Do not move focus when the service selects a panel; focus remains under native Button/browser ownership.
- Native OS Contrast Themes and spoken Narrator/NVDA/VoiceOver are not claimed by this design artifact. Browser forced-colors emulation is a separate, limited check.

## Layout, RTL and responsive contract

The group is flex row / column. The root has no wrap/breakpoint/overflow-menu behavior. The host determines physical placement and size; shared Button CSS implements Rotated with direction-sensitive writing mode. The page/demo should preserve host dir, Light/Dark theme and narrow-width composition without hard-coded physical positioning.

## Lifecycle and hosting

DockBar listens to five service events, filters by exact DockName, dispatches rerender through InvokeAsync, and detaches all handlers during DisposeAsync. The v3 fix is part of #482 / PR #646. The intended DockPanel, DockBar, DockContainer trio shares one scoped service per area. Static SSR is markup-only; interaction begins in an interactive renderer.

## Acceptance trace

See [the API/asset inventory](DOCKBAR-API-ASSET-INVENTORY.md), [canonical consumer reference](../components/dock-bar.md), [issue #545](https://github.com/vrassouli/Bluent/issues/545) and docs/v3/quality/evidence/issue-545/README.md. Implementation evidence is separate from design evidence; update the trace with exact branch SHA, real browser/runtime results, findings and fixes before Review.
