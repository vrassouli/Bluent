using Microsoft.AspNetCore.Components;
using Bluent.UI.Extensions;
using System.Reflection;

namespace Bluent.UI.Components.PropertyEditorComponent.Internal;

public partial class EnumPropertyEditor
{
    [Parameter] public PropertyInfo Property { get; set; } = null!;
    [Parameter] public object Object { get; set; } = null!;
    [Parameter] public EventCallback ValueUpdated { get; set; }
    [CascadingParameter] public Bluent.UI.Components.PropertyEditor Editor { get; set; } = default!;
    private string Value => Property.GetValue(Object)?.ToString() ?? string.Empty;

    private async Task OnValueChanged(string? newValue)
    {
        object? convertedValue = string.IsNullOrEmpty(newValue) ? null : Enum.Parse(Property.PropertyType.GetUnderlyingType(), newValue, ignoreCase: false);
        Editor.SetPropertyValue(Object, convertedValue, Property);
        await ValueUpdated.InvokeAsync();
    }
}
