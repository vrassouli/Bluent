using System.Collections;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Globalization;
using System.Reflection;
using Bluent.UI.Services.Abstractions;
using Bluent.Core;
using Bluent.UI.Components.PropertyEditorComponent;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
namespace Bluent.UI.Components.PropertyEditorComponent.Internal;
public partial class PropertyEditorItem
{
    private static readonly HashSet<Type> NumericTypes = [typeof(sbyte), typeof(byte), typeof(short), typeof(ushort), typeof(int), typeof(uint), typeof(long), typeof(ulong), typeof(float), typeof(double), typeof(decimal)];
    [Parameter] public PropertyInfo Property { get; set; } = null!;
    [Parameter] public object Object { get; set; } = null!;
    [Parameter] public int LabelWidth { get; set; } = 120;
    [Parameter] public EventCallback ValueUpdated { get; set; }
    [CascadingParameter(Name = "PropertyEditorReadOnly")] public bool ParentReadOnly { get; set; }
    [Inject] private IServiceProvider Services { get; set; } = default!;
    [CascadingParameter] public PropertyEditor Editor { get; set; } = default!;
    private Type PropertyType => Nullable.GetUnderlyingType(Property.PropertyType) ?? Property.PropertyType;
    private bool IsEnumerable => Property.PropertyType != typeof(string) && typeof(IEnumerable).IsAssignableFrom(Property.PropertyType);
    private bool IsComplexType => !IsSimpleType(PropertyType);

    // Preserve the previously public helper signature for consumers that referenced this
    // renderer type directly, while sharing the expanded v3 supported-simple-type rules.
    public bool IsSimpleType(Type type) => IsSimpleTypeCore(type);

    private static bool IsSimpleTypeCore(Type type) => type.IsPrimitive || type.IsEnum || type == typeof(string) || type == typeof(decimal) || type == typeof(DateTime) || type == typeof(DateOnly) || type == typeof(TimeOnly) || type == typeof(Guid) || type == typeof(TimeSpan) || type == typeof(Uri) || type == typeof(System.Xml.XmlQualifiedName);
    private string InputId => Editor.GetInputId(Property);
    private bool IsReadOnly => ParentReadOnly || !IsEditable();
    private bool IsNumeric => NumericTypes.Contains(PropertyType);
    private IReadOnlyList<Type> RegisteredTypes => (Services.GetService(typeof(IPropertyEditorTypeRegistry)) as IPropertyEditorTypeRegistry)?.GetPossibleTypes(PropertyType) ?? Array.Empty<Type>();
    private bool HasRegisteredTypes => RegisteredTypes.Count > 0;
    private Type? CustomEditorType => (Services.GetService(typeof(IPropertyEditorProvider)) as IPropertyEditorProvider)?.GetEditorComponentType(Property);
    private Type NumericEditorType => typeof(NumericPropertyEditor<>).MakeGenericType(PropertyType);
    private IDictionary<string, object> NumericEditorParameters => new Dictionary<string, object> { ["Property"] = Property, ["Object"] = Object, ["ValueUpdated"] = ValueUpdated };
    private bool IsEditable() { if (Property.GetCustomAttribute<EditableAttribute>() is { AllowEdit: false }) return false; if (Property.GetCustomAttribute<ReadOnlyAttribute>() is { IsReadOnly: true }) return false; return Property.SetMethod?.IsPublic == true || IsEnumerable; }
    private IDictionary<string, object> GetDynamicEditorParameters() => new Dictionary<string, object> { ["Property"] = Property, ["Object"] = Object, ["LabelWidth"] = LabelWidth, ["ValueUpdated"] = ValueUpdated };
    private string DisplayValue { get { var value = Property.GetValue(Object); return value is IFormattable formattable ? formattable.ToString(null, CultureInfo.CurrentCulture) ?? string.Empty : value?.ToString() ?? string.Empty; } }
}
