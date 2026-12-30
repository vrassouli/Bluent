using Bluent.UI.Enums;
using Humanizer;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;

namespace Bluent.UI.Components;

public partial class Button
{
    [Parameter] public string? Text { get; set; }
    [Parameter] public string? TextClass { get; set; }
    [Parameter] public string? SecondaryText { get; set; }
    [Parameter] public IconDefinition? Icon { get; set; }
    [Parameter] public bool? Toggled { get; set; }
    [Parameter] public bool Rotated { get; set; }
    [Parameter] public Orientation Orientation { get; set; } = Orientation.Horizontal;
    [Parameter] public EventCallback<bool> ToggledChanged { get; set; }
    [Parameter] public EventCallback OnClick { get; set; }
    [Parameter] public ButtonShape Shape { get; set; } = ButtonShape.Rounded;
    [Parameter] public ButtonAppearance Appearance { get; set; } = ButtonAppearance.Default;
    [Parameter] public ButtonSize Size { get; set; } = ButtonSize.Medium;
    [Parameter] public string? Href { get; set; }
    [Parameter] public RenderFragment? Badge { get; set; }
    [Parameter] public HorizontalSides BadgeHorizontalPosition { get; set; } = HorizontalSides.Start;
    [Parameter] public VerticalSides BadgeVerticalPosition { get; set; } = VerticalSides.Top;
    [Parameter] public RenderFragment? Dropdown { get; set; }
    [Parameter] public bool ShowDropdownIndicator { get; set; }
    [Parameter] public bool Compact { get; set; }
    [Parameter] public Placement DropdownPlacement { get; set; } = Placement.Bottom;
    [CascadingParameter] public Popover? ParentPopover { get; set; }
    [CascadingParameter(Name = "BluentButtonManagedMenuTrigger")] private bool IsButtonManagedMenuTrigger { get; set; }
    private bool CaptureFocusReference => AdditionalAttributes?.ContainsKey("data-bui-dropdown-select-trigger") == true;
    [CascadingParameter] public Overflow? Overflow { get; set; } = default!;

    private Popover? _popover;
    private ElementReference _elementReference;
    internal ValueTask FocusAsync() => _elementReference.FocusAsync();
    private bool IsLink => !string.IsNullOrEmpty(Href);
    private bool IsDropdownButton => Dropdown != null && !OnClick.HasDelegate;
    private bool IsSplitButton => Dropdown != null && OnClick.HasDelegate;

    public override IEnumerable<string> GetClasses()
    {
        if (Overflow is Toolbar)
            yield return "bui-toolbar-button";
        else
            yield return "bui-button";
        
        if (Orientation == Orientation.Vertical)
            yield return "vertical";
        
        if (Rotated)
            yield return "rotated";

        if(Badge is not null)
            yield return "badged";
        
        if (string.IsNullOrEmpty(Text))
            yield return "icon";

        if (Compact)
            yield return "compact";

        if (!string.IsNullOrEmpty(SecondaryText))
            yield return "compound";

        if (Toggled == true)
            yield return "toggled";

        if (Shape != ButtonShape.Rounded)
            yield return Shape.ToString().Kebaberize();

        if (Appearance != ButtonAppearance.Default)
            yield return Appearance.ToString().Kebaberize();

        if (Size != ButtonSize.Medium)
            yield return Size.ToString().Kebaberize();
    }

    protected override void OnAfterRender(bool firstRender)
    {
        if (firstRender)
            ParentPopover?.SetTrigger(this);

        base.OnAfterRender(firstRender);
    }

    private IEnumerable<KeyValuePair<string, object>>? GetButtonAdditionalAttributes()
    {
        var ownsToggleState = Toggled.HasValue && (!IsLink || IsDisabled);
        var ownsPopupState = IsButtonManagedMenuTrigger;

        if (AdditionalAttributes is null)
            return null;

        // Component state takes precedence over conflicting caller attributes only when this Button owns that state.
        // The private marker is reserved for Button-managed Popover triggers and is never caller-controlled.
        return AdditionalAttributes.Where(attribute =>
            !string.Equals(attribute.Key, "data-bui-managed-menu-trigger", StringComparison.OrdinalIgnoreCase) &&
            !(ownsToggleState && string.Equals(attribute.Key, "aria-pressed", StringComparison.OrdinalIgnoreCase)) &&
            !(ownsPopupState && (
                string.Equals(attribute.Key, "aria-haspopup", StringComparison.OrdinalIgnoreCase) ||
                string.Equals(attribute.Key, "aria-expanded", StringComparison.OrdinalIgnoreCase) ||
                string.Equals(attribute.Key, "aria-controls", StringComparison.OrdinalIgnoreCase))));
    }
    private string GetButtonTag()
    {
        if (IsLink && !IsDisabled)
            return "a";

        return "button";
    }

    private IconDefinition GetDropdownIcon()
    {
        if (ParentPopover is null)
            throw new InvalidOperationException("Dropdown button needs to be nested in a Popover");

        return ParentPopover.Placement switch
        {
            (Placement.Top or Placement.TopStart or Placement.TopEnd) => FluentIcons.CaretUp,
            (Placement.Right or Placement.RightStart or Placement.RightEnd) => FluentIcons.CaretRight,
            (Placement.Left or Placement.LeftStart or Placement.LeftEnd) => FluentIcons.CaretLeft,
            _ => FluentIcons.CaretDown
        };
    }

    private async Task ClickHandler()
    {
        if (IsDisabled)
            return;

        if (IsButtonManagedMenuTrigger)
        {
            if (ParentPopover is not null)
                await ParentPopover.ShowAsync();
            return;
        }

        if (Toggled != null)
        {
            Toggled = !Toggled.Value;
            await InvokeAsync(() => ToggledChanged.InvokeAsync(Toggled.Value));
        }

        await InvokeAsync(OnClick.InvokeAsync);
    }

    public void RefreshPopoverSurface()
    {
        if (_popover != null)
            _popover.RefreshSurface();
    }
}
