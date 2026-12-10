# NavList / NavItem — public API and asset inventory (#466)

> Source audit for the isolated v3 task branch. The current 2.x public reference remains authoritative for released consumers.

## Public component types

| Type | Source | Direct parameters | Inherited surface |
|---|---|---|---|
| `NavList` | `src/Bluent.UI/Components/NavListComponent/NavList.razor(.cs)` | `ChildContent : RenderFragment?`; `Compact : bool`; `CollapsedWidth : string` (default `44px`) | Common Bluent component identity, class/style, unmatched attributes and Tooltip members |
| `NavItem` | `src/Bluent.UI/Components/NavListComponent/NavItem.razor(.cs)` | `Text : string`; `Icon : IconDefinition?`; `Href : string?`; `Match : NavLinkMatch`; `ChildContent : RenderFragment?`; `Options : RenderFragment?`; `Expanded : bool`; `ExpandedChanged : EventCallback<bool>`; `AutoCloseDrawer : bool` (default `true`) | Common Bluent component identity, class/style, unmatched attributes and Tooltip members |

No new public direct parameter, enum, callback, service or package is introduced by #466.

## Existing behavior / event inventory

| Surface | Source-backed contract |
|---|---|
| Route state | `NavigationManager.LocationChanged` and `UrlMatcher.ShouldMatch` determine current route; the listener is detached during disposal. |
| Expansion | `Expanded` is the current state; `ExpandedChanged` receives the new Boolean state after pointer/native button activation. |
| Route activation | Native `href` navigation; `AutoCloseDrawer` defaults true and preserves the existing optional Drawer close behavior. |
| Optional actions | `Options` is a sibling render fragment for item-level controls. |
| Nested items | `ChildContent` composes nested `NavItem` instances. |
| Display modes | `Compact` and consumer-owned `CollapsedWidth` are the existing NavList display parameters. |
| Icons | Existing `IconDefinition` and Fluent icon assets; no new icon asset or icon API is introduced. |

## v3 rendered DOM contract

- `NavList`: `<nav>` landmark containing a semantic root `<ul class="items">`.
- `NavItem`: `<li>` with an item content container.
- Leaf route: native `<a href>`; the matching route receives `aria-current="page"`.
- Expandable non-route item: native `<button type="button">` with accessible name, `aria-expanded` and `aria-controls` to the nested `<ul>`.
- Expandable route item: native `<a>` and disclosure `<button>` are siblings.
- Nested groups: nested `<ul>` and `<li>`; collapsed submenu is hidden and removed from sequential focus order.
- Item actions: sibling `Options` region; never nested inside the link or disclosure button.
- Disabled route: no active `href`; non-interactive text with disabled semantics.

## Files and assets

| Asset | Path | Purpose |
|---|---|---|
| Root Razor | `src/Bluent.UI/Components/NavListComponent/NavList.razor` | Landmark and list root |
| Root code | `src/Bluent.UI/Components/NavListComponent/NavList.razor.cs` | Parameters, focus boundary, item registry and lifecycle |
| Item Razor | `src/Bluent.UI/Components/NavListComponent/NavItem.razor` | Link/disclosure/list item composition |
| Item code | `src/Bluent.UI/Components/NavListComponent/NavItem.razor.cs` | Route state, expansion, callbacks and focus restoration |
| Component SCSS | `src/Bluent.UI/Styles/Components/_nav-list.scss` | Fluent-aligned states, compact, RTL, forced-colors and reduced-motion styling |
| Compiled CSS | `src/Bluent.UI/Styles/Components/components.css`; `src/Bluent.UI/wwwroot/bluent.ui.components.min.css` | Existing build-generated bundles |
| JS helper | `src/Bluent.UI.Scripts/src/NavList/NavListKeyboard.ts` | Host-contained focus query only |
| JS interop | `src/Bluent.UI/Interops/NavListKeyboardInterop.cs` | Lazy module import and disposal |
| JS bundle entry | `src/Bluent.UI.Scripts/src/index.ts` | ESM export registration |
| Demo | `src/Bluent.UI.Demo.Pages/Pages/Components/NavLists.razor` | `/components/nav-lists` showcase |
| Renderer tests | `tests/RegexSampleGeneratorTest/NavListRenderSemanticsTests.cs` | Source-backed render/API regression suite |

## Existing shared owners — not duplicated

- `NavigationManager` remains route-state authority.
- `Drawer` remains overlay, dismissal and focus-containment owner.
- Shared Bluent base remains Tooltip and component identity owner; the `Id` is attached to the primary focusable link/button so Tooltip focus behavior continues to work.
- Browser-native anchors and buttons remain navigation and activation owners.
- No new global listener, generic keyboard manager, popup, portal or overlay is added.

## Lifecycle contract

`NavList` explicitly implements `IAsyncDisposable` so its root-scoped native Escape listener, .NET callback reference and imported JS module are released with the component. The implementation is explicit-interface based: it adds no new public `DisposeAsync` method or component parameter. The current compiled CLR snapshot records declared methods and members but does not serialize interface lists; this lifecycle interface is therefore documented here as an additive implementation capability rather than silently regenerating the shared inventory baseline.
