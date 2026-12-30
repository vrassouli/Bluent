# HierarchyTreeBrowser — design and API contract (#491)

**Status:** PR #653 merged into the unreleased `bluent-v3` branch on 2026-12-14. These editable boards remain AI-authored engineering design drafts, not an independent human designer signature or pixel-diff certification.

## Authoritative design

Owned Penpot file: **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`).

Page: `99 · HierarchyTreeBrowser · #491` (`cc9c0965-9d7a-8047-8009-186647e86c5e`).

| Board | ID | Scope |
| --- | --- | --- |
| 01 · Anatomy and API | `cc9c0965-9d7a-8047-8009-18674436d54f` | Named root, container/leaf rows, selection, anatomy and #491/#539 ownership. |
| 02 · RTL, themes and responsive | `cc9c0965-9d7a-8047-8009-18674684d9e6` | LTR/RTL indentation, light/dark, focus and high-contrast states. |
| 03 · Keyboard and accessibility | `cc9c0965-9d7a-8047-8009-186748995d11` | Tree-owned keyboard model, ARIA ownership and provider/disposal lifecycle. |

The boards were created as editable design-system content and exported for engineering inspection. They describe the intended wrapper composition and reuse the Tree component for actual semantics and keyboard behavior. The page is issue-specific; it does not change the shared Tree design or add new global tokens.

## Product decisions

1. `HierarchyTreeBrowser` is the sole public browser-level UI owner in this issue. `HierarchyTreeItem` remains an exported CLR type for compatibility but is an internal recursive renderer; do not make it an independently consumer-authored row API.
2. `HierarchyItemBrowser` remains a separate utility under #539. No broad refactor of that component is included here.
3. `Tree` owns the root `role="tree"`, accessible-name enforcement, treeitem/group roles, focus, keyboard, direction-aware Left/Right navigation, forced-colors focus and reduced-motion behavior. Hierarchy does not add a competing listener or JS module.
4. Forward `AdditionalAttributes` to the actual Tree root so consumers can supply `aria-label`, `aria-labelledby` and `data-*`. Tree remains the authority for structural `role`, `tabindex`, `id`, class and style; its root-attribute filter blocks conflicting overrides.
5. Keep root/container and leaf visual states distinct. Selection highlight is not focus. No checkbox selection or `aria-selected` is added.
6. `ItemOptions` is presentational metadata only. Interactive descendants are prohibited inside TreeItem because they conflict with the tree's single focus/keyboard owner.
7. Provider path and models are application-owned. `null` requests roots; a slash-separated path requests children. Sibling names must be unique within each parent because the current API has no stable key parameter.
8. The provider has no paging/cancellation/virtualization, loading/error slots or built-in search. Do not claim those behaviors.
9. Refresh is explicit through the existing `RefreshAsync()` API and marshals its work onto the component dispatcher. Concurrent/late child-load results must not overwrite a newer request or mutate a disposed renderer.
10. No new public consumer parameters, methods, events, JS interop, CSS component bundle, global design tokens or package dependencies are approved by this issue.

## API preservation checklist

- Keep direct public parameters: `GetHierarchyItems`, `ItemIcon`, `ItemOptions`, `OnItemDeselected`, `OnItemSelected`, `OnPathSelected`, `RootItemExpandedIcon`, `RootItemIcon`, `RootOnly`.
- Keep declared public methods: `AddItem(HierarchyTreeItem)`, `IsSelected(HierarchyTreeItem)`, `OnItemClicked(HierarchyTreeItem)`, `RefreshAsync()`, `RemoveItem(HierarchyTreeItem)`.
- Preserve inherited `BluentComponentBase` API and unmatched-attribute behavior.
- Preserve `ReadHierarchyItemsDelegate(string? path) -> ValueTask<List<HierarchyItem>>`, `HierarchyItem.Name/Data`, `HierarchyRootItem`, `HierarchyPathSelection.Path`, and `HierarchyItemSelection.FullPath`.
- Do not change the `HierarchyTreeItem` exported type or its CLR signatures in this task. Its public `Item`/`Options` parameters and `TreeBrowser`/`ParentItem` cascades are recursive composition wiring.

## Visual and interaction states

| State | Expected behavior |
| --- | --- |
| Root/container collapsed | TreeItem branch, collapsed disclosure, root icon. |
| Root/container expanded | Tree loads children using the full path; expanded icon and `aria-expanded=true`. |
| Leaf | TreeItem without expand/collapse disclosure state; leaf icon. |
| Selected leaf | Existing hierarchy selection styling; must not be confused with keyboard focus. |
| Keyboard focus | Shared Tree focus-visible treatment; never derived from selection. |
| `RootOnly=true` | Display only `HierarchyRootItem` records at the current collection level. |
| RTL | Logical tree indentation and Tree-owned physical arrow mapping adapt to host direction. |
| Dark / forced colors | Inherit Tree theme and system-color behavior; no new component-specific palette. |
| Narrow viewport | Host constrains the tree viewport; hierarchy rows may truncate without imposing horizontal page overflow. |
| Refresh during pending provider call | Only the latest live request may commit child data. A disposed renderer ignores late provider responses. |

## Review evidence and limits

The focused HtmlRenderer suite covers root-name forwarding/structural-attribute protection, branch and leaf semantics, `ItemOptions` presentational composition, and the existing public parameter/method surface. Those tests are not a substitute for browser pointer/keyboard interaction, computed accessibility tree, responsive screenshots, native OS contrast or spoken screen-reader testing. See the evidence README for results and unrun gates.
