using System.Collections;
using System.Reflection;
using System.Xml.Serialization;
using Microsoft.AspNetCore.Components;
namespace Bluent.UI.Components.PropertyEditorComponent.Internal;
public partial class EnumerableEditor : ComponentBase
{
    [Parameter] public PropertyInfo Property { get; set; } = null!;
    [Parameter] public object Object { get; set; } = null!;
    [Parameter] public bool IsReadOnly { get; set; }
    [Parameter] public EventCallback ValueUpdated { get; set; }
    [CascadingParameter] public Bluent.UI.Components.PropertyEditor Editor { get; set; } = default!;
    private IEnumerable? Value => Property.GetValue(Object) as IEnumerable;
    private IReadOnlyList<(object? Item, int Index)> Items => Value?.Cast<object?>().Select((item, index) => (item, index)).ToArray() ?? Array.Empty<(object?, int)>();
    private int Count => Value switch { ICollection collection => collection.Count, null => 0, _ when Value.GetType().GetProperty("Count") is { } count => Convert.ToInt32(count.GetValue(Value)), _ => Value.Cast<object?>().Count() };
    private IReadOnlyList<Type> ItemTypes => GetItemTypes().Distinct().OrderBy(type => type.Name).ToArray();
    private bool IsCollection => Value is not null && (Value is ICollection || Value.GetType().GetInterfaces().Any(type => type.IsGenericType && type.GetGenericTypeDefinition() == typeof(ICollection<>)));
    private bool IsCollectionReadOnly => Value is null || CollectionCommandHelpers.IsReadOnly(Value);
    private bool CanAdd => !IsReadOnly && !IsCollectionReadOnly && IsCollection && ItemTypes.Count > 0;
    private bool CanRemove => !IsReadOnly && !IsCollectionReadOnly && IsCollection;
    private bool CanMove => !IsReadOnly && !IsCollectionReadOnly && Value is not null && CollectionCommandHelpers.SupportsIndexedMutation(Value);
    private object GetItemKey(object? item, int index) => item is null || item.GetType().IsValueType ? index : item;
    private bool CanGoUp(int index) => CanMove && index > 0;
    private bool CanGoDown(int index) => CanMove && index >= 0 && index < Count - 1;
    private async Task AddItem(Type itemType) { if (!CanAdd || !ItemTypes.Contains(itemType)) return; if (Activator.CreateInstance(itemType) is { } item) { Editor.AddToCollection(Value!, item); await ValueUpdated.InvokeAsync(); } }
    private async Task RemoveItem(object? item, int index) { if (!CanRemove) return; Editor.Do(new RemoveFromCollectionCommand(Value!, item, index)); await ValueUpdated.InvokeAsync(); }
    private async Task GoUp(object? item, int index) { if (!CanGoUp(index)) return; Editor.Do(new ReorderCollectionCommand(Value!, item, index - 1, index)); await ValueUpdated.InvokeAsync(); }
    private async Task GoDown(object? item, int index) { if (!CanGoDown(index)) return; Editor.Do(new ReorderCollectionCommand(Value!, item, index + 1, index)); await ValueUpdated.InvokeAsync(); }
    private IEnumerable<Type> GetItemTypes()
    {
        var configuredTypes = Property.GetCustomAttributes<XmlArrayItemAttribute>().Select(attribute => attribute.Type).OfType<Type>().ToArray();
        var declaredItemType = configuredTypes.Length > 0 ? null : Property.PropertyType.IsArray ? Property.PropertyType.GetElementType() : Property.PropertyType.GetInterfaces().Append(Property.PropertyType).Where(type => type.IsGenericType).Where(type => type.GetGenericTypeDefinition() == typeof(IEnumerable<>) || type.GetGenericTypeDefinition() == typeof(ICollection<>) || type.GetGenericTypeDefinition() == typeof(IList<>)).Select(type => type.GetGenericArguments()[0]).Distinct().SingleOrDefault();
        foreach (var type in configuredTypes.Length > 0 ? configuredTypes : declaredItemType is null ? [] : [declaredItemType])
        {
            if (type.IsAbstract || type.IsInterface) continue;
            if (type.IsValueType || type.GetConstructor(Type.EmptyTypes) is not null) yield return type;
        }
    }
}
