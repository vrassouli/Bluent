# Mdi Tabs — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## MdiTab

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- CLR type: Bluent.UI.Utilities.MdiTab
- Family: MdiTab
- Demo route: /components/mdi-tabs
- Consumer role: nested-child
- Parent component: MdiTabList
- Composition: MdiTab is rendered by MdiTabList.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Class | String | parameter | No | Not explicitly initialized in source |
| CommandManager | Bluent.Core.CommandManager | parameter | Yes | Required |
| ComponentType | System.Type | parameter | Yes | Required |
| Parameters | System.Collections.Generic.Dictionary`2<String,Object> | parameter | Yes | Required |
| TabId | String | parameter | Yes | Required |
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Parent | Bluent.UI.Utilities.MdiTabList | cascading-parameter | No | Not explicitly initialized in source |
| Popover | Bluent.UI.Components.Popover | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- Dispose():Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.Popover
- Bluent.UI.Utilities.Abstractions.IMdiDocument
- Bluent.UI.Utilities.MdiTabList

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

## MdiTabList

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- CLR type: Bluent.UI.Utilities.MdiTabList
- Family: MdiTab
- Demo route: /components/mdi-tab-lists
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Class | String | parameter | No | "h-100 overflow-auto" |
| EmptyContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Reorderable | Boolean | parameter | No | Not explicitly initialized in source |
| TabChanged | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Utilities.Abstractions.IMdiTab> | event-callback | No | Not explicitly initialized in source |
| TabOrder | System.Collections.Generic.IReadOnlyList`1<String> | parameter | No | Not explicitly initialized in source |
| TabOrderChanged | Microsoft.AspNetCore.Components.EventCallback`1<System.Collections.Generic.IReadOnlyList`1<String>> | event-callback | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- Add(Bluent.UI.Utilities.Abstractions.IMdiTab):Void | generic=0
- CloseTab(Bluent.UI.Utilities.Abstractions.IMdiTab):System.Threading.Tasks.Task | generic=0
- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- Remove(Bluent.UI.Utilities.Abstractions.IMdiTab):Void | generic=0

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

## MdiTabToolbarItem

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- CLR type: Bluent.UI.Utilities.MdiTabToolbarItem
- Family: MdiTab
- Demo route: /components/mdi-tab-toolbar-items
- Consumer role: nested-child
- Parent component: MdiTab
- Composition: MdiTabToolbarItem contributes commands to its MdiTab.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Document | Bluent.UI.Utilities.Abstractions.IMdiDocument | parameter | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Utilities.Abstractions.IMdiDocument

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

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
## Selection, close and lifecycle behavior

- The list correlates live component instances to open documents by `TabId`, not by assuming the two registration lists always share the same index.
- Reordering changes the open-document collection and shared TabList item registries together, using the existing family-scoped Tab.Data identity. The shared TabList API is unchanged.
- A move preserves the selected TabId and captured document instance. It does not call OnActivated(), OnDeactivated() or TabChanged; those remain selection transitions only.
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

The More-menu render is a second presentation of each tab, not a second document instance. MDI supplies a family-scoped internal identity record derived from `TabId` through the existing `Tab.Data` parameter. The shared TabList uses that identity to select the original tab instance when an overflow menu item is activated; it does not depend on the clone's render-local index or create a second dynamic document component.

The existing tab primitive supplies the `tablist`, `tab` and `tabpanel` semantics and its direction-aware keyboard behavior. Use the host `dir="rtl"` for Persian/Arabic workspaces. Light/dark theme colors and focus treatments are inherited from the shared TabList/Button design tokens; responsive overflow remains owned by Overflow. Native OS high-contrast and spoken screen-reader acceptance are separate from HtmlRenderer or browser-emulated forced-colors checks and must not be inferred from them.
