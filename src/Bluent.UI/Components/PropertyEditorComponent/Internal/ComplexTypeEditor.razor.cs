using System.Reflection;
using Bluent.UI.Extensions;
using Humanizer;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components.PropertyEditorComponent.Internal;

public partial class ComplexTypeEditor
{
    [Parameter] public PropertyInfo Property { get; set; } = null!;
    [Parameter] public object Object { get; set; } = null!;
    [Parameter] public bool IsReadOnly { get; set; }
    [Parameter] public EventCallback ValueUpdated { get; set; }

    [CascadingParameter]
    public Bluent.UI.Components.PropertyEditor Editor { get; set; } = default!;

    private bool _isExpanded;

    private object? Value => Property.GetValue(Object);
    private string DisplayName => Property.GetDisplayName().Humanize(LetterCasing.Sentence);
    private string? ValueTypeName => Value?.GetType().Name.Humanize(LetterCasing.Title);
    private Type ConstructionType => Nullable.GetUnderlyingType(Property.PropertyType) ?? Property.PropertyType;

    private bool CanClear => !IsReadOnly
        && Property.SetMethod?.IsPublic == true
        && (!Property.PropertyType.IsValueType || Nullable.GetUnderlyingType(Property.PropertyType) is not null);

    private bool CanCreate => !IsReadOnly
        && Property.SetMethod?.IsPublic == true
        && (ConstructionType.IsValueType || ConstructionType.GetConstructor(Type.EmptyTypes) is not null);

    private async Task ClearValue()
    {
        if (!CanClear || Value is null)
            return;

        _isExpanded = false;
        Editor.SetPropertyValue(Object, null, Property);
        await ValueUpdated.InvokeAsync();
    }

    private async Task CreateValue()
    {
        if (!CanCreate || Value is not null)
            return;

        if (Activator.CreateInstance(ConstructionType) is { } instance)
        {
            _isExpanded = true;
            Editor.SetPropertyValue(Object, instance, Property);
            await ValueUpdated.InvokeAsync();
        }
    }
}
