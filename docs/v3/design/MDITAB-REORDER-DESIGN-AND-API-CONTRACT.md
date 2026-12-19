# MdiTabList reordering — design and API contract (#540)

**Scope:** additive MdiTabList extension for unreleased Bluent v3. The #492 MDI base contract remains authoritative for document lifecycle, identity, selection callbacks and shared TabList/Overflow composition.

## Authoritative editable design

- Penpot file: **Bluent v3 Design System** (b64f6665-c9ab-80b5-8008-c4ac99d9d000).
- Page: **101 · MdiTabList reorder contract · #540** (0d7c2902-eb0f-8016-8009-1de839744f52).
- Board 01 · Reorder anatomy & API: 0d7c2902-eb0f-8016-8009-1de839a26ef4.
- Board 02 · Reorder state matrix: 0d7c2902-eb0f-8016-8009-1de8a3e439a1.
- Board 03 · RTL, overflow & accessibility: 0d7c2902-eb0f-8016-8009-1de8a64c54e7.

The page contains 134 editable shapes across workspace anatomy/API, rest/hover/focus/drag/drop/boundary states, Fluent 2 mapping, LTR/RTL, More-menu, narrow reflow, dark theme, forced-colors, status announcement and reduced-motion examples. The drag/drop board is a future interaction exploration, not part of the #540 shipped contract: source-level and browser testing did not establish a reliable native pointer gesture, so the released #540 implementation uses the named Move earlier/later buttons only. The connected Penpot plugin created and read the page. A later regular-browser re-open showed the browser account cannot inspect this file, so a fresh visual export and exact design/code parity check remain pending. This is an AI-authored engineering proposal, not a human designer sign-off or pixel-diff certification.

## Public API

The only #540 public additions are on MdiTabList:

| Member | Type | Default | Contract |
|---|---|---:|---|
| Reorderable | bool | false | Opt-in; false preserves the existing experience. |
| TabOrder | IReadOnlyList<string>? | null | Optional controlled sequence of open document IDs (TabId). |
| TabOrderChanged | EventCallback<IReadOnlyList<string>> | default | Emits one immutable ID snapshot after a committed move. |

Example:

~~~razor
<MdiTabList Reorderable="true" @bind-TabOrder="_documentTabOrder" />
~~~

~~~csharp
private IReadOnlyList<string>? _documentTabOrder;
~~~

The host owns durable persistence/restoration. MDI does not write to local storage, a database or a route. A non-null TabOrder is authoritative: IDs are ranked by first occurrence; unknown IDs do not create tabs; open documents not listed append in original opening sequence. Empty order restores opening sequence. When TabOrder is null, MDI maintains current session order and still emits callback for a host that handles it manually.

## Identity, selection and registration

- TabId is the sole identity for ordering and document selection. Indices are derived from the current collection and never persisted.
- A move synchronizes the open-document collection and shared TabList Tab / TabListTabItem registration lists using existing Tab.Data identity.
- Shared TabList receives no new public parameter or method. Coordination is internal and generic over Data identity; it does not know about MDI.
- Selected TabId and document component instance survive a move. Reorder does not call OnActivated, OnDeactivated or TabChanged.
- The existing neighbor-selection rule applies when the active document closes; closing an inactive document retains selection.
- With a non-null controlled order, the host should feed each emitted snapshot back (normally with @bind-TabOrder). Ignoring the callback while supplying an old order intentionally restores that supplied order on the next parameter update.

## Interaction and accessibility

1. **Accessible move actions:** A labelled group of localized Move earlier / Move later buttons appears before the semantic tab strip when reorder is enabled and at least two documents are open. Buttons name the selected document and are disabled at the boundary. These are ordinary buttons outside role=tablist, so they do not create a second tab keyboard model. A hidden tab selected in More can still be moved.
2. **Status:** A polite atomic status region announces the document title and new 1-based position after commit.
3. **Keyboard/focus:** Shared TabList remains the only owner of tab roles, roving focus and Arrow/Home/End navigation. Move earlier/later are ordinary native buttons outside role=tablist; Tab/Shift+Tab are not trapped. Popover/MenuList owns More-menu keyboard behavior and focus return.
4. **Overflow:** Tab wrapper, native tab and Close action remain one direct Overflow item. More-menu clones select the exact original tab through stable Data identity; the global Move actions can reorder the selected More-menu document.
5. **RTL:** Semantic earlier/later and TabId sequence do not change; host dir=rtl determines visual direction. Persian accessible names/status are localized.
6. **Responsive/reflow:** Overflow remains measurement owner. Move actions wrap within their own flex row; tabs do not wrap into ambiguous extra rows.
7. **Themes/platform:** Reuse semantic component roles. Dark inherits shared roles. Forced-colors preserves visible native button focus using system colors. Reduced motion introduces no reorder animation.
8. **Deferred interaction:** Pointer drag/drop is not shipped in #540. The Penpot board retains it as an explored future option only; the implementation, demo, and acceptance probe expose Move buttons as the complete supported reorder route.

## Fluent 2 relationship

Selected/unselected tab surfaces, compact sibling actions, visible focus and disabled boundaries follow Fluent 2 tab/button language. Reordering is a **Bluent extension**, not native Fluent 2 TabList behavior. Separate move actions/live announcement are important because tab arrow navigation continues to mean focus movement, not reorder.

## Verification boundaries

- Unit and HtmlRenderer tests prove source/API/collection behavior, not spoken screen-reader output.
- Browser-emulated forced-colors is not native OS Contrast Themes.
- #492 native High Contrast and shared TabList runtime probes are predecessor evidence only; they do not certify this new reorder path.
- The #540 matrix must exercise WebAssembly and Production InteractiveServer in Chrome and Edge: pointer reorder, Move buttons, More-menu selection, active-ID preservation, controlled order round-trip, Persian RTL, narrow overflow, Light/Dark, forced-colors, reduced motion, disposal and repeat open/close.
- Record exact SHA, browser/renderer, assertions and JSON/screenshots under docs/v3/quality/evidence/issue-540/. Do not claim spoken AT/native OS results unless actually run.

## Sources

- Issue #540: https://github.com/vrassouli/Bluent/issues/540
- Canonical MDI reference: ../components/mdi-tabs.md
- MDI base contract (#492): MDITAB-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: MDITAB-API-ASSET-INVENTORY.md
- Migration M103: MIGRATION-IMPACT-LEDGER.md
