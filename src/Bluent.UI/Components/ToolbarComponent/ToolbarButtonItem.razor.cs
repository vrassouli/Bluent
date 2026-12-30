using Humanizer;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components.ToolbarComponent;

public partial class ToolbarButtonItem
{
    private Popover? _popover;
    private IReadOnlyDictionary<string, object>? _primaryActionAttributes;

    [Parameter] public string Text { get; set; } = default!;
    [Parameter] public string? MenuLabel { get; set; }
    [Parameter] public IconDefinition? Icon { get; set; }
    [Parameter] public EventCallback OnClick { get; set; }
    [Parameter] public RenderFragment? Dropdown { get; set; }
    [Parameter] public ToolbarButtonAppearance Appearance { get; set; } = ToolbarButtonAppearance.Default;

    public override IEnumerable<string> GetClasses()
    {
        // Keep the legacy class for consumer compatibility while opting into the shared v3 styles.
        yield return "bui-toolbar-button";
        yield return "toolbar-button";

        if (Appearance != ToolbarButtonAppearance.Default)
            yield return Appearance.ToString().Kebaberize();
    }

    protected IReadOnlyDictionary<string, object>? GetPrimaryActionAttributes()
    {
        if (AdditionalAttributes is null || !AdditionalAttributes.ContainsKey("id"))
            return AdditionalAttributes;

        if (_primaryActionAttributes is not null)
            return _primaryActionAttributes;

        _primaryActionAttributes = AdditionalAttributes
            .Where(attribute => !string.Equals(attribute.Key, "id", StringComparison.Ordinal))
            .ToDictionary(attribute => attribute.Key, attribute => attribute.Value);

        return _primaryActionAttributes;
    }

    protected bool IsDropdownTriggerDisabled
    {
        get
        {
            if (AdditionalAttributes is null)
                return false;

            foreach (var attribute in AdditionalAttributes)
            {
                if (!string.Equals(attribute.Key, "disabled", StringComparison.OrdinalIgnoreCase))
                    continue;

                return attribute.Value switch
                {
                    bool value => value,
                    null => false,
                    _ => true
                };
            }

            return false;
        }
    }

    protected override void OnParametersSet()
    {
        _primaryActionAttributes = null;
        base.OnParametersSet();
    }

    protected override void OnAfterRender(bool firstRender)
    {
        if (firstRender && _popover != null)
            _popover.SetTrigger(this);

        base.OnAfterRender(firstRender);
    }
}
