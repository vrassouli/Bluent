using System.Reflection;
using Bluent.UI.Services.Abstractions;

namespace Bluent.UI.Demo.Pages.Components;

public sealed class PropertyEditorDemoProvider : IPropertyEditorProvider
{
    public Type? GetEditorComponentType(PropertyInfo propertyInfo) =>
        propertyInfo.Name == "RootContextHint"
            ? typeof(PropertyEditorRootContextEditor)
            : propertyInfo.PropertyType == typeof(List<PropertyEditorApprover>)
                ? typeof(VirtualizedApproversEditor)
                : null;
}
