# ButtonGroup — design and API contract (#451)

## Decision and intent

ButtonGroup is a small composition wrapper for related action Buttons. Its responsibility is to join the visual edges and identify the set as a semantic group. It is **not** a toolbar, a radio-style selector or a group-owned toggle model. A standalone Fluent 2 ButtonGroup primitive is not claimed; this is a Bluent-specific composition around Fluent-aligned child Button controls.

## Design provenance

Canonical editable file: **Bluent v3 Design System**, Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.

| Board | Node | Contents |
|---|---|---|
| Anatomy and API | `2b13faca-63ae-8040-8009-0b5e05e01357` | Related actions, split action, direct/inherited API, role/name semantics, explicit non-goals |
| States and themes | `2b13faca-63ae-8040-8009-0b5e0a528584` | Child appearance × interaction state, density/size, Light/Dark/forced-colors intent, RTL edge mirroring |
| Keyboard, RTL and acceptance | `2b13faca-63ae-8040-8009-0b5e18145d69` | Native sequential focus stops, split action targets, group naming and quality evidence gates |

Page: `2b13faca-63ae-8040-8009-0b5e05b545a2` (`73 · ButtonGroup anatomy, states & contract · #451`). Following the user's explicit delegation on 2026-12-05, the three owned editable boards were accepted through delegated AI technical/design review against the implementation and retained browser evidence. The Penpot page and boards display DESIGN APPROVED · AI REVIEW. This is not an independent human signature, third-party review or screenshot-diff certification.

### Engineering parity review (2026-12-04)

The three Penpot boards were exported and visually inspected. Anatomy/API and split-action examples match the component's direct `ChildContent`, inherited root attributes, named semantic group and separate native Button targets. The states/themes board's ownership boundary matches the child Button implementation: appearance, size, toggle/disabled/focus states and shared Light/Dark/forced-colors policy are not introduced as group-level parameters. The keyboard/RTL board matches native Tab order, child-owned focus-visible, split menu Escape/focus restoration, logical corner/seam mirroring and unchanged DOM order. The only responsive adaptation added is in the demo host: keyboard-focusable labelled scroll regions contain oversized specimens at 320px, consistent with the board's host-owned overflow note. No public API or component-level keyboard behavior was added to solve layout.

Following the user's explicit instruction, the engineering parity findings were accepted as the task-level design decision. The page title is 73 · ButtonGroup anatomy, states & contract · #451 · AI APPROVED; all three board names and status pills read DESIGN APPROVED · AI REVIEW. This is delegated AI acceptance, not an independent human signature. The exported browser PNGs remain diagnostic captures rather than a pixel-diff baseline.

## Source audit and public API

The source baseline is `ButtonGroup.razor`, `ButtonGroup.razor.cs` and `_button-group.scss`. `ButtonGroup` inherits `BluentUiComponentBase`. The only direct parameter is `ChildContent : RenderFragment?`. Inherited members include `Id`, `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance` and `DisplayTooltipArrow`.

No group-level events, callbacks, selection value, appearance, size, shape, orientation, gap, density or disabled parameter are introduced. Event and value ownership stays on the child Buttons.

## Semantics and keyboard model

- The root defaults to `role="group"` and preserves consumer unmatched attributes. A non-empty accessible group name should be provided by `aria-label` or `aria-labelledby`.
- Child Buttons remain separately named and separately focusable. Native Tab order follows DOM order; Enter/Space activate the focused child. Disabled child Buttons keep their native disabled behavior.
- No `tabindex` is added to the group, no roving focus is implemented, and arrow keys are not intercepted.
- Child `Toggled` remains a boolean pressed state on that Button. Several child toggles may be active simultaneously; the group does not manage or announce a selection set.
- Toolbar keyboard navigation and one-tab-stop behavior belong to Toolbar. Exactly-one selection belongs to RadioGroup.

## Split-button composition

The existing Button implementation composes split action as a primary native Button plus a separate Popover trigger Button inside a ButtonGroup. Popover renders the trigger without adding an intermediate DOM wrapper, so these are direct child Buttons. The two controls retain distinct accessible names, focus stops and actions. Do not wrap them in a new menu or focus manager at the group level; Button/Popover owns menu roles, expanded/controls relationships, keyboard navigation, Escape and focus restoration.

## Visual contract

- Use `inline-flex`, align child controls to a shared height and do not reverse child order.
- Preserve the first child's outside start corners and last child's outside end corners; square only adjoining corners. Middle children have no corner radius.
- Collapse the shared inline border seam to one stroke. Subtle/Transparent child variants keep a visible separator.
- A single-child group leaves the child's complete shape untouched.
- Scope selectors to direct `.bui-button` children only. Do not modify descendants of arbitrary child content.
- Use CSS logical properties so RTL mirrors the visual seam and corners while the DOM and keyboard order stay the same.
- Child Button appearance, size, shape, pressed, disabled and focus-visible styling remain owned by Button. Forced-colors uses the existing system Highlight focus treatment. No new global token family or JS is needed.

## Fluent mapping and deliberate Bluent extension

Fluent 2 provides aligned child-control concepts (Button and related toggle/menu/split patterns); this group is the Bluent composition layer. It makes no claim of a standalone upstream ButtonGroup equivalent or exact upstream pixel/API parity. Danger is an existing Bluent-specific child Button extension. Global token vocabulary remains #418-owned.

## Implementation crosswalk

| Contract | Implementation |
|---|---|
| Group semantics and attributes | Root `role="group"`, `AdditionalAttributes`, inherited `Id`/`Class`/`Style` |
| Child order and native focus | `@ChildContent` rendered directly; no JS or group keyboard handler |
| Grouped edges | Direct-child rules in `src/Bluent.UI/Styles/Components/_button-group.scss` |
| Split behavior | Existing Button split branch and direct Popover trigger; group does not duplicate its behavior |
| Interactive examples | `src/Bluent.UI.Demo.Pages/Pages/Components/ButtonGroups.razor` |
| Renderer tests | `tests/RegexSampleGeneratorTest/ButtonGroupRenderSemanticsTests.cs` |

## Acceptance evidence boundary

Release verification is recorded separately from design and accessibility acceptance. Local Chrome/Edge runtime across WebAssembly and production-published InteractiveServer is now **96/96 assertions** (24/24 in each cell), with keyboard interaction, RTL, 320px containment, browser-emulated forced-colors and runtime/console checks retained as JSON plus PNG captures. This is not a reviewed pixel-diff baseline, native OS High Contrast result or spoken assistive-technology acceptance. Exact-head hosted CI has completed successfully: 56/56 PR checks, including 32/32 Compatibility Browser jobs. Native OS High Contrast and spoken assistive-technology acceptance remain unverified; no screenshot-diff baseline is claimed. These are explicit evidence boundaries, not blockers to the delegated design acceptance or moving this task to Review. The Lab platform acceptance in #421 is an independent prerequisite; it does not accept ButtonGroup on behalf of its own issue.