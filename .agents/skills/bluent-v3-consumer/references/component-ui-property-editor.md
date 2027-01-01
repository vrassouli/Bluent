# Property Editor — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## PropertyEditor

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.PropertyEditor
- Family: PropertyEditor
- Demo route: /components/property-editors
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Categorize | Boolean | parameter | No | true |
| CommandManager | Bluent.Core.CommandManager | parameter | No | Not explicitly initialized in source |
| EditorRootObject | Object | parameter | No | Not explicitly initialized in source |
| LabelWidth | Int32 | parameter | No | 120 |
| Object | Object | parameter | No | Not explicitly initialized in source |
| PropertyUpdated | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AdditionalAttributes | System.Collections.Generic.Dictionary`2<String,Object> | parameter | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- AddToCollection(Object,Object):Void | generic=0
- CreateSetPropertyValueCommand(Object,!!0,System.Linq.Expressions.Expression`1<System.Func`1<!!0>>):Bluent.UI.Components.PropertyEditorComponent.SetPropertyCommand | generic=1
- CreateSetPropertyValueCommand(Object,Object,System.Reflection.PropertyInfo[]):Bluent.UI.Components.PropertyEditorComponent.SetPropertyCommand | generic=0
- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- Do(Bluent.Core.ICommand):Void | generic=0
- GetAddToCollectionCommand(System.Collections.Generic.ICollection`1<!!0>,!!0):Bluent.UI.Components.PropertyEditorComponent.AddToCollectionCommand | generic=1
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0
- GetRemoveFromCollectionCommand(System.Collections.Generic.ICollection`1<!!0>,!!0):Bluent.UI.Components.PropertyEditorComponent.RemoveFromCollectionCommand | generic=1
- RemoveFromCollection(Object,Object):Void | generic=0
- ReorderCollection(System.Collections.IEnumerable,Object,Int32):Void | generic=0
- SetPropertyValue(Object,!!0,System.Linq.Expressions.Expression`1<System.Func`1<!!0>>):Void | generic=1
- SetPropertyValue(Object,Object,System.Reflection.PropertyInfo[]):Void | generic=0

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

`PropertyEditor` reflects over a caller-supplied object and renders controls for supported public properties. It supports category grouping, nested objects, collection operations, custom property editors and command-backed undo/redo. It edits the in-memory object supplied by the application; the application remains responsible for loading, authorization, validation, persistence, saving and reporting remote errors.

This is not a remote form engine. The built-in enumerable editor renders every item and does not provide remote fetching, paging, or collection virtualization. The demo exercises the public custom-editor extension point with an opt-in 80-item approver collection: its separate custom editor uses Blazor `Virtualize` for fixed-height summary rows and opens a normal nested `PropertyEditor` for the selected item. This demonstrates how an application can own async loading, cancellation, empty/error/retry states and disposal without adding those concerns to the core component API.
## Use

Register Bluent through the application's existing `builder.Services.AddBluentUI()` setup and use the normal `Bluent.UI` stylesheet. `PropertyEditor` is in the `Bluent.UI.Components` namespace.

~~~razor
@using Bluent.Core
@using Bluent.UI.Components

<PropertyEditor Object="@Model"
                Categorize="true"
                LabelWidth="150"
                CommandManager="@Commands"
                PropertyUpdated="HandlePropertyUpdated" />
~~~

~~~csharp
private readonly CommandManager Commands = new();
private OrderDraft Model = new();
private Task HandlePropertyUpdated() => Task.CompletedTask;
~~~

A consumer can expose `Commands.CanUndo` / `CanRedo` through its own buttons and call `Commands.Undo()` / `Redo()`. `CommandManager` is shared with nested editors; the root `PropertyEditor` owns the event subscription so nested editors do not register duplicate listeners.
## Collections and command history

Generic `ICollection<T>` and non-generic `IList` paths support add/remove when the actual collection is mutable. Reordering is shown only for indexable ordered mutable collections (`IList` / `IList<T>`). Unordered sets can be added to and removed from but are not reorderable.

Add choices use `XmlArrayItemAttribute` metadata when present; otherwise the item type may be inferred from array/generic enumerable metadata. Only concrete value types or types with a public parameterless constructor are offered for automatic creation.

Indexed add/remove/reorder commands retain exact item identity and position for undo/redo. Reference items are compared by identity; value types and strings use value equality. Null entries can be removed and reordered. If external mutation invalidates the expected item/position, the command fails instead of mutating a different equal item. Non-indexed collection commands report failed removal rather than treating a no-op as success.

`CommandManager` provides `CanUndo`, `CanRedo`, `HasChanges`, `Do`, `Undo`, `Redo`, `SetSavePoint` and `Reset`. `PropertyUpdated` is emitted from editor-originated property/collection operations; a later `CommandManager.Undo()` / `Redo()` rerenders through `CommandExecuted` but does not synthesize another `PropertyUpdated` callback.

Built-in collection items render inside the existing Bluent `Accordion` / `AccordionPanel` composition. The collection Accordion explicitly uses `AccordionHeaderAction.Toggle` (the default Expand-only mode cannot close an open panel). Each item starts collapsed and has its own native disclosure button; expanding one item does not expand its siblings. The compact header prefers a useful scalar summary (`Name`, `Title`, `DisplayName` or `Text`) and falls back to a type/index label. The existing nested `PropertyEditor` is mounted in that item's panel and continues to share the root `CommandManager`, read-only cascade and `PropertyUpdated` callback.

Up, Down and Delete remain separate named sibling buttons in the panel header, so they are usable while the item's details are collapsed. The disclosure button exposes the AccordionPanel's `aria-expanded` / `aria-controls` relationship and uses native Enter/Space activation; the child component owns its normal focus restoration on collapse. No collection-level arrow-key model, listbox/tree/grid role or focus trap is introduced.

Disclosure component identity is reconciled with the collection snapshot. Unique reference items keep their row key through add/remove/reorder; unique value/string entries can also retain keys when they remain unambiguous. Repeated equal values, repeated references or null entries retain occurrence keys only while the sequence is unchanged; after an ambiguous sequence change those rows receive fresh keys rather than risking disclosure state moving to another occurrence. This is a UI identity rule and does not change the existing command identity/index preconditions.

This is an internal presentation enhancement. It adds no PropertyEditor parameter, public method, new theme token, JavaScript dependency, collection selection API or virtualization behavior. Each built-in collection panel uses `DeferredLoading`: its compact row and item actions remain rendered, while the nested `PropertyEditor` subtree is created only when the row expands and disposed when it collapses. The model and shared root `CommandManager` survive collapse; transient state owned by nested editor components is recreated on the next expansion. This reduces the live component/render tree for collapsed collection details, but does not virtualize the collection rows themselves. Use `IPropertyEditorProvider` for large/remote collections.
## Empty states and interaction semantics

- Null root: “No object is selected.”
- Object with no editable/browsable properties: a `role=status` empty message.
- Null complex property and null collection have distinct messages; an empty collection says “No items.”
- Editable controls use their corresponding Bluent input semantics and label association. Read-only values use output semantics.
- Add/remove/reorder controls are ordinary buttons. The component does not invent grid, tree, toolbar, roving-focus or focus-trap interaction for collection rows.
- The surrounding application's `dir`/`lang` and model metadata determine writing direction and labels. CSS uses logical properties for RTL.
## Styling and accessibility

The v3 stylesheet uses existing Bluent neutral, spacing, stroke and theme roles; no new global design token is introduced. Labels and nested content wrap at narrow widths, nested borders and spacing use logical inline properties, and empty/read-only states remain distinguishable. Forced-colors styling uses system `Canvas`/`CanvasText` values. Inputs continue to own their respective native/control keyboard interactions.

The demo route `/components/property-editors` includes categorized and flat models, numeric/text/boolean/enum editors, a read-only reference, nullable nested object creation/clear, collection add/remove/reorder with independently collapsible collection-item rows, independent lazy complex-property groups with nested examples and shared Undo/Redo, distinct null/empty states, Persian metadata in RTL and an opt-in 80-item custom virtualized approver editor (fixed 64px summary rows, async cancellation, empty/error/retry and separate nested detail editing).
