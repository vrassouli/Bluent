# MdiTab / MdiTabList (v3)

> **Issue #492 · unreleased v3 implementation.** This page documents the isolated v3 task only. The existing [MDI tabs reference for released 2.x consumers](../../components/mdi-tabs.md) remains authoritative until a v3 release is explicitly approved.

## Purpose

`MdiTab`, `MdiTabList` and `MdiTabToolbarItem` provide a document-oriented workspace: an application opens component-backed documents, the list presents one tab per document, and the active document supplies its title, icon, change state and toolbar commands.

The component instance owns its document state. `CommandManager` provides per-document undo/redo and dirty-state tracking. Opening, closing, selection and persistence are separate concerns: MDI coordinates the live UI session; the host application owns durable document data and save operations.

## Registration

Register the built-in MDI and utility services, and register Bluent UI services so localization and the shared components are available:

```csharp
builder.Services.AddBluentUI();
builder.Services.AddBluentUtilities();
```

`AddBluentUtilities()` registers the built-in `IMdiService` and busy-indicator services. The built-in MDI service publishes the notifications consumed by `MdiTabList`; do not replace it with a custom `IMdiService` implementation unless that implementation also provides the package's internal notification contract.

## Basic use

A document is a Blazor component that implements `IMdiDocument` and accepts the `CommandManager` parameter:

```razor
@implements IMdiDocument

<h3>@Title</h3>
<Button Text="Increase" OnClick="Increase" />

@code {
    [Parameter] public CommandManager CommandManager { get; set; } = default!;
    private int _count;

    public string Title => "Counter";
    public IconDefinition Icon => FluentIcons.Document;
    public List<DocumentToolbarItem> Items { get; } = [];
    public bool HasChanges => CommandManager.HasChanges;

    private void Increase()
    {
        // Execute an application command through this document's manager.
    }

    public void OnActivated() { }
    public void OnDeactivated() { }
}
```

The host opens documents through the injected service and composes the list and active-document toolbar:

```razor
@using Bluent.UI.Utilities
@using Bluent.UI.Utilities.Abstractions
@using Bluent.UI.Utilities.Services

<Toolbar>
    <ToolbarButton Text="Open counter" OnClick="OpenCounter" />
    <UndoToolbarButton CommandManager="_activeDocument?.Document?.CommandManager" />
    <RedoToolbarButton CommandManager="_activeDocument?.Document?.CommandManager" />
    <MdiTabToolbarItem Document="_activeDocument?.Document" />
</Toolbar>

<MdiTabList TabChanged="OnTabChanged" EmptyContent="No open documents" />

@code {
    [Inject] private IMdiService MdiService { get; set; } = default!;
    private IMdiTab? _activeDocument;

    private void OpenCounter() => MdiService.OpenDocument<CounterDocument>(id: "counter");
    private void OnTabChanged(IMdiTab? tab) => _activeDocument = tab;
}
```

Use a stable `id` when reopening should select an existing document rather than creating a second tab. Omit it to create a new document identity. `MdiService.CloseDocument(id)` closes by identity and is useful for application-level close commands; the tab's own close action uses the same list lifecycle.

## Public API
### `MdiTabList`

| Member | Type | Contract |
|---|---|---|
| `TabChanged` | `EventCallback<IMdiTab?>` | Notifies the host when the active document changes; `null` means no active document. |
| `Class` | `string?` | Host class; defaults to `h-100 overflow-auto`. |
| `EmptyContent` | `RenderFragment?` | Optional content when there are no open documents. |
| `Reorderable` | `bool` (default `false`) | Opts into document-tab reordering. When false, existing behavior is preserved. |
| `TabOrder` | `IReadOnlyList<string>?` | Optional controlled order by stable TabId. Null retains the current session order; unlisted open documents append by opening sequence. |
| `TabOrderChanged` | `EventCallback<IReadOnlyList<string>>` | Emits one immutable TabId snapshot after a committed move. Pair with @bind-TabOrder to persist/restore order in the host. |
| `Add(IMdiTab)` | `void` | Public component-registration method retained for compatibility; normal consumers should open documents through `IMdiService`. |
| `Remove(IMdiTab)` | `void` | Public component-registration method retained for compatibility. |
| `CloseTab(IMdiTab)` | `Task` | Closes the specified document through the owning list. |
| `DisposeAsync()` | `ValueTask` | Detaches service notifications and deactivates the active document during teardown. |
#### Controlled reorder and persistence

Reordering is opt-in. The default Reorderable=false preserves the existing experience. When enabled, the list shows named Move earlier / Move later actions outside the semantic tablist. These native buttons are the supported reorder interaction in #540; pointer drag is a future design exploration and is not implemented in this release. The buttons operate on the currently selected document, so a document selected from the shared More menu can still be moved.

~~~razor
<MdiTabList TabChanged="OnTabChanged"
            Reorderable="true"
            @bind-TabOrder="_documentTabOrder" />
~~~

~~~csharp
private IReadOnlyList<string>? _documentTabOrder;
~~~

TabOrder uses TabId, never a tab index. When a caller supplies a non-null order, it is authoritative: duplicate IDs use their first occurrence, unknown IDs are ignored, and open documents not listed are appended by opening sequence. TabOrderChanged receives one immutable snapshot after a successful move. The host must feed that value back (normally through @bind-TabOrder) to keep a controlled order across parent renders and sessions. The host owns durable storage; MDI does not persist data or write to browser storage.

When TabOrder is null, MDI maintains the moved order for the current component session and still raises TabOrderChanged for a host that handles the callback explicitly. Reordering preserves the selected TabId; it does not activate/deactivate the document or change the active-document callback. Resetting to an empty order restores opening sequence.






### `MdiTab`

| Member | Type | Contract |
|---|---|---|
| `ComponentType` | `Type` (required) | Component type rendered for the document; it must implement `IMdiDocument`. |
| `TabId` | `string` (required) | Stable document identity used by the list and service. |
| `Parameters` | `Dictionary<string, object?>?` (required) | Parameters passed to the dynamic document component. MdiTab creates a fresh copy before adding the selected command manager; the caller's dictionary is not mutated. Changes to the supplied dictionary are observed on the next parent render, for example after `TabItemStateHasChanged()`. |
| `CommandManager` | `CommandManager?` (required) | Explicit command manager; otherwise resolved from `Parameters[nameof(CommandManager)]` or created privately. |
| `Class` | `string?` | Optional class passed to the composed tab. |
| `Document` | `IMdiDocument?` (read-only) | The captured component instance when it implements `IMdiDocument`. |
| `Dispose()` | `void` | Removes the tab registration when present and detaches command-manager notifications; safe when no `MdiTabList` is cascaded. |

`Parent` and `Popover` are cascading component parameters used for composition, not application-owned document data. A Popover-hosted `MdiTab` may exist without a parent list; its cleanup is null-safe and its close action falls back to the MDI service.

### `MdiTabToolbarItem`

| Member | Type | Contract |
|---|---|---|
| `Document` | `IMdiDocument?` | Renders the active document's `DocumentToolbarDivider` and `DocumentToolbarCommand` items. |
| `DisposeAsync()` | `ValueTask` | Detaches document command and MDI state notifications. |

`MdiTabToolbarItem` preserves the order of `Document.Items`. A `DocumentToolbarDivider` is rendered through the shared `ToolbarDivider`; a `DocumentToolbarCommand` is rendered through the shared `ToolbarButton`, including its icon, optional text, tooltip, async callback and `CanExecute` disabled state. For an icon-only command, a non-whitespace `Text` is the preferred `MenuLabel`; otherwise `Tooltip` supplies the accessible name for the primary button and the title used by the More-menu item. `Tooltip` is still passed separately to the shared Tooltip behavior. When both `Text` and `Tooltip` are empty, the component cannot invent a meaningful label, so provide a localized Tooltip for icon-only commands. This is a private rendering refinement; it adds no public MDI parameter or command member.

`Toolbar` remains the owner of toolbar semantics and keyboard/focus navigation. `ToolbarButton` owns the primary button and More-menu command semantics; `Overflow`, `Popover` and `MenuList` retain their existing measurement, popup and menu-navigation responsibilities. MDI does not add a parallel keyboard or overflow implementation.

### Document and service abstractions

| Type | Member | Contract |
|---|---|---|
| `IMdiTab` | `TabId`, `Document` | Identity and captured document surface exposed by a tab. |
| `IMdiDocument` | `CommandManager` | The manager supplied to the dynamic component. |
| `IMdiDocument` | `Title`, `Icon`, `Items`, `HasChanges` | Current tab label, icon, document-toolbar item list and dirty-state projection. |
| `IMdiDocument` | `OnActivated()`, `OnDeactivated()` | Called as list selection changes and when the list is disposed. |
| `IMdiService` | `OpenDocument<TComponent>(id, commandManager, parameters)` | Opens a component implementing `IMdiDocument`; a repeated ID selects the existing document. |
| `IMdiService` | `CloseDocument(id)` | Requests closure by document ID. |
| `IMdiService` | `TabItemStateHasChanged()` | Requests a list refresh when document title/icon/toolbar state changes independently of a command event. |
| `DocumentToolbarItem` | base type | Base type for a document toolbar item. |
| `DocumentToolbarDivider` | sealed type | Adds a visual toolbar divider. |
| `DocumentToolbarCommand` | sealed type | Holds an icon, async click callback, optional text/tooltip and `CanExecute` predicate. |

The `OpenDocument<TComponent>` parameter dictionary is `Dictionary<string, object?>?`. `CommandManager` is supplied to the rendered document under the parameter name `CommandManager`; the explicit service manager wins over a dictionary entry with that name.

## Selection, close and lifecycle behavior

- The list correlates live component instances to open documents by `TabId`, not by assuming the two registration lists always share the same index.
- Reordering changes the open-document collection and shared TabList item registries together, using the existing family-scoped Tab.Data identity. The shared TabList API is unchanged.
- A move preserves the selected TabId and captured document instance. It does not call OnActivated(), OnDeactivated() or TabChanged; those remain selection transitions only.
- Shared TabList remains the sole owner of roving focus and arrow-key navigation. MDI Move earlier/later controls are ordinary sibling buttons outside role=tablist; Tab and Shift+Tab remain untrapped. No pointer-drag interaction is exposed by the #540 implementation.
- Opening a new ID selects the new document. Opening an existing ID selects that document instead of adding a duplicate.
- Changing the active tab calls `OnDeactivated()` on the previous document, notifies `TabChanged`, then calls `OnActivated()` on the new document.
- Closing an inactive document retains the active document. Closing the active document selects a valid adjacent document when one remains; closing the final document clears the active selection.
- A close notification received before the tab component is captured still removes the open-document entry; it does not depend on a tab instance already being registered.
- `MdiTab` subscribes to its current command manager and moves subscriptions if that parameter changes. It unsubscribes during disposal and marshals notifications through the Blazor renderer dispatcher.
- `MdiTabList` and `MdiTabToolbarItem` detach service notifications on disposal. `MdiTabToolbarItem` tracks the exact subscribed `CommandManager` separately from the mutable document reference, so replacing the manager on the same document detaches the old manager and subscribes the new one. Late notifications after disposal are ignored.
- The tab list and toolbar do not persist document data. The host owns storage, server synchronization, authorization, unsaved-change confirmation policy and save results.

## Semantics, keyboard and accessibility

`MdiTabList` composes the existing `TabList` and `Overflow` components. Those shared primitives remain the owners of tab roles, selected state, roving focus, keyboard navigation, overflow measurement and overflow-menu focus behavior. MDI does not add a competing keyboard manager or popup.

The `Tab.Actions` region is rendered as a sibling of the native tab button, rather than as an interactive descendant of it. MDI's close button therefore has its own focus stop and a localized accessible name (`Close {document title}`). The wrapper is measured as one overflow item so the tab and close action move together into the More menu. When a focused close action is removed with its document, the shared TabList keyboard helper restores focus to the selected tab; ordinary Tab and Shift+Tab navigation is not trapped.

When reordering is enabled, the list exposes a labelled group of localized Move earlier/later buttons before the tab strip. Each action names the selected document, is disabled at its boundary, and remains available when the selected tab is represented in the shared More menu. After a committed move, a polite status message announces the document title and its new position. The reorder actions are ordinary native buttons, and shared TabList remains the sole tab keyboard manager. Pointer drag/drop is explicitly deferred from #540; the Penpot board records it as a future exploration, not a shipped interaction. Forced-colors preserves the visible action focus using system colors; reduced-motion introduces no reorder animation.

The More-menu render is a second presentation of each tab, not a second document instance. MDI supplies a family-scoped internal identity record derived from `TabId` through the existing `Tab.Data` parameter. The shared TabList uses that identity to select the original tab instance when an overflow menu item is activated; it does not depend on the clone's render-local index or create a second dynamic document component.

The existing tab primitive supplies the `tablist`, `tab` and `tabpanel` semantics and its direction-aware keyboard behavior. Use the host `dir="rtl"` for Persian/Arabic workspaces. Light/dark theme colors and focus treatments are inherited from the shared TabList/Button design tokens; responsive overflow remains owned by Overflow. Native OS high-contrast and spoken screen-reader acceptance are separate from HtmlRenderer or browser-emulated forced-colors checks and must not be inferred from them.


## Issue #492 verification record

The issue-specific Production-published InteractiveServer acceptance route is `/compatibility/mdi-server`.

- Chrome: **15/15** browser assertions.
- Edge: **15/15** browser assertions.
- Native Windows High Contrast Black in headed Edge: **18/18** assertions on Production InteractiveServer, with no DevTools forced-colors emulation. Both selected-tab and Close action focus rings were visible (:focus-visible, 2px solid outline); the original Windows High Contrast flags/scheme were restored exactly after the run.
- Both runs exercise the published Release host in `ASPNETCORE_ENVIRONMENT=Production`, at desktop and 320px mobile viewport sizes. They cover stable/fixed IDs, multiple documents, dynamic parameters, command-manager replacement, Overflow/More menu behavior, Escape, close-focus restoration and runtime error reporting.
- Each browser completed three warm-up and 30 measured open/close cycles. Tab count returned to baseline and DOM node count stayed within the recorded tolerance. This is a bounded lifecycle smoke test, not a comprehensive memory-leak or performance benchmark.
- Full Release solution tests: **778/778**; full solution build: **0 warnings / 0 errors**; compiled public API checks: **26/26**. See the [retained issue #492 evidence](../quality/evidence/issue-492/README.md) and per-browser JSON reports/screenshots.
- Hosted CI on the reviewed task head passed Release build/tests, compiled API, docs/Skill contracts and the relevant compatibility matrix.

The owned Penpot page-100 anatomy/API, states/themes/responsive, and semantics/keyboard/lifecycle boards were inspected as an AI-performed engineering/design review. This is not independent human designer sign-off or pixel-diff certification.

Native Windows High Contrast Black **was** verified in headed Edge against the Production InteractiveServer host (18/18); the selected tab and Close action both retained visible 2px keyboard focus rings while native forced-colors: active was enabled. Windows state was restored exactly after the test. Spoken screen-reader output (Narrator/NVDA/VoiceOver) has **not** been verified and is not claimed. The source review also checks semantic shared tokens, logical CSS, forced-colors system-value conventions and reduced-motion conventions.
## Scope and limitations

- MDI is a live component-backed workspace, not a document database or routing system.
- The built-in service and UI list are scoped to the lifetime configured by `AddBluentUtilities`; choose the DI lifetime to match the host's workspace/circuit lifetime.
- `IMdiService` exposes document operations but not the internal UI notification events. The built-in service registered by `AddBluentUtilities` is the supported event source for `MdiTabList`; a custom replacement that only implements the public methods cannot drive the list's open/close notifications.
- A component passed as `ComponentType` must accept the `CommandManager` parameter and implement `IMdiDocument`; the list does not validate or persist consumer-specific document data.
- `DocumentToolbarCommand.CanExecute` is evaluated when the toolbar refreshes. The document should call `TabItemStateHasChanged()` when toolbar state changes outside the command-manager events.
- `TabItemStateHasChanged()` also requests a parent-list render so mutable supplied parameters and a replacement `CommandManager` are passed through to the dynamic document. `MdiTab` rebinds its manager subscriptions when the resolved instance changes; the document component remains responsible for moving its own subscriptions in `OnParametersSet`.

## Issue #540 reorder contract

The additive reorder API, implementation ownership, state matrix and Penpot provenance are documented in the [MDI reorder design/API contract](../design/MDITAB-REORDER-DESIGN-AND-API-CONTRACT.md). The editable design is on Penpot page 101 of Bluent v3 Design System.

## Related sources

- Implementation: `src/Bluent.UI.Utilities/MdiTab/` and `src/Bluent.UI.Utilities/Abstractions/`.
- Built-in service: `src/Bluent.UI.Utilities/Services/MdiService.cs` and `src/Bluent.UI.Utilities/Services/IMdiServiceEvents.cs`.
- Shared tabs/overflow: `src/Bluent.UI/Components/TabListComponent/`, `src/Bluent.UI/Components/OverflowComponent/` and `src/Bluent.UI.Scripts/src/TabList/TabListKeyboard.ts`.
- Showcase: `/mdi` (`src/Bluent.UI.Demo.Pages/Pages/Mdi/`).
- Focused renderer tests: `tests/RegexSampleGeneratorTest/TabListRenderSemanticsTests.cs` and `MdiTabRenderSemanticsTests.cs`.
- Design/API contract: [MdiTab design and API contract](../design/MDITAB-DESIGN-AND-API-CONTRACT.md).
- API/asset inventory: [MdiTab public API and asset inventory](../design/MDITAB-API-ASSET-INVENTORY.md).
- #541 design/API contract: [MdiTabToolbarItem design and API contract](../design/MDITABTOOLBARITEM-DESIGN-AND-API-CONTRACT.md).
- #541 API/asset inventory: [MdiTabToolbarItem API and asset inventory](../design/MDITABTOOLBARITEM-API-ASSET-INVENTORY.md).
- #541 Penpot design: [MdiTabToolbarItem · Page 102](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=e930738c-cbbf-8074-8009-1edf254ce230).
- Retained test record: [Issue #492 evidence](../quality/evidence/issue-492/README.md) and [Issue #541 evidence](../quality/evidence/issue-541/README.md).

This is unreleased v3 work. Existing 2.x documentation, source and packages remain unchanged.
