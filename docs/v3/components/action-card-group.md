# ActionCardGroup — Bluent v3 implementation record (#525)

> **Standalone v3 component contract; unreleased.** This page records the independent public surface, composition boundary, demo and verification scope for Issue [#525](https://github.com/vrassouli/Bluent/issues/525). Existing 2.x documentation and package behavior remain authoritative for released consumers.

## Identity and maturity

| Field | Verified value |
|---|---|
| Family | ActionCard / ActionCardGroup |
| Issue | [#525](https://github.com/vrassouli/Bluent/issues/525) |
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Source | `src/Bluent.UI/Components/ActionCardComponent/ActionCardGroup.razor(.cs)` |
| Style | `src/Bluent.UI/Styles/Components/_action-card-group.scss` |
| Demo | `/components/action-card-groups` |
| Production compatibility route | `/compatibility/action-card-groups-server` |
| Focused tests | `tests/RegexSampleGeneratorTest/ActionCardGroupRenderSemanticsTests.cs` |
| Design | Owned Penpot file **Bluent v3 Design System**, page **116 · ActionCardGroup Fluent layout & responsive contract · #525** |
| Maturity | Independent documentation, demo and renderer/runtime contract; unreleased v3 |

## Public API

ActionCardGroup declares exactly one direct parameter:

| Parameter | Type | Default | Contract |
|---|---|---|---|
| `ChildContent` | `RenderFragment?` | `null` | Renders the child composition in DOM order. |

Inherited members come from `BluentUiComponentBase` / `BluentComponentBase`:

- `Id`, `Class`, `Style`, `AdditionalAttributes`.
- `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, and `DisplayTooltipArrow`.

The component does not define an Orientation, Gap, Size, Density, Selection, Disabled, keyboard-navigation or focus-management parameter. Do not infer such APIs from family styling or the parent Card component.

## Semantics and ownership

The root is a `div[role="group"]`. The component owns the role and filters a caller-supplied `role` attribute, while supported caller ARIA/data attributes pass through. Supply `aria-label` or `aria-labelledby` to give the group an accessible name.

ActionCardGroup is a structural composition boundary only:

- It does not become a click target or receive an extra Tab stop.
- It does not implement radio, listbox, toolbar, menu, selection, roving-focus, arrow-key, focus-trap or exclusive-expansion behavior.
- It does not change the native button/link/disclosure behavior of each ActionCard.
- DOM order remains the keyboard order. HeaderAction, primary action/navigation, disclosure and panel descendants remain separate native controls according to the ActionCard contract.
- Interactive descendants belong in a static/composite group. Do not nest controls inside another active button/link/whole-card control.

The parent group does not own content lifecycle, disabled state, route matching or callbacks of any child. Those remain with the child ActionCard and its consumer.

## Layout and visual contract

The current component-owned stylesheet establishes a vertical seamless stack. The group provides the shared outer boundary, radius, surface, foreground and elevation. Direct child ActionCards remove their independent outer radius/shadow and use separators between adjacent items. This is not an orientation API and is not a generic layout container.

The component consumes existing semantic neutral surface/stroke and typography tokens. It introduces no global token. Child ActionCard owns its header wrapping at 480px and its own control-level focus, forced-colors and reduced-motion behavior. RTL follows surrounding writing direction; the component does not reverse DOM or Tab order.

The group currently uses `overflow: clip`. Acceptance must verify in a real browser that child focus indicators remain fully visible at the first and last items and at narrow widths. Do not describe this property as focus-safe without the recorded runtime check.

## Verified usage

The independent showcase is `/components/action-card-groups`. It covers multiple cards in one named group, native link with independent disclosure, native button action and controlled expansion, independent HeaderAction button, caller data attributes and accessible group name, and Persian content inside `dir="rtl"` / `lang="fa-IR"`.

The family showcase `/components/action-cards` remains the broader ActionCard family reference. Its earlier tests/browser matrix are not a substitute for independent #525 acceptance.

## Migration impact

No public CLR API is added or changed. Migration impact is additive discoverability, a dedicated consumer demo, focused tests and independent documentation. Consumers do not need to change existing ActionCardGroup markup. Existing 2.x source, documentation, static assets, packages and stable releases are untouched.

## Validation

Record exact commands and evidence for focused renderer tests, UI and Demo.Pages Release builds, Sass build, docs/Skill/Markdown contract checks, full Release solution build/test, Chrome/Edge × WebAssembly/production InteractiveServer browser checks, 320px and desktop LTR/RTL, reduced-motion and browser-emulated forced-colors, and issue-specific Penpot-to-runtime mapping.

Browser emulation is not native Windows Contrast Themes or spoken Narrator/NVDA/VoiceOver acceptance. HTML renderer output is not runtime or visual proof. Do not claim pixel-diff parity, WCAG certification or native assistive-technology results unless those checks were actually performed.
