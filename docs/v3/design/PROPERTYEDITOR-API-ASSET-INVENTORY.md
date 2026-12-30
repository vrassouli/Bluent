# PropertyEditor — public API and asset inventory (#483)

> Source-backed inventory for the unreleased v3 task branch. Verify every item against the exact task head before merging.

## Component surface

| Kind | Symbol / member | Source | Status |
| --- | --- | --- | --- |
| Component | `Bluent.UI.Components.PropertyEditor` | `PropertyEditor.razor(.cs)` | Public |
| Parameter | `Object : object?` | `PropertyEditor.razor.cs` | Public, default null |
| Parameter | `EditorRootObject : object?` | `PropertyEditor.razor.cs` | Public, optional root cascade |
| Parameter | `Categorize : bool` | `PropertyEditor.razor.cs` | Public, default true |
| Parameter | `LabelWidth : int` | `PropertyEditor.razor.cs` | Public, default 120 |
| Parameter | `PropertyUpdated : EventCallback` | `PropertyEditor.razor.cs` | Public |
| Parameter | `CommandManager : Bluent.Core.CommandManager?` | `PropertyEditor.razor.cs` | Public, optional |
| Method | `SetPropertyValue<T>(object, T?, Expression<Func<T>>)` | `PropertyEditor.razor.cs` | Public |
| Method | `SetPropertyValue(object, object?, params PropertyInfo[])` | `PropertyEditor.razor.cs` | Public |
| Method | `CreateSetPropertyValueCommand<T>(object, T?, Expression<Func<T>>)` | `PropertyEditor.razor.cs` | Public |
| Method | `CreateSetPropertyValueCommand(object, object?, params PropertyInfo[])` | `PropertyEditor.razor.cs` | Public |
| Method | `AddToCollection(object, object)` | `PropertyEditor.razor.cs` | Public |
| Method | `GetAddToCollectionCommand<T>(ICollection<T>, T)` | `PropertyEditor.razor.cs` | Public |
| Method | `RemoveFromCollection(object, object?)` | `PropertyEditor.razor.cs` | Public |
| Method | `GetRemoveFromCollectionCommand<T>(ICollection<T>, T)` | `PropertyEditor.razor.cs` | Public |
| Method | `ReorderCollection(IEnumerable, object?, int)` | `PropertyEditor.razor.cs` | Public |
| Method | `Do(ICommand)` | `PropertyEditor.razor.cs` | Public |
| Interface | `IPropertyEditorProvider.GetEditorComponentType(PropertyInfo)` | `Services/Abstractions/IPropertyEditorProvider.cs` | Public extension point |
| Interface | `IPropertyEditorTypeRegistry.GetPossibleTypes(Type)` | `Services/Abstractions/IPropertyEditorTypeRegistry.cs` | Public extension point |
| Command | `SetPropertyCommand` | `PropertyEditorComponent/SetPropertyCommand.cs` | Public |
| Command | `AddToCollectionCommand` | `PropertyEditorComponent/AddToCollectionCommand.cs` | Public |
| Command | `RemoveFromCollectionCommand` | `PropertyEditorComponent/RemoveFromCollectionCommand.cs` | Public |
| Command | `ReorderCollectionCommand` | `PropertyEditorComponent/RemoveFromCollectionCommand.cs` | Public |

Inherited members: `Id`, `Class`, `Style`, `AdditionalAttributes`, `SetStateHasChanged()` from `Bluent.Core.BluentComponentBase`. No Tooltip member is inherited by this component. `PropertyEditorContext` and `PropertyEditorCategory` are `internal`; they are not public API.

## Reviewed v3 CLR contract additions

The root `PropertyEditor` retains exactly the six existing direct Blazor parameters (`Object`, `EditorRootObject`, `Categorize`, `LabelWidth`, `PropertyUpdated`, `CommandManager`). Its root-owned `IAsyncDisposable.DisposeAsync()` is now a declared public lifecycle member so the CommandManager subscription is detached deterministically. Existing consumers do not call this themselves; Blazor owns component disposal.

The compiled v3 CLR inventory also tracks additive members on public Razor renderer types that already existed in the `Bluent.UI.Components.PropertyEditorComponent.Internal` namespace. They remain `internal-path-review` CLR exports, not independently supported top-level consumer components:

| Existing renderer CLR type | Reviewed additive member(s) | Purpose |
| --- | --- | --- |
| `ComplexTypeEditor` | `[Parameter] IsReadOnly : bool` | Carry parent read-only state into nested object rendering. |
| `EnumerableEditor` | `[Parameter] IsReadOnly : bool` | Prevent collection mutations when the parent editor is read-only. |
| `PropertyEditorItem` | `[CascadingParameter] Editor : PropertyEditor`; `[CascadingParameter] ParentReadOnly : bool` | Use the owning root command/context and inherit the read-only cascade. |
| `RegisteredPropertyTypeEditor` | `[Parameter] InputId : string`; `[Parameter] IsReadOnly : bool` | Stable accessible control association and consistent readonly rendering. |
| `TextPropertyEditor` | `[Parameter] InputId : string` | Stable label/control association. |

The previously public instance method `PropertyEditorItem.IsSimpleType(Type)` is retained with the same signature; the v3 implementation expands the recognised simple-type set to `DateOnly`, `TimeOnly` and `Uri` as well. These helper exports are recorded because CLR visibility is real API surface, but their namespace/classification does not promote them to the supported app composition API. The candidate metadata was generated to a temporary file and compared against the prior canonical snapshot before the one-family update: no CLR type, existing property, existing method, base, constructor or event is removed or altered; the only changes are one new root lifecycle method and seven additive helper properties. Across the combined DockPanel M70, MediaQuery M71 and PropertyEditor M72 updates, component property/method totals move from **846/202** to **854/203** (+8 properties / +1 method): DockPanel contributes one additive component property; PropertyEditor contributes seven additive renderer-helper properties and one root lifecycle method. The inventory remains at 140 component types, 8 shared bases / 23 shared-base properties, 139 constructors and 13 events.

## Runtime editor types

| Source type | Rendered editor |
| --- | --- |
| registered derived type | `RegisteredPropertyTypeEditor` |
| custom provider component | `DynamicComponent` |
| enumerable other than string | `EnumerableEditor` |
| complex object | `ComplexTypeEditor` + nested `PropertyEditor` |
| string/char/date/time/guid/timespan/uri | `TextPropertyEditor` / `TextField` |
| supported numeric primitive/decimal | `NumericPropertyEditor<TValue>` / `NumericField<TValue>` |
| bool / nullable bool | `BoolPropertyEditor` / `Checkbox` |
| enum | `EnumPropertyEditor` / `SelectField` |
| unsupported simple type | read-only `output` |

## File / asset inventory

| Asset | Path | Purpose |
| --- | --- | --- |
| Root Razor | `src/Bluent.UI/Components/PropertyEditorComponent/PropertyEditor.razor` | Categorized / flat root composition and cascades |
| Root code | `src/Bluent.UI/Components/PropertyEditorComponent/PropertyEditor.razor.cs` | Reflection context, public methods, command subscription lifecycle |
| Reflection | `PropertyEditorContext.cs`, `PropertyEditorCategory.cs` | Type metadata and grouping (internal) |
| Property renderer | `Internal/PropertyEditorItem.razor(.cs)` | Read-only/editable branch selection |
| Text/number/bool/enum | `Internal/*PropertyEditor.razor(.cs)` | Existing child input wrappers |
| Complex/collection | `Internal/ComplexTypeEditor*`, `Internal/EnumerableEditor*` | Nested editor and collection rows |
| Command helpers | `CollectionCommandHelpers.cs` | Generic/non-generic collection access |
| Commands | `SetPropertyCommand.cs`, `AddToCollectionCommand.cs`, `RemoveFromCollectionCommand.cs` | Command history operations |
| Component SCSS | `src/Bluent.UI/Styles/Components/_property-editor.scss` | Responsive, nested, readonly and forced-colors styles |
| Compiled styles | `src/Bluent.UI/Styles/Components/components.css`, bundled `wwwroot/bluent.ui.components.css` and minified equivalent | Existing shipped stylesheet pipeline |
| Demo page | `src/Bluent.UI.Demo.Pages/Pages/Components/PropertyEditors.razor` | Full usage specimen |
| Demo navigation | `src/Bluent.UI.Demo.Pages/Layout/Side.razor` | PropertyEditor link |
| Renderer tests | `tests/RegexSampleGeneratorTest/PropertyEditorRenderSemanticsTests.cs` | Public surface and DOM rendering contracts |
| Command tests | `tests/RegexSampleGeneratorTest/PropertyEditorCollectionCommandTests.cs` | Exact index/identity, null and undo/redo regressions |

## External dependencies and boundaries

No new JavaScript, npm package, font, icon asset, global token or service registration is introduced by this task. The page consumes existing Bluent controls, reflection metadata and `Bluent.Core.CommandManager`. Data loading, remote validation, persistence, authorization, save UX and large-result virtualization remain consumer-owned.
