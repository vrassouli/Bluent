using Bluent.UI.Extensions;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;
using System.Reflection;
namespace Bluent.UI.Components.PropertyEditorComponent.Internal;
public partial class RegisteredPropertyTypeEditor
{
    [Parameter] public PropertyInfo Property { get; set; } = null!;
    [Parameter] public object Object { get; set; } = null!;
    [Parameter] public int LabelWidth { get; set; } = 120;
    [Parameter] public string InputId { get; set; } = string.Empty;
    [Parameter] public bool IsReadOnly { get; set; }
    [Parameter] public EventCallback ValueUpdated { get; set; }
    [CascadingParameter] public Bluent.UI.Components.PropertyEditor Editor { get; set; } = default!;
    [Inject] private IPropertyEditorTypeRegistry TypeRegistry { get; set; } = default!;
    private string? SelectedType => GetCurrentType()?.FullName;
    private object? GetPropertyValue() => Property.GetValue(Object);
    private IReadOnlyList<Type> GetPossibleTypes() => TypeRegistry.GetPossibleTypes(Property.PropertyType);
    private Type? GetCurrentType() => GetPropertyValue()?.GetType();
    private async Task OnSelectedTypeChanged(string? typeName)
    {
        var type = GetPossibleTypes().FirstOrDefault(candidate => candidate.FullName == typeName);
        if (string.IsNullOrEmpty(typeName))
        {
            if (!Property.PropertyType.IsValueType || Nullable.GetUnderlyingType(Property.PropertyType) is not null)
            { Editor.SetPropertyValue(Object, null, Property); await ValueUpdated.InvokeAsync(); }
            return;
        }
        if (type is null || type.IsAbstract || type.IsInterface || (!type.IsValueType && type.GetConstructor(Type.EmptyTypes) is null)) return;
        if (Activator.CreateInstance(type) is { } instance)
        { Editor.SetPropertyValue(Object, instance, Property); await ValueUpdated.InvokeAsync(); }
    }
}
