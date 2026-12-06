using Bluent.UI.Enums;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class MenuItem
{
    private Popover? _subMenuPopover;
    private bool _internalChecked;
    private bool _lastParameterChecked;

    [Parameter, EditorRequired]
    public string Title { get; set; } = default!;

    [Parameter]
    public EventCallback OnClick { get; set; }

    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    [Parameter]
    public IconDefinition? Icon { get; set; }

    /// <summary>Gets or sets the current checked state for checkbox and radio menu items.</summary>
    [Parameter]
    public bool Checked { get; set; }

    /// <summary>Raised when a checkable menu item's state changes.</summary>
    [Parameter]
    public EventCallback<bool> CheckedChanged { get; set; }

    /// <summary>Gets or sets the semantic interaction role of this item.</summary>
    [Parameter]
    public MenuItemRole Role { get; set; } = MenuItemRole.MenuItem;

    [Parameter]
    public object? Data { get; set; }

    [CascadingParameter]
    public MenuList MenuList { get; set; } = default!;

    [CascadingParameter]
    public Popover? Popover { get; set; }

    [CascadingParameter(Name = "BluentMenuRootPopover")]
    public Popover? RootMenuPopover { get; set; }

    [Parameter]
    public string? Href { get; set; }

    private bool IsLink => !string.IsNullOrEmpty(Href);
    private bool IsCheckable => Role is MenuItemRole.MenuItemCheckbox or MenuItemRole.MenuItemRadio;
    private bool IsItemChecked => IsCheckable && CheckedChanged.HasDelegate ? Checked : IsCheckable ? _internalChecked : Checked;
    internal bool ShouldRenderSelectionIndicator => Checked || IsCheckable;

    protected override void OnInitialized()
    {
        if (MenuList is null)
            throw new InvalidOperationException($"'{nameof(MenuItem)}' component should be nested in a '{nameof(Components.Menu)}' component.");

        MenuList.Add(this);
        base.OnInitialized();
    }

    protected override void OnParametersSet()
    {
        if (_lastParameterChecked != Checked)
            _internalChecked = Checked;

        _lastParameterChecked = Checked;

        if (ChildContent is not null && IsCheckable)
            throw new InvalidOperationException($"A {nameof(MenuItem)} with a submenu cannot use a checkable {nameof(Role)}.");

        if (IsLink && IsCheckable)
            throw new InvalidOperationException($"A linked {nameof(MenuItem)} cannot use a checkable {nameof(Role)}.");

        base.OnParametersSet();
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
        if (IsDisabled)
            yield return "disabled";
        if (Role == MenuItemRole.MenuItemCheckbox)
            yield return "checkable";
        else if (Role == MenuItemRole.MenuItemRadio)
            yield return "checkable radio";
    }

    private string GetAriaRole() => Role switch
    {
        MenuItemRole.MenuItemCheckbox => "menuitemcheckbox",
        MenuItemRole.MenuItemRadio => "menuitemradio",
        _ => "menuitem"
    };

    private IEnumerable<KeyValuePair<string, object>> GetItemAdditionalAttributes()
    {
        return AdditionalAttributes?.Where(attribute =>
            !string.Equals(attribute.Key, "role", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "tabindex", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-checked", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-disabled", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-haspopup", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-expanded", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-controls", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "data-bui-managed-menu-trigger", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "id", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "class", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "style", StringComparison.OrdinalIgnoreCase))
            ?? [];
    }

    private async Task ClickHandler()
    {
        if (IsDisabled)
            return;

        if (ChildContent is not null)
        {
            if (_subMenuPopover is not null)
                await _subMenuPopover.ShowAsync();
            return;
        }

        if (IsCheckable)
        {
            var nextChecked = Role == MenuItemRole.MenuItemRadio || !IsItemChecked;
            if (!CheckedChanged.HasDelegate)
                _internalChecked = nextChecked;

            await CheckedChanged.InvokeAsync(nextChecked);
            await OnClick.InvokeAsync();
            return;
        }

        // Close before invoking the consumer callback. In InteractiveWebAssembly, the callback
        // can synchronously rerender menu content; closing first keeps the owner alive.
        var menuPopover = RootMenuPopover ?? Popover;
        if (menuPopover != null)
            await menuPopover.CloseMenuStackAsync();

        await OnClick.InvokeAsync();
    }

    private string GetSelectionIndicatorClass() => Role == MenuItemRole.MenuItemRadio
        ? "checked radio-indicator"
        : "checked";

    private string GetItemTag()
    {
        if (IsLink && !IsDisabled)
            return "a";

        return "div";
    }
}
