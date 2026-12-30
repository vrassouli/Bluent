# HierarchyItemBrowser — design and API contract (#539)

**Status:** AI-authored engineering design draft; implementation and focused HtmlRenderer coverage are in progress. This record is not a human designer sign-off, native assistive-technology result or pixel-diff certification.

## Authoritative editable design

Owned Penpot file: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.

Page: `123 · HierarchyItemBrowser · #539` (`0d7c2902-eb0f-8016-8009-1dc124ea528a`).

| Board | ID | Scope |
| --- | --- | --- |
| 01 · Anatomy and API · file-browser composition | `0d7c2902-eb0f-8016-8009-1dc12502e980` | Browser shell, navigation history, breadcrumb, location tree, file/folder list, selected item, name editor and callback-gated operations. |
| 02 · States, themes, RTL and responsive | `0d7c2902-eb0f-8016-8009-1dc1b01824ac` | Light/Dark, selected/focus/unavailable states, Persian RTL path and 360px narrow viewport. |
| 03 · Keyboard, accessibility and lifecycle | `0d7c2902-eb0f-8016-8009-1dc1b412e861` | Tree/list/host ownership, keyboard expectations, accessible names, empty states, lifecycle and provider boundary. |

The boards are editable engineering artifacts in the owned design file. They describe the intended wrapper composition and reuse the existing hierarchy tree, List, Button, field and selection primitives. They do not authorize a new global token or claim independent design approval.

## Product decisions and responsibility boundaries

1. `HierarchyItemBrowser` is the public, consumer-facing file-browser composition. `HierarchyTreeBrowser` remains a separate location navigation primitive owned by #491.
2. The browser owns path navigation, breadcrumb derivation, Back/Forward history, filename proposal, current-path list composition and transient selection.
3. The nested `HierarchyTreeBrowser` owns `tree`, `treeitem` and `group` semantics, expansion, roving focus and directional arrow-key behavior. The parent must not attach a second tree keyboard handler or reinterpret the tree's ARIA state.
4. Current-path `ItemsList` uses `SelectionMode.None`; each item name uses Bluent Button with native button semantics. Native Tab/Enter/Space behavior is used, not a bespoke grid/listbox interaction model. A folder-button click with `detail=0` (the event expected from native keyboard activation) opens the folder; a mouse single click does not navigate.
5. Selection highlight and keyboard focus are different states. Do not derive focus from selected item or infer `aria-selected` for the file rows.
6. `GetHierarchyItems(null)` requests roots; a slash-separated path requests children. Normalize slash and backslash input to `/` for browser path state and emitted callbacks. Sibling names must be unique in a parent because this contract has no stable key.
7. `MustExist` uses ordinal case-insensitive comparison in both modes. Existing mode requires a match; create-name mode rejects a collision. Case-only variants therefore cannot be treated as distinct names by validation.
8. Create, Rename and Delete are opt-in callback affordances. Callback presence controls whether the corresponding action is rendered. The consumer remains responsible for authorization, persistence, transactionality, error reporting and data ownership.
9. The component refreshes its current-path provider after a callback completes. Provider exceptions are not converted into a component-owned error surface; the host's error boundary/reporting policy remains authoritative.
10. No paging, cancellation, virtualization, search/filter, DnD, built-in storage, permission engine, new JavaScript module, global token or package dependency is introduced.

## Public API preservation and additions

Preserve the existing public parameters, callbacks, cascaded Dialog integration, item types and `RefreshAsync()` method. The task adds string parameters only for localizing control/region/editor names:

- `BackButtonTitle`, `ForwardButtonTitle`, `UpButtonTitle`
- `RenameButtonTitle`, `DeleteButtonTitle`
- `NavigationTreeTitle`, `PathNavigationTitle`, `ItemsListTitle`
- `NewItemNameLabel`, `RenameItemNameLabel`

Existing defaults remain: `EmptyMessage="Nothing to display."`, `LabelTitle="Item:"`, `SelectButtonTitle="Select"`, `CancelButtonTitle="Cancel"`, `CreateButtonTitle="New"`, `RootTitle="Root"`; the new labels default to concise English names. `MustExist` defaults false; `HideCancel` defaults false; `DefaultFileName` defaults null. Icons keep the existing Folder, FolderOpen and Document defaults.

Do not change `HierarchyItem`, `HierarchyRootItem`, `HierarchyPathSelection`, `HierarchyItemSelection` or `ReadHierarchyItemsDelegate`. `AdditionalAttributes` continues to apply at the browser root; nested regions have their own localized labels.

## Interaction/state matrix

| Area/state | Expected behavior |
| --- | --- |
| Root path | Provider receives null; breadcrumb begins with `RootTitle`; Up is disabled. |
| Nested path | Provider receives slash-separated path; breadcrumb reflects every segment. |
| Back / Forward | History moves between previously visited paths; a fresh user navigation clears the forward stack. |
| Up / breadcrumb segment | Navigates to the parent or selected ancestor; selecting root passes null to the provider. |
| Empty current path | Localized empty message is rendered as a polite status. |
| Item single click | Updates transient filename selection; does not open a folder. |
| Folder double click | Navigates into the folder path. |
| Folder native activation | Enter / Space-generated button click opens the folder path. |
| File double click | Selects and confirms the file. |
| MustExist true | Select enabled only when the name exists in the current collection, ignoring case. |
| MustExist false | Select enabled only when the name is not present in the current collection, ignoring case. |
| Create callback absent | New folder affordance is omitted. |
| Rename/Delete callback absent | Corresponding row action is omitted. |
| Callback completes | Current path is refreshed from the consumer provider. |
| RTL / narrow viewport | Logical layout adapts; path/data order remains intact; toolbar and footer wrap and content can shrink. |
| Light/Dark/forced colors | Reuse shared Bluent semantic component styles and focus/contrast treatment. |
| Reduced motion | No animation is required for navigation or selection. |

## Review evidence and limits

- Focused renderer tests verify MustExist case behavior, unique-name acceptance, optional action visibility, accessible labels, forwarded RTL/data attributes and empty-state announcement.
- Release builds verify the Utilities library and showcase project.
- These checks do not replace browser interaction, published InteractiveServer runtime, visual screenshot comparison, native Windows forced-colors, physical touch or spoken screen-reader tests. The evidence README records what is run and what remains unverified.
