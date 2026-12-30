using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using System.Reflection;

namespace Bluent.UI.Components.PropertyEditorComponent.Internal;

public partial class NumericPropertyEditor<TValue> where TValue : struct
{
    [Parameter] public PropertyInfo Property { get; set; } = null!;
    [Parameter] public object Object { get; set; } = null!;
    [Parameter] public EventCallback ValueUpdated { get; set; }
    [CascadingParameter] public Bluent.UI.Components.PropertyEditor Editor { get; set; } = default!;
    private TValue? Value => Property.GetValue(Object) is { } value ? (TValue)value : null;

    private async Task OnValueChanged(TValue? newValue)
    {
        Editor.SetPropertyValue(Object, newValue, Property);
        await ValueUpdated.InvokeAsync();
    }
}
