# MdiTab / MdiTabList — design and API contract (#492)

**Status:** implementation and delegated AI engineering/design review accepted; PR #659 merged into `bluent-v3` on 2026-12-15 and Issue #492 closed. This remains unreleased v3 integration, not a stable 2.x package or NuGet release. This is an AI-authored engineering design, not an independent human designer sign-off or pixel-diff certification.

## Authoritative design artifact

Owned Penpot file: **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`).

Page: **100 · MdiTab / MdiTabList · #492** (`cc9c0965-9d7a-8047-8009-18b34d4237d0`).

| Board | ID | Scope |
|---|---|---|
| 01 · Anatomy and API | `cc9c0965-9d7a-8047-8009-18b3f7b6db51` | Document workspace anatomy, selected document surface, commands, public family surface. |
| 02 · States, themes and responsive | `cc9c0965-9d7a-8047-8009-18b3fb69ec7e` | Inactive, selected, dirty, hover and close-hover states; dark, RTL and narrow viewport compositions. |
| 03 · Semantics, keyboard and lifecycle | `cc9c0965-9d7a-8047-8009-18b401c0f33e` | Document open/render/activate/close sequence, semantic ownership, keyboard boundaries and cleanup. |

## Design intent

- Preserve the distinctive multi-document workspace behavior rather than replacing it with a generic standalone Fluent tab strip.
- Keep the tab strip and document panel visually quiet; distinguish the active document with the existing brand-selected indicator, not a new token family.
- Keep unsaved state legible through the existing title marker and document status without relying on color alone.
- Keep close as an independent sibling action. A close button must never be nested inside the native tab button.
- Overflow menu copies identify the source tab by the existing `Tab.Data` identity contract. MDI supplies a family-scoped internal identity record derived from `TabId` as `Data`, allowing a menu copy to select the exact primary tab even when the duplicated render-context index is not stable.
- Treat a tab and its close action as one composite Overflow item so the two controls never separate when the viewport narrows.
- Reuse the shared `TabList`, `Overflow`, `Popover`, `MenuList`, `Button` and existing token system. MDI must not own a parallel keyboard dispatcher, focus trap, tooltip or overflow menu.
- Use logical spacing and direction-aware layout for RTL. Host direction remains the authority.

## API preservation and ownership

- Preserve all source-backed direct component parameters and public CLR methods documented in [the canonical MDI reference](../components/mdi-tabs.md).
- Preserve `IMdiTab`, `IMdiDocument`, `IMdiService`, `DocumentToolbarItem`, `DocumentToolbarDivider` and `DocumentToolbarCommand` public signatures.
- No new public consumer parameter, method, event, enum, service, npm dependency or NuGet dependency is introduced by this issue.
- Add only internal `IMdiServiceEvents` to decouple MDI UI subscription from the built-in concrete service implementation; it is not a public extension point.
- Keep released 2.x documents, source, packages and deployments unchanged. All v3 changes stay on the task branch and target `bluent-v3`.

## Interaction and lifecycle contract

1. `IMdiService.OpenDocument<TComponent>` publishes a document request. Stable IDs select an existing entry; new IDs create a new tab.
2. `MdiTabList` tracks open-document event args and rendered `IMdiTab` instances separately, correlating them by `TabId`.
3. `BluentDynamicComponent` renders the supplied type. `MdiTab` copies consumer parameters and supplies the selected `CommandManager` in the copy.
4. When a document becomes active, the previous document receives `OnDeactivated`, the host receives `TabChanged`, and the new document receives `OnActivated`.
5. Closing a tab removes the document by ID, preserves the active ID where possible, and selects a valid neighbor if the active document was closed.
6. Service/command notifications marshal UI updates through `InvokeAsync`. The toolbar item tracks its subscribed manager instance independently of the document reference, so manager replacement on the same document detaches and rebinds correctly. Its service-event subscription is established once during initialization and both service/manager subscriptions detach during idempotent disposal. Component and list disposal detach all owned events; late callbacks are ignored.
7. A Popover-hosted `MdiTab` may have no `MdiTabList` parent. Its cleanup must remain null-safe; its close action falls back to the service.
8. The caller-owned dynamic parameter dictionary is copied on every document render. A host may mutate it and request `IMdiService.TabItemStateHasChanged()` to update the dynamic component. `OnParametersSet` moves MDI and document-owned command-manager subscriptions when a replacement manager is supplied; document command history and document instance state are not reset merely because its manager reference changes.

## Accessibility and visual states

| State / concern | Contract |
|---|---|
| Inactive tab | Neutral foreground and no active indicator. |
| Selected tab | Existing active/selected class, semibold title and brand indicator. |
| Dirty document | Existing visible `*` marker remains part of the title; it is not the only available save affordance. |
| Hover / close hover | Shared Button/TabList feedback; close remains a separate button. |
| Keyboard focus | Shared TabList/Button focus-visible treatment; focus is distinct from selection. |
| Close accessible name | Localized `Close {document title}`. |
| RTL | Logical spacing and host `dir`; no second keyboard model. |
| Dark / forced colors | Existing semantic roles and shared component system values; no hard-coded light-only theme. |
| Responsive | Overflow treats wrapper + tab + actions as one item and moves the whole item together. |
| Empty state | Existing `EmptyContent` slot remains the host's choice. |

## Shared TabList adaptation

The shared `Tab.Actions` slot previously rendered inside the native tab control. For interactive actions such as MDI close, that created nested interactive controls. The TabList item now renders an optional composite wrapper only when `Actions` is present; the native tab and its action region are sibling controls inside the wrapper. The wrapper is a direct child of Overflow's item strip, so its `overflowing` state hides/moves the complete item. The keyboard helper includes wrapped tabs in the same roving-tab calculation and restores focus only when a focused action is actually removed; ordinary Tab/Shift+Tab navigation is not intercepted.

This scoped shared-primitive adjustment is required for correct MDI semantics and does not change the public `Tab`/`TabList` API. Existing tabs without `Actions` retain the original direct-child structure.

## Issue #540 reorder extension

The dedicated component extension is specified in [MDI reorder design/API contract](MDITAB-REORDER-DESIGN-AND-API-CONTRACT.md), Penpot page 101. It adds opt-in ordering by stable TabId, host-controlled TabOrder / TabOrderChanged and accessible Move earlier/later actions; pointer drag/drop is deferred from #540. Shared TabList registration order is synchronized internally through Tab.Data; its public API and keyboard/focus ownership remain unchanged.

## Review boundaries

- HtmlRenderer and source tests verify rendered structure and public contract, not actual screen-reader speech.
- Source/shared-token review checked semantic roles, forced-colors system-value conventions and reduced-motion conventions. Native Windows High Contrast Black was also verified in headed Edge on the Production InteractiveServer host: 18/18 assertions, native forced-colors and prefers-contrast active without DevTools media emulation, visible 2px focus rings on both selected MDI tab and Close action, 30-cycle lifecycle soak, and exact restoration of the original Windows flags/scheme. Spoken assistive-technology output remains unverified.
- The owned Penpot boards were inspected and compared with rendered runtime states as an AI-performed engineering/design review; this does not establish pixel-diff certification or independent human designer sign-off.
- Production Chrome and Edge InteractiveServer probes pass 15/15 at product source commit `7f81e0d10611861dde1d29f0370ad9c2a58128b6`; each includes 3 warm-ups plus 30 real open/close cycles and verifies tab/DOM counts return within the documented bound. See the retained issue evidence README and JSON reports.
## Integration status and later M109 scope (2026-12-23)

PR #659 final head `cd987783800704055cd99f8270e99349d3d74362` was merged to `bluent-v3` as `beecb54a058ea8f70c05b38eede3ab5d71b2fdac`; Issue #492 closed on 2026-12-15. The M79 API baseline is the `MdiTabList` parameter set `TabChanged`, `Class`, `EmptyContent`, and the `MdiTab` parameter set `ComponentType`, `TabId`, `Parameters`, `CommandManager`, `Class`, plus public `Document`. Accessible reordering is a subsequent additive enhancement under M109 / Issue #540 / PR #708 (merge `8b3af0ea26de5645192aa306ccf4e75bbee0a131`, 2026-12-19): `Reorderable`, `TabOrder`, `TabOrderChanged`. Those parameters are not part of #492. The design remains an AI-authored engineering review, not independent human designer sign-off or pixel-diff certification.