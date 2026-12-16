# TreeItem — design and API contract (#520)

> Design source: Bluent v3 Design System, Penpot file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 110 · TreeItem anatomy, states & ownership · #520 (9496bca2-43d8-8054-8009-1aaf5613399d). Three editable engineering boards are recorded below. The proposal is AI-authored for delegated technical review; it is not an independent human designer signature or pixel-diff certification.

## Ownership decision

TreeItem is a public child component designed independently as a row primitive, but it is valid only within a Tree. Tree remains the sole composite owner of the root tree semantics, accessible name, focus and keyboard model, visible-node sequence, hierarchy position metadata and shared DnD context.

TreeItem owns row composition, default title / item template, optional icons, branch disclosure presentation, nested-child registration, Href / Target, expansion/check state callback paths and DnD row presentation.

The issue does not create a second standalone tree control, independent treeitem keyboard handler, new selection model, async provider, built-in virtualization, density API or public parameter. Preserve the direct public API and defaults pinned by #477.

## Editable Penpot boards

| Board | Node ID | Contract |
|---|---|---|
| Anatomy and API ownership | 9496bca2-43d8-8054-8009-1aaf563c8dd7 | Tree / TreeItem composition, sample branch row, ownership split, semantic boundaries. |
| States, themes and responsive | 9496bca2-43d8-8054-8009-1aaf57a48730 | Branch / leaf, collapsed / expanded, focus-visible, checkbox states, templates/links, Light / Dark, RTL and reflow. |
| Keyboard, ARIA and lifecycle | 9496bca2-43d8-8054-8009-1aaf9f4e158c | Key ownership, role/name/state model, registration/disposal, RTL and DnD safety. |

The native editable row component variant container is 9496bca2-43d8-8054-8009-1aafadd70f66; variants are Rest, Hover, Focus-visible and Checked. These are design specimens, not proof that each state was observed in a browser.

## API invariant

Keep every current direct TreeItem parameter and type: Title, Icon, ExpandedIcon, Expanded, DisableCheckBox, ExpandedChanged, IsChecked, IsCheckedChanged, OnClick, Data, Href, Target, DragData, ChildContent, ItemTemplate, Expandable. Tree, DndContext and ParentItem remain cascades. Items remains the read-only registration view.

No API additions are necessary for this task. Any future selected-node model, async child loading, virtualized tree adapter or density/size input needs its own design and maintainer-approved issue.

## Semantic rules

- Tree is the named role=tree; each row is role=treeitem; nested rows live in role=group.
- Tree assigns tabindex, aria-level, aria-posinset and aria-setsize.
- Only branches expose aria-expanded; leaves omit it.
- aria-checked exists only for the existing parent-owned checkbox modes and reflects effective tri-state state.
- Do not infer aria-selected from focus or IsChecked.
- The visual expander and checkbox indicator are not additional Tab stops / AT controls.
- Preserve native anchor behavior through Href / Target; ItemTemplate is presentational and has no interactive descendants.
- Tree exclusively owns keyboard navigation including RTL-aware horizontal movement.

## State and layout matrix

The design and dedicated showcase include branch and leaf rows; expanded and collapsed states; rest, hover and focus-visible; checked, unchecked, mixed and disabled checkbox presentation where the existing parent mode allows it; native link and default/template content; drag/drop target and insert-after; Light/Dark/brand/forced-colors intent; LTR and Persian RTL; and narrow reflow.

Keep the current 36px row target. Do not introduce a public compact/density parameter based on the 28px exploratory specimen. Use logical layout properties and preserve DOM order in RTL.

## Acceptance review

AI-performed review must compare the implemented showcase, docs and shared Tree behavior to these editable boards; verify API/CLR compatibility; run focused rendering tests and the solution gates; and test real Chrome/Edge WebAssembly and production-published InteractiveServer where available. Browser emulation is not native Windows Contrast Themes, AX snapshots are not spoken screen-reader evidence, and screenshots are not pixel-diff approval. Record any unperformed native AT / device checks explicitly.
