# Tree — design and API contract (#477)

Status: DRAFT · delegated engineering proposal
Issue: [#477](https://github.com/vrassouli/Bluent/issues/477)
Epic: #416 · Data & Complex UI · sequence 50/66
Owned design: **Bluent v3 Design System**, Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`

## Penpot source of truth

Page 86 · Tree anatomy, states & behavior contract · #477 · DRAFT
- Page: `f7ee29a8-1f36-8010-8009-15f1b064e376`
- Anatomy / API / semantic ownership: `f7ee29a8-1f36-8010-8009-15f1b0944167`
- Visual states / themes / responsive: `f7ee29a8-1f36-8010-8008-15f1b659f783`
- Keyboard / accessibility / RTL / lifecycle: `f7ee29a8-1f36-8010-8008-15f1bc701137`

All three are editable Penpot boards. Their current marker is DRAFT. No independent human design approval is claimed. The delegated AI design review and final parity decision will be recorded only after implementation and fresh visual inspection.

## Product position

Tree is a hierarchical exploration and action component. It is not a Listbox, NavList, Menu, or DataList. The existing public contract has no selected-item model: focus, item activation/navigation, and tri-state checkbox state remain separate. Do not emit `aria-selected` for a focus change or infer selection from `IsChecked`.

Fluent 2 guidance is the visual and interaction reference. Preserve Bluent-specific checkbox cascade and drag/reorder behavior as explicit extensions rather than pretending they are Fluent selection modes.

## Source-backed v2 API inventory

### Tree
Direct parameters:
- `ChildContent : RenderFragment?`
- `CheckboxMode : TreeCheckboxMode` (`None` by default)
- `CircularCheckboxes : bool`
- `Draggable : bool`
- `Orderable : bool`
- `ToggleSubItemsOnClick : bool` (`true` by default)
- `ToggleCheckStateOnClick : bool`
- `OnClick : EventCallback<TreeItem>`
- `OnItemDrop : EventCallback<DndContext>`
- `OnInsertAfter : EventCallback<DndContext>`
- `CanDrop : Func<object, object, bool>?`
- `CanDrag : Func<object, bool>` (defaults to true)
- `CanReorder : Func<object, bool>` (defaults to true)
- cascading `SharedContext : DndContext?`
- `Items : IReadOnlyList<TreeItem>` (registered root items)

### TreeItem
Direct parameters:
- `Title : string`
- `Icon` / `ExpandedIcon : IconDefinition?`
- `Expanded : bool`, `ExpandedChanged : EventCallback<bool>`
- `DisableCheckBox : bool`
- `IsChecked : bool?`, `IsCheckedChanged : EventCallback<bool?>`
- `OnClick : EventCallback`
- `Data : object?`
- `Href`, `Target : string?`
- `DragData : Func<object>` (defaults to `Data ?? this`)
- `ChildContent`, `ItemTemplate : RenderFragment?`
- `Expandable : bool`
- cascading `Tree`, `DndContext`, `ParentItem`
- `Items : IReadOnlyList<TreeItem>` (registered child items)

Both components inherit `Id`, `Class`, `Style`, `AdditionalAttributes` and tooltip/lifecycle behavior from `BluentUiComponentBase`.

`TreeCheckboxMode` is `None`, `Independent`, `Cascade`, `CascadeDown`, or `CascadeUp`.

## Interaction and semantic contract

### Root and nodes
- Consumer names the root using `aria-label` or `aria-labelledby`; the root owns `role="tree"`.
- Every node is `role="treeitem"`. A branch exposes `aria-expanded`; a leaf omits it.
- Every nested child collection is a `role="group"` within its parent treeitem.
- Every item exposes `aria-level`, `aria-posinset`, and `aria-setsize`.
- Exactly one visible, enabled treeitem participates in the Tab sequence. Focus movement is roving and does not set `aria-selected`.
- When checkbox mode is enabled, the treeitem exposes `aria-checked="true"`, `"false"`, or `"mixed"` using the effective cascade state. The nested visual Checkbox is not a second tab stop and does not create a second accessible checkbox.
- Links retain native `href` and `target`; the treeitem is the roving focus target and Enter activates the link. Item templates are presentational node content; independently interactive descendants are not supported inside a treeitem.

### Keyboard
- ArrowDown / ArrowUp move to the next / previous visible node without wrapping.
- Home / End move to the first / last visible node.
- In LTR, ArrowRight expands a closed branch or moves to its first child; ArrowLeft collapses an open branch or moves to its parent.
- In RTL, physical left/right meanings reverse to follow the visual hierarchy.
- Enter invokes the node's default action (item callback or native link activation).
- Space toggles the effective checkbox state only when `CheckboxMode` is enabled; there is no implicit selection in `CheckboxMode.None`.
- Printable characters use locale-aware prefix matching across visible nodes.
- When `Orderable` is enabled, Alt+ArrowUp / Alt+ArrowDown requests a sibling reorder through the existing `OnInsertAfter` contract. This is a Bluent extension, not an ARIA tree requirement.
- Tab and Shift+Tab leave the composite; they are never trapped.

### Expansion, checkbox and drag/drop
- Existing defaults `ToggleSubItemsOnClick=true` and `ToggleCheckStateOnClick=false` remain unchanged.
- Expander activation is separate from node activation and check toggling.
- Nullable checkbox state and all four cascade variants remain source-compatible.
- Dragging/reordering remains application-owned: Bluent sends source/target data; the consuming app mutates its backing hierarchy.
- A source cannot be dropped onto itself or one of its descendants. Root-level siblings are eligible for insert-after.
- Callback sequencing is awaited and deterministic; cascade-up must complete before the initiating event completes.

## Visual rules

- Default labels wrap; no hidden ellipsis or silent truncation. Consumer templates must retain the full accessible node name.
- Use logical inline spacing and indentation. RTL changes disclosure direction and physical ArrowLeft/ArrowRight navigation without reversing text content.
- Default row target is 36px; compact density is a CSS-only 28px specimen until a separate public density contract is approved.
- Keep hover, focus-visible, checked and drag-over visuals distinct. Focus is an outline, not a selected fill.
- Use existing semantic theme tokens only. Do not create global tokens or silently alter foundation palettes.
- Support Light, Dark, browser forced-colors and reduced-motion behavior without claiming native OS contrast or spoken AT unless actually tested.

## Dynamic data, loading and virtualization boundary

The existing declarative `ChildContent`/`TreeItem` API supports dynamic rendering when the consumer updates its render fragment and stable keys. `Expandable` can advertise a branch before its child fragment is rendered. The current API does **not** define an items provider, an asynchronous child loader, a loading/empty/error presentation contract, or built-in virtualization.

This task does not add an asynchronous child-fragment loader. A future issue must design its loading, cancellation, retry, empty/error, disposal and localization contract against the existing TreeItem composition before implementation.

Virtualization is a distinct open design/implementation boundary: `Virtualize<TItem>` materializes only a window of nodes, while the current component registers only rendered `TreeItem` instances. A virtualized adapter must coordinate the logical visible-node sequence, off-screen keyboard navigation, scroll-to-index and ARIA sibling metadata. Merely nesting a `Virtualize` in `ChildContent` is not sufficient evidence of accessible tree virtualization. No built-in virtualization support may be claimed until that adapter and browser evidence exist.

## Lifecycle and render modes

- Child registrations and DnD subscriptions follow the current cascading parent/context and detach on reparent or disposal.
- Collapse/removal must keep the active item on a visible node and repair focus when the active descendant becomes hidden.
- Async child operations, if present, are cancelled on collapse/replacement/disposal and stale completions cannot render.
- No global keyboard listeners. JS interop attaches only to the owning tree root, detaches idempotently, and tolerates an InteractiveServer disconnect.
- Static SSR renders semantic markup but cannot provide keyboard interaction until interactive. Validate InteractiveWebAssembly and production-published InteractiveServer separately.

## API and migration policy

Do not change the released `docs/components/tree.md` or v2.x behavior as a side effect of v3 work. Any new public parameter or callback must be listed in the API inventory, have focused tests and demo coverage, and receive an `Unreleased` changelog note plus a migration ledger entry. Existing parameters keep their names, types, defaults and callback meaning unless this issue records a justified, separately tested change.

## Known review gates

- The full current public API/source/asset inventory is being completed in `TREE-API-ASSET-INVENTORY.md`.
- Built-in accessible virtualization is not yet implemented or accepted.
- Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver require separately recorded evidence; AX snapshots and browser forced-colors emulation are not substitutes.
- No blanket WCAG certification or pixel-diff certification is implied by this proposal.
