using System.Collections;
using System.ComponentModel;
using System.Globalization;
using System.Reflection;
using System.Xml.Serialization;
using Bluent.UI.Services.Abstractions;
using Humanizer;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components.PropertyEditorComponent.Internal;

public partial class EnumerableEditor : ComponentBase
{
    private static readonly HashSet<Type> SummaryValueTypes =
    [
        typeof(string), typeof(char), typeof(bool), typeof(Guid), typeof(DateTime),
        typeof(DateOnly), typeof(TimeOnly), typeof(TimeSpan), typeof(Uri),
        typeof(sbyte), typeof(byte), typeof(short), typeof(ushort), typeof(int),
        typeof(uint), typeof(long), typeof(ulong), typeof(float), typeof(double), typeof(decimal)
    ];

    private IReadOnlyList<CollectionItemIdentity> _itemIdentities = Array.Empty<CollectionItemIdentity>();

    [Parameter] public PropertyInfo Property { get; set; } = null!;
    [Parameter] public object Object { get; set; } = null!;
    [Parameter] public bool IsReadOnly { get; set; }
    [Parameter] public EventCallback ValueUpdated { get; set; }
    [CascadingParameter] public Bluent.UI.Components.PropertyEditor Editor { get; set; } = default!;

    private IEnumerable? Value => Property.GetValue(Object) as IEnumerable;
    private IReadOnlyList<CollectionItemEntry> Items => _itemIdentities
        .Select((identity, index) => new CollectionItemEntry(identity.Item, index, identity.Key))
        .ToArray();
    private int Count => Value switch
    {
        ICollection collection => collection.Count,
        null => 0,
        _ when Value.GetType().GetProperty("Count") is { } count => Convert.ToInt32(count.GetValue(Value)),
        _ => Value.Cast<object?>().Count()
    };
    private IReadOnlyList<Type> ItemTypes => GetItemTypes().Distinct().OrderBy(type => type.Name).ToArray();
    private bool IsCollection => Value is not null && (Value is ICollection || Value.GetType().GetInterfaces().Any(type => type.IsGenericType && type.GetGenericTypeDefinition() == typeof(ICollection<>)));
    private bool IsCollectionReadOnly => Value is null || CollectionCommandHelpers.IsReadOnly(Value);
    private bool CanAdd => !IsReadOnly && !IsCollectionReadOnly && IsCollection && ItemTypes.Count > 0;
    private bool CanRemove => !IsReadOnly && !IsCollectionReadOnly && IsCollection;
    private bool CanMove => !IsReadOnly && !IsCollectionReadOnly && Value is not null && CollectionCommandHelpers.SupportsIndexedMutation(Value);

    protected override void OnParametersSet()
    {
        base.OnParametersSet();

        _itemIdentities = CollectionItemIdentityReconciler.Reconcile(
            Value?.Cast<object?>() ?? Enumerable.Empty<object?>(),
            _itemIdentities);
    }

    private bool CanGoUp(int index) => CanMove && index > 0;
    private bool CanGoDown(int index) => CanMove && index >= 0 && index < Count - 1;

    private string GetItemHeader(object? item, int index)
    {
        if (item is null)
            return $"Item {index + 1} · Empty value";

        if (item is string text)
            return string.IsNullOrWhiteSpace(text) ? $"String item {index + 1}" : text;

        var itemType = item.GetType();

        if (SummaryValueTypes.Contains(itemType) || itemType.IsEnum)
        {
            var formatted = item is IFormattable formattable
                ? formattable.ToString(null, CultureInfo.CurrentCulture)
                : item.ToString();

            if (!string.IsNullOrWhiteSpace(formatted))
                return formatted;
        }

        var summaryProperties = itemType
            .GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.CanRead &&
                               property.GetIndexParameters().Length == 0 &&
                               SummaryValueTypes.Contains(Nullable.GetUnderlyingType(property.PropertyType) ?? property.PropertyType))
            .OrderBy(GetSummaryPropertyPriority)
            .ThenBy(property => property.Name, StringComparer.Ordinal);

        foreach (var summaryProperty in summaryProperties)
        {
            try
            {
                var value = summaryProperty.GetValue(item);
                var formatted = value is IFormattable formattable
                    ? formattable.ToString(null, CultureInfo.CurrentCulture)
                    : value?.ToString();

                if (!string.IsNullOrWhiteSpace(formatted))
                    return formatted;
            }
            catch (Exception)
            {
                // A summary is supplementary; a consumer getter must not break collection rendering.
            }
        }

        return $"{itemType.Name.Humanize()} {index + 1}";
    }

    private static int GetSummaryPropertyPriority(PropertyInfo property)
    {
        if (property.Name.Equals("Name", StringComparison.OrdinalIgnoreCase)) return 0;
        if (property.Name.Equals("Title", StringComparison.OrdinalIgnoreCase)) return 1;
        if (property.Name.Equals("DisplayName", StringComparison.OrdinalIgnoreCase)) return 2;
        if (property.Name.Equals("Text", StringComparison.OrdinalIgnoreCase)) return 3;
        return property.GetCustomAttribute<DisplayNameAttribute>() is not null ? 4 : 5;
    }

    private async Task AddItem(Type itemType)
    {
        if (!CanAdd || !ItemTypes.Contains(itemType))
            return;

        if (Activator.CreateInstance(itemType) is { } item)
        {
            Editor.AddToCollection(Value!, item);
            await ValueUpdated.InvokeAsync();
        }
    }

    private async Task RemoveItem(object? item, int index)
    {
        if (!CanRemove)
            return;

        Editor.Do(new RemoveFromCollectionCommand(Value!, item, index));
        await ValueUpdated.InvokeAsync();
    }

    private async Task GoUp(object? item, int index)
    {
        if (!CanGoUp(index))
            return;

        Editor.Do(new ReorderCollectionCommand(Value!, item, index - 1, index));
        await ValueUpdated.InvokeAsync();
    }

    private async Task GoDown(object? item, int index)
    {
        if (!CanGoDown(index))
            return;

        Editor.Do(new ReorderCollectionCommand(Value!, item, index + 1, index));
        await ValueUpdated.InvokeAsync();
    }

    private IEnumerable<Type> GetItemTypes()
    {
        var configuredTypes = Property.GetCustomAttributes<XmlArrayItemAttribute>().Select(attribute => attribute.Type).OfType<Type>().ToArray();
        var declaredItemType = configuredTypes.Length > 0 ? null : Property.PropertyType.IsArray ? Property.PropertyType.GetElementType() : Property.PropertyType.GetInterfaces().Append(Property.PropertyType).Where(type => type.IsGenericType).Where(type => type.GetGenericTypeDefinition() == typeof(IEnumerable<>) || type.GetGenericTypeDefinition() == typeof(ICollection<>) || type.GetGenericTypeDefinition() == typeof(IList<>)).Select(type => type.GetGenericArguments()[0]).Distinct().SingleOrDefault();

        foreach (var type in configuredTypes.Length > 0 ? configuredTypes : declaredItemType is null ? [] : [declaredItemType])
        {
            if (type.IsAbstract || type.IsInterface)
                continue;

            if (type.IsValueType || type.GetConstructor(Type.EmptyTypes) is not null)
                yield return type;
        }
    }

    private sealed record CollectionItemEntry(object? Item, int Index, object Key);
}
