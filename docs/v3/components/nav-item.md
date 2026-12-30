# NavItem — Bluent v3 implementation record (#518)

> **Implemented and merged:** PR [#678](https://github.com/vrassouli/Bluent/pull/678) merged into `bluent-v3` on 2026-12-16; Issue #518 is closed and Project #5 Status is `Done`. This is unreleased v3 integration; the existing [2.x NavList reference](../../components/nav-list.md) remains authoritative for released consumers.

## Identity and ownership

| Field | Value |
|---|---|
| Package / namespace | `Bluent.UI` / `Bluent.UI.Components` |
| Source | `src/Bluent.UI/Components/NavListComponent/NavItem.razor(.cs)` |
| Styles | `src/Bluent.UI/Styles/Components/_nav-list.scss` (shared family stylesheet) |
| Parent | [NavList #466](nav-list.md) |
| Demo | `/components/nav-lists`, `src/Bluent.UI.Demo.Pages/Pages/Components/NavLists.razor` |
| InteractiveServer fixture | `/compatibility/nav-item-server`, `src/Bluent.UI.Demo.SSR/Components/Pages/NavItemInteractiveServerProbe.razor` |
| InteractiveWebAssembly fixture | `/compatibility/nav-item-wasm`, `src/Bluent.UI.Demo.Interactive.Client/Pages/NavItemWebAssemblyProbe.razor` |
| Shared browser probe | `src/Bluent.UI.Demo.Pages/Pages/Components/NavItemInteractionProbe.razor` |
| Focused tests | `tests/RegexSampleGeneratorTest/NavItemComponentTests.cs`; `NavListRenderSemanticsTests.cs` |
| Design/API contract | [NavItem design and API contract](../design/NAVITEM-DESIGN-AND-API-CONTRACT.md) |
| API and asset inventory | [NavItem API and asset inventory](../design/NAVITEM-API-ASSET-INVENTORY.md) |
| Evidence | [Issue #518 evidence](../quality/evidence/issue-518/README.md) |

NavItem owns the row-level route, disabled, disclosure and visual state. NavList owns the named `nav` landmark, list root, navigation-wide focus boundary and Escape handling. Drawer owns its overlay, modal containment, outside dismissal and restoration. NavigationManager remains the current-route authority. Do not duplicate these parent/shared responsibilities in NavItem.

## Traceability to legacy finding #411

The original [#411 NavItem finding](https://github.com/vrassouli/Bluent/issues/411) identified an expandable clickable `div` without native keyboard operation or `aria-expanded`. The owning parent component issue [#466](https://github.com/vrassouli/Bluent/issues/466) implemented the separate native disclosure button with an accessible name and `aria-expanded` / `aria-controls`, then merged that work through [PR #619](https://github.com/vrassouli/Bluent/pull/619). That keyboard/semantics fix belongs to NavList's parent-child composition and is not reimplemented by #518. This issue preserves the sibling route-anchor/disclosure-control architecture and addresses the independent item-level route state and visual states.

## Source-backed public API

The direct public parameters are unchanged:

| Parameter | CLR type | Default / requirement | Behavior |
|---|---|---|---|
| `Text` | `string` | Required (`EditorRequired`) | Visible item label and disclosure name. |
| `Icon` | `IconDefinition?` | Required (`EditorRequired`) | Leading icon; the optional filled glyph is used for the current/active visual treatment when supplied. |
| `Href` | `string?` | `null` | A non-empty destination renders a native anchor. |
| `Match` | `NavLinkMatch` | `Prefix` | Determines route match using the current NavigationManager URI. |
| `ChildContent` | `RenderFragment?` | `null` | Nested NavItem collection; its presence makes the item expandable. |
| `Options` | `RenderFragment?` | `null` | Optional sibling action region. |
| `Expanded` | `bool` | `false` | Controlled expansion state. |
| `ExpandedChanged` | `EventCallback<bool>` | default callback | Receives the requested next expansion value. |
| `AutoCloseDrawer` | `bool` | `true` | Retains existing close-on-route behavior when hosted by Drawer. |

Common `Id`, `Class`, `Style`, `AdditionalAttributes` and Tooltip behavior are inherited from the Bluent component base. `disabled` is a native unmatched boolean HTML attribute, **not** a new NavItem parameter. There is no NavItem `Size`, `Density`, `Appearance` or `Orientation` parameter; compact presentation remains owned by NavList.

## DOM and interaction contract

- A leaf destination remains a native `<a href>` inside a semantic `<li>`. The current enabled destination exposes `aria-current="page"`.
- A non-link expandable item uses a native disclosure `<button type="button">` with a meaningful accessible name, `aria-expanded` and `aria-controls` referencing its nested list.
- An expandable item with its own destination keeps the route anchor and disclosure button as **sibling** controls. Nested links are never wrapped by a parent anchor or button.
- `Options` renders in a sibling action region, outside the route/disclosure control. Consumers are responsible for naming and behavior of supplied actions.
- Disabled routes do not render an active `href`; they render non-interactive text with disabled semantics. A disabled destination is never styled as the current route and does not make an ancestor appear to have an active descendant.
- Native Tab / Shift+Tab order is retained. Enter activates an anchor or disclosure button; Space activates a native disclosure button. NavItem does not add roving tabindex, arrow navigation, typeahead, `menu` / `menuitem` roles or a private focus manager.
- Escape, focus-leave collapse, and nested group focus restoration remain owned by the parent NavList. Drawer remains the owner of modal focus and dismissal.

## Visual states and responsive behavior

The current enabled route has a subtle semantic brand background (`colorBrandBackground2`), brand foreground (`colorBrandForeground2`) and a persistent inset brand stroke (`colorBrandStroke1`). Hover and pressed use the corresponding semantic `...Hover` and `...Pressed` tokens. Keyboard focus is a separate visible focus outline; it is not represented by the current-route fill. Disabled rows suppress hover/pressed treatment and use the disabled foreground token.

The shared family stylesheet uses logical layout for RTL, wraps long/localized labels rather than clipping them at narrow widths, supports the existing light/dark/brand theme tokens, maps current-route emphasis to system colors in forced-colors mode, and reduces transitions when `prefers-reduced-motion: reduce` is active. Density and compact presentation are not NavItem-owned. Validate long labels and narrow layouts with the host NavList; do not infer browser reflow from static rendering alone.

## Demo and migration

The existing `/components/nav-lists` showcase includes a dedicated **NavItem visual states** section with current, regular and disabled destinations plus a disabled current-route child. It also demonstrates nesting, sibling Options, compact parent presentation, Persian RTL and Drawer composition. Two dedicated browser fixtures exercise the shared NavItem interaction probe in production-published InteractiveServer and InteractiveWebAssembly render modes: `/compatibility/nav-item-server` and `/compatibility/nav-item-wasm`. The fixture supports LTR/RTL switching and exposes the live disclosure state for browser automation.

Issue #518 introduces no CLR public API addition/removal and no package or JavaScript dependency. The task corrects route-state recomputation when `Match` changes or `Href` is cleared and aligns the current/disabled styling with the editable design proposal. Existing 2.x source, documentation, assets and packages are unchanged. See [migration M85](../design/MIGRATION-IMPACT-LEDGER.md).

## Verification status

The current local checkpoint and its evidence boundaries are recorded in [the #518 evidence log](../quality/evidence/issue-518/README.md). HtmlRenderer assertions, Sass compilation, browser runtime, visual parity, native OS contrast and spoken assistive-technology tests are distinct forms of evidence; do not claim the latter from source or static rendering alone.
