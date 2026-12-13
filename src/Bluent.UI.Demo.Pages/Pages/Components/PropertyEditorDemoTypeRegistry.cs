using Bluent.UI.Services.Abstractions;

namespace Bluent.UI.Demo.Pages.Components;

public sealed class PropertyEditorDemoTypeRegistry : IPropertyEditorTypeRegistry
{
    private static readonly IReadOnlyList<Type> ContactTypes =
    [
        typeof(PropertyEditorPersonContact),
        typeof(PropertyEditorServiceContact)
    ];

    public IReadOnlyList<Type> GetPossibleTypes(Type baseType) =>
        baseType == typeof(PropertyEditorContact) ? ContactTypes : Array.Empty<Type>();
}
