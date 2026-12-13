namespace Bluent.UI.Demo.Pages.Components;

public sealed class PropertyEditorApprover
{
    public string Name { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public bool Active { get; set; }
    public string Email { get; set; } = string.Empty;
}

public abstract class PropertyEditorContact
{
    public string Notes { get; set; } = string.Empty;
}

public sealed class PropertyEditorPersonContact : PropertyEditorContact
{
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
}

public sealed class PropertyEditorServiceContact : PropertyEditorContact
{
    public string ServiceName { get; set; } = string.Empty;
    public string Endpoint { get; set; } = string.Empty;
}

public sealed class PropertyEditorRootContext
{
    public string DisplayName { get; set; } = string.Empty;
}