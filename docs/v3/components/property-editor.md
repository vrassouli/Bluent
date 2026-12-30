# PropertyEditor — Bluent v3

> **Unreleased v3 component record · Issue #483 · task branch `v3/issue-483-propertyeditor`.** This describes the v3 implementation, not a released package contract. For released 2.x consumers, continue using the existing [PropertyEditor reference](../../components/property-editor.md) and installed package version.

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

## Direct public API

| Member | Type | Default | Description |
| --- | --- | --- | --- |
| `Object` | `object?` | `null` | Object whose public instance properties are inspected. |
| `EditorRootObject` | `object?` | effective root falls back to `Object` | Optional root model cascaded to nested and custom editors. Explicit value takes precedence; otherwise root editor `Object` is inherited. |
| `Categorize` | `bool` | `true` | Displays category groups when category metadata exists. |
| `LabelWidth` | `int` | `120` | Label width in pixels for editors using a fixed label column. |
| `PropertyUpdated` | `EventCallback` | unset | Invoked after an editor changes a property or performs a supported collection/object operation. |
| `CommandManager` | `Bluent.Core.CommandManager?` | `null` | Optional shared command history. Without it, commands execute directly and no undo history is retained. |

Inherited members come from `Bluent.Core.BluentComponentBase`: `Id`, `Class`, `Style`, `AdditionalAttributes`, and `SetStateHasChanged()`. `PropertyEditor` does not inherit `BluentUiComponentBase` tooltip parameters. Its asynchronous disposal unsubscribes its root-owned `CommandManager.CommandExecuted` handler; it owns no JS module or DOM listener.
The root component still exposes only the six direct parameters above. For CLR compatibility, the previously public `PropertyEditorItem.IsSimpleType(Type)` helper method remains present. Several Razor renderer types under the existing `.Internal` namespace are also CLR-public in the shipped assembly; their additive `IsReadOnly`, cascading owner and `InputId` parameters are recorded in the compiled contract, but they are implementation plumbing, not a new supported app-level PropertyEditor API.

### Public methods

- `SetPropertyValue<T>(object obj, T? value, Expression<Func<T>> expression)`
- `SetPropertyValue(object obj, object? value, params PropertyInfo[] properties)`
- `CreateSetPropertyValueCommand<T>(object obj, T? value, Expression<Func<T>> expression)`
- `CreateSetPropertyValueCommand(object obj, object? value, params PropertyInfo[] properties)`
- `AddToCollection(object collection, object item)`
- `GetAddToCollectionCommand<T>(ICollection<T> collection, T item)`
- `RemoveFromCollection(object collection, object? item)`
- `GetRemoveFromCollectionCommand<T>(ICollection<T> collection, T item)`
- `ReorderCollection(IEnumerable value, object? item, int index)`
- `Do(ICommand command)`

The separately public command types are `SetPropertyCommand`, `AddToCollectionCommand`, `RemoveFromCollectionCommand` and `ReorderCollectionCommand` in `Bluent.UI.Components.PropertyEditorComponent`. `PropertyEditorContext` and `PropertyEditorCategory` are implementation details, not public API.

## Reflection and editor mapping

The editor inspects public instance properties with a public getter. Indexers and properties marked `[Browsable(false)]` are excluded. Results are cached by model `Type`; property names are ordered consistently. `CategoryAttribute` groups rows; `General` is the default group and is presented first. `DisplayNameAttribute` supplies labels.

A property with `[ReadOnly(true)]`, `[Editable(false)]`, no public setter, or inherited read-only context is displayed read-only. Read-only values use output semantics. Private setters do not imply a writable API.

| Property kind | Rendering path |
| --- | --- |
| Registered derived types | `IPropertyEditorTypeRegistry` and `RegisteredPropertyTypeEditor` |
| Custom property editor | `IPropertyEditorProvider` and `DynamicComponent` |
| Enumerable value (except string) | `EnumerableEditor` with item rows and nested editors |
| Complex object | `ComplexTypeEditor` with independently collapsible, deferred nested `PropertyEditor` |
| string, char, date/time, Guid, TimeSpan, Uri | `TextField` with `TypeDescriptor` and `CurrentCulture` |
| Numeric primitives and decimal | `NumericField<TValue>` |
| bool / nullable bool | `Checkbox` |
| Enum | `SelectField` |
| Other unsupported simple/value types | Read-only formatted output |

Nullable/constructible complex values expose a compact, independent disclosure when non-null. Existing values start collapsed; the nested PropertyEditor subtree is created only while the group is expanded and is disposed when collapsed. The property display name remains primary, with the runtime complex type shown as secondary metadata. Clear stays in a separate header action and is available while collapsed. A null value retains its existing Create/status row; Create opens the new object immediately. Read-only complex groups remain navigable, but do not expose Create/Clear and cascade read-only to nested properties. Disclosure uses the existing AccordionPanel keyboard, ARIA and focus behavior and adds no public PropertyEditor parameter. Create and Clear continue through the root PropertyEditor command manager and invoke the existing update callback. Creation uses a public parameterless constructor or default value-type activation; arbitrary factories and dependency injection are not invoked.

### Custom editor extension points

Register `IPropertyEditorProvider` to map a `PropertyInfo` to a custom Razor component type. The component receives `Property`, `Object`, `LabelWidth` and `ValueUpdated` parameters and inherits named `PropertyEditorReadOnly` and `EditorRootObject` cascading values. It can use the nearest `PropertyEditor` cascade to submit changes through the shared command manager.

Register `IPropertyEditorTypeRegistry` to expose an allow-listed set of derived types. Application registration owns the allowed type set and should constrain it to safe, meaningful constructible types.

## Collections and command history

Generic `ICollection<T>` and non-generic `IList` paths support add/remove when the actual collection is mutable. Reordering is shown only for indexable ordered mutable collections (`IList` / `IList<T>`). Unordered sets can be added to and removed from but are not reorderable.

Add choices use `XmlArrayItemAttribute` metadata when present; otherwise the item type may be inferred from array/generic enumerable metadata. Only concrete value types or types with a public parameterless constructor are offered for automatic creation.

Indexed add/remove/reorder commands retain exact item identity and position for undo/redo. Reference items are compared by identity; value types and strings use value equality. Null entries can be removed and reordered. If external mutation invalidates the expected item/position, the command fails instead of mutating a different equal item. Non-indexed collection commands report failed removal rather than treating a no-op as success.

`CommandManager` provides `CanUndo`, `CanRedo`, `HasChanges`, `Do`, `Undo`, `Redo`, `SetSavePoint` and `Reset`. `PropertyUpdated` is emitted from editor-originated property/collection operations; a later `CommandManager.Undo()` / `Redo()` rerenders through `CommandExecuted` but does not synthesize another `PropertyUpdated` callback.

### Collapsible collection items (#654)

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

## Performance and limits

- Reflection metadata is cached by model type; values are read from the current object instance.
- Nested objects remain recursively editable, but each non-null complex property starts collapsed and defers its nested PropertyEditor subtree until expanded. The built-in enumerable editor materializes all collection rows as indexed entries; its row shell remains materialized even when nested item editors are deferred. It has no built-in collection-row virtualization, paging, async loading or remote provider.
- Arbitrary getter/setter exceptions are not hidden by a form-level error surface. Consumers own validation and error presentation.
- Collapsible complex groups reduce the initially mounted nested editor subtree, but every top-level reflected property and every collection row remains materialized. Each collapsed group recreates nested component-local transient state on reopen; the object model and root command history are retained. For large or remote collections, register an application-owned `IPropertyEditorProvider` custom editor; the demo shows a fixed-row `Virtualize` summary with a selected-item detail editor. Measure representative data rather than treating the 80-row sample as a benchmark.

## Styling and accessibility

The v3 stylesheet uses existing Bluent neutral, spacing, stroke and theme roles; no new global design token is introduced. Labels and nested content wrap at narrow widths, nested borders and spacing use logical inline properties, and empty/read-only states remain distinguishable. Forced-colors styling uses system `Canvas`/`CanvasText` values. Inputs continue to own their respective native/control keyboard interactions.

The demo route `/components/property-editors` includes categorized and flat models, numeric/text/boolean/enum editors, a read-only reference, nullable nested object creation/clear, collection add/remove/reorder with independently collapsible collection-item rows, independent lazy complex-property groups with nested examples and shared Undo/Redo, distinct null/empty states, Persian metadata in RTL and an opt-in 80-item custom virtualized approver editor (fixed 64px summary rows, async cancellation, empty/error/retry and separate nested detail editing).

## Migration and evidence

This is unreleased work isolated to `bluent-v3`. Existing 2.x source, reference pages, package assets and published NuGet packages are unchanged. See [design/API contract](../design/PROPERTYEDITOR-DESIGN-AND-API-CONTRACT.md), [API/asset inventory](../design/PROPERTYEDITOR-API-ASSET-INVENTORY.md), [migration M72](../design/MIGRATION-IMPACT-LEDGER.md), [Issue #483 evidence](../quality/evidence/issue-483/README.md) and [task Skill](../../../.agents/skills/bluent-v3-propertyeditor/SKILL.md).

## Integration status (2026-12-23)

PR #648 merged into the unreleased `bluent-v3` branch on 2026-12-13. This source integration is not a NuGet release. The older pre-merge status in the introductory note is superseded by this reconciliation.
