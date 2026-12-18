# MenuItemGroup — source/API/asset inventory (#527)

**Audit scope:** complete source/API, live-demo and inherited-behavior coverage for Issue #527, reconciled against the task branch.

## Public component surface

| Member | Kind | Type | Required/default | Notes |
| --- | --- | --- | --- | --- |
| `Title` | Direct parameter | `string` | Required; `EditorRequired` | Visible group heading and accessible-name source. |
| `ChildContent` | Direct parameter | `RenderFragment?` | Optional; null by default | Consumer-supplied MenuItem composition. |
| `Id` | Inherited | `string` | Caller id or generated identity | Group root and derived title id. |
| `Class` | Inherited | `string?` | Optional | Composed with `item-group`. |
| `Style` | Inherited | `string?` | Optional | Applied to root wrapper. |
| `AdditionalAttributes` | Inherited capture | `Dictionary<string, object>?` | Optional | Safe unmatched attributes only; conflicting overrides filtered. |
| Tooltip family | Inherited | Base component members | Existing defaults | No new group-specific Tooltip behavior or focus stop. |

No other direct component parameters or methods are introduced.

## Render and dependency inventory

| Asset | Present? | Owner / decision |
| --- | --- | --- |
| Razor component | Yes | `MenuItemGroup.razor`, one root structural group. |
| Code-behind | Yes | `MenuItemGroup.razor.cs`, direct API and attribute filtering. |
| Sass | Existing only | `_menu-list.scss`, existing `.item-group > .title`; no new CSS rule/token required. |
| JavaScript / TypeScript | No | MenuList/Popover own navigation and popup mechanics. |
| Localization resources | No | Consumer supplies localized Title. |
| Enums / services / DI | No | None introduced. |
| Package references | No | None introduced. |
| Images / icons / static assets | No | Group title is text and children are consumer-owned. |
| Demo | Yes | `Menus.razor`, English multi-group and Persian RTL compositions. |
| Focused tests | Yes | `MenuItemGroupRenderSemanticsTests.cs`. |
## Feature / API-to-demo coverage checklist

This checklist covers every MenuItemGroup-owned public feature. Inherited base APIs are explicitly separated from group-specific behavior so the component does not claim ownership of Tooltip, focus, item state or menu navigation.

| Feature / API | Live demo coverage | Automated / source proof | Result |
| --- | --- | --- | --- |
| Required Title | Four visible headings: Document, Organize, اسناد, اشتراک‌گذاری. | Renderer verifies visible title and aria-labelledby; browser AX tree computes Document as the group name. | Covered |
| Optional ChildContent | Multiple MenuItem children in each English/Persian group. | Renderer verifies children stay inside the group and accepts omitted/null content. Browser verifies child counts and DOM order. | Covered |
| Empty optional content | Not shown as a recommended interaction; an empty command category has no useful menu task. | MenuItemGroupSupportsAnEmptyOptionalChildFragment. | Covered by test; intentionally not a live demo |
| Inherited Id, Class, Style | Primary group supplies stable id, custom Class and inline Style. | Renderer checks consumer identity/class/style resolution. | Covered |
| Safe AdditionalAttributes | data-testid on groups; dir=rtl and lang=fa on Persian groups. | Renderer verifies safe data-*, dir, lang, title and aria-describedby forwarding and rejects semantic/focus/event overrides. | Covered |
| Inherited Tooltip-family API | No group-specific tooltip behavior; wrapper is not an independent focus stop. Interactive child items remain the meaningful action/tooltip targets. | API/source audit confirms inherited base contract is unchanged. | Inherited unchanged; intentionally not duplicated as a group feature |
| Group semantics / accessible name | English and Persian groups render with visible titles. | Renderer and browser AX tree verify role=group and title IDREF. | Covered |
| Keyboard and focus ownership | Menu opens with focus on a command; ArrowDown crosses group boundary; Tab exits and Escape restores trigger focus. | Real browser probe verifies descendants remain in MenuList order and the group is never focused. | Covered; MenuList/Popover own shared behavior |
| RTL / language | Persian group headings and commands with dir=rtl and lang=fa. | Browser verifies computed RTL direction, names and child counts. | Covered |
| Light / Dark | Existing group-title style shown in both themes. | Browser verifies heading typography and theme-aware foreground; screenshots retained. | Covered |
| Forced colors | Menu/group shown under browser forced-colors emulation. | Screenshot/style checks retained. Native Windows Contrast Themes are not claimed. | Browser-emulated; native OS check remains a disclosed limit |
| Responsive | Groups shown inside the live Menu surface. | Browser verifies containment at 390px and 320px in WASM and production InteractiveServer. | Covered |
| Focus-visible | No group focus style or tab stop; descendant MenuItem retains ownership. | Keyboard traversal confirms active element is a menuitem, not the wrapper. | No group-owned focus state; child behavior remains with MenuItem |
| Reduced motion | No group animation or transition exists. | Source/style ownership audit confirms no group-owned motion asset or transition. | Not applicable; no group motion to reduce |

**Coverage outcome:** 100% of MenuItemGroup-owned direct API and applicable component behavior is mapped to a live demo, automated test, or explicit reason why a separate demo would be misleading. Inherited base behavior and MenuItem/MenuList/Popover ownership are not misrepresented as group-specific features.
