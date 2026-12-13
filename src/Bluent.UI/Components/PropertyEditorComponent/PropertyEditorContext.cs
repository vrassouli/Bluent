using System.Collections;
using System.Collections.Concurrent;
using System.ComponentModel;
using System.Reflection;
using Bluent.UI.Extensions;

namespace Bluent.UI.Components.PropertyEditorComponent;

internal sealed class PropertyEditorContext
{
    private const string DefaultCategory = "General";
    private static readonly ConcurrentDictionary<Type, PropertyInfo[]> PropertyCache = new();

    private readonly List<PropertyEditorCategory> _categories = [];

    public IEnumerable<PropertyEditorCategory> Categories =>
        _categories.OrderBy(category => category.Name != DefaultCategory).ThenBy(category => category.Name);

    public IEnumerable<PropertyInfo> Properties =>
        _categories.SelectMany(category => category.Properties).OrderBy(property => property.GetDisplayName());

    public PropertyEditorContext(Type type)
    {
        ArgumentNullException.ThrowIfNull(type);

        foreach (var property in GetProperties(type))
        {
            var category = GetCategory(property);
            category.AddProperty(property);
        }
    }

    private static PropertyInfo[] GetProperties(Type type) =>
        PropertyCache.GetOrAdd(type, static objectType =>
            objectType
                .GetProperties(BindingFlags.Public | BindingFlags.Instance)
                .Where(property =>
                    property.GetIndexParameters().Length == 0 &&
                    property.GetMethod?.IsPublic == true)
                .Where(property =>
                    property.GetCustomAttribute<BrowsableAttribute>() is not { Browsable: false })
                .OrderBy(property => property.Name, StringComparer.Ordinal)
                .ToArray());

    private PropertyEditorCategory GetCategory(PropertyInfo property)
    {
        var categoryName = property.GetCustomAttribute<CategoryAttribute>()?.Category ?? DefaultCategory;
        var category = _categories.FirstOrDefault(candidate => candidate.Name == categoryName);
        if (category is not null)
            return category;

        category = new PropertyEditorCategory(categoryName);
        _categories.Add(category);
        return category;
    }
}
