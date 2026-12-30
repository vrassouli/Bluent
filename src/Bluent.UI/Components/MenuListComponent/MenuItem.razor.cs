using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class MenuItem
{
    private static readonly HashSet<string> ReservedItemAttributes = new(StringComparer.OrdinalIgnoreCase)
    {
        "disabled",
        "href",
        "id",
        "class",
        "style",
        "role",
        "tabindex",
        "aria-disabled",
        "aria-haspopup",
        "aria-expanded",
        "aria-controls",
        "aria-checked",
        "data-bui-managed-menu-trigger",
        "onclick",
        "onkeydown",
        "onkeyup",
        "onkeypress"
    };

    private Popover? _subMenuPopover;

    [Parameter, EditorRequired]
    public string Title { get; set; } = default!;

    [Parameter]
    public EventCallback OnClick { get; set; }

    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    [Parameter]
    public IconDefinition? Icon { get; set; }

    [Parameter]
    public bool Checked { get; set; }

    [Parameter]
    public object? Data { get; set; }

    [CascadingParameter]
    public MenuList MenuList { get; set; } = default!;

    [CascadingParameter]
    public Popover? Popover { get; set; }

    [Parameter]
    public string? Href { get; set; }

    private bool IsLink => !string.IsNullOrEmpty(Href);

    private bool IsMenuItemDisabled => AdditionalAttributes?.Any(attribute =>
        string.Equals(attribute.Key, "disabled", StringComparison.OrdinalIgnoreCase) && attribute.Value is true) == true;

    private IEnumerable<KeyValuePair<string, object>> GetItemAttributes()
        => AdditionalAttributes?.Where(attribute => !ReservedItemAttributes.Contains(attribute.Key)) ?? [];

    private string? GetAriaDisabled() => IsMenuItemDisabled ? "true" : null;

    protected override void OnInitialized()
    {
        if (MenuList is null)
            throw new InvalidOperationException($"'{nameof(MenuItem)}' component should be nested in a '{nameof(Components.Menu)}' component.");

        MenuList.Add(this);
        base.OnInitialized();
    }

    public override ValueTask DisposeAsync()
    {
        MenuList.Remove(this);
        return base.DisposeAsync();
    }

    protected override void OnAfterRender(bool firstRender)
    {
        if (firstRender && ChildContent != null && _subMenuPopover != null)
            _subMenuPopover.SetTrigger(this);

        base.OnAfterRender(firstRender);
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "menu-item";
        if (IsMenuItemDisabled)
            yield return "disabled";
    }

    private async Task ClickHandler()
    {
        if (IsMenuItemDisabled)
            return;

        if (ChildContent is not null)
        {
            // The shared Popover owns submenu rendering, positioning and focus.
            // Awaiting the open keeps the first click deterministic in InteractiveServer.
            if (_subMenuPopover is not null)
                await _subMenuPopover.ShowAsync();
            return;
        }

        // Close before invoking the consumer callback. In InteractiveWebAssembly,
        // the callback can synchronously rerender menu content; closing first keeps
        // the Popover owner and its JS interop reference alive for the close request.
        if (Popover != null)
        {
            await Popover.CloseAsync();
            // KeepSurface hides through JS without a component-tree removal.
            // Flush that close render before the consumer can rerender its menu.
            await InvokeAsync(StateHasChanged);
        }

        await OnClick.InvokeAsync();
    }

    private string GetItemTag()
    {
        if (IsLink && !IsMenuItemDisabled)
            return "a";

        return "div";
    }
}
