using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.Localization;

namespace Bluent.UI.Components;

public partial class DropdownSelect<TValue>
{
    private Popover? _popover;
    private Button? _triggerButton;
    private IReadOnlyList<DropdownOption<TValue>> _options = Array.Empty<DropdownOption<TValue>>();
    private bool _restoreTriggerFocusAfterRender;
    private Func<Task>? _surfaceFocusAsync;

    [Parameter] public Placement DropdownPlacement { get; set; } = Placement.BottomStart;
    [Parameter] public bool CanClear { get; set; } = true;
    [Parameter] public string EmptyMessage { get; set; } = default!;
    [Parameter, EditorRequired] public RenderFragment? Dropdown { get; set; }
    [Parameter, EditorRequired] public IEnumerable<DropdownOption<TValue>> Options { get; set; } = Enumerable.Empty<DropdownOption<TValue>>();
    [Parameter] public EventCallback<TValue?> ClearOption { get; set; }
    [Inject] private IStringLocalizer<DropdownSelectComponent.Resources.DropdownSelect> Localizer { get; set; } = default!;

    protected override void OnParametersSet()
    {
        _options = Options?.ToArray() ?? Array.Empty<DropdownOption<TValue>>();

        if (string.IsNullOrEmpty(EmptyMessage))
            EmptyMessage = Localizer["Select..."].Value;

        base.OnParametersSet();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (_restoreTriggerFocusAfterRender)
        {
            _restoreTriggerFocusAfterRender = false;

            if (!IsDisabled && _triggerButton is not null)
                await _triggerButton.FocusAsync();
        }

        await base.OnAfterRenderAsync(firstRender);
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-dropdown-select";

        if (IsDisabled)
            yield return "disabled";

        if (IsInvalid)
        {
            yield return "modified";
            yield return "invalid";
        }
    }

    private bool IsInvalid =>
        AdditionalAttributes?.TryGetValue("aria-invalid", out var value) == true &&
        string.Equals(Convert.ToString(value, System.Globalization.CultureInfo.InvariantCulture), "true", StringComparison.OrdinalIgnoreCase);

    private string GetTriggerText() => _options.Count == 0 ? EmptyMessage : _options[0].Text;

    internal string TriggerButtonId => _triggerButton?.Id ?? string.Empty;

    private Dictionary<string, object> GetTriggerAdditionalAttributes()
    {
        var attributes = AdditionalAttributes is null
            ? new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase)
            : new Dictionary<string, object>(AdditionalAttributes, StringComparer.OrdinalIgnoreCase);

        // Button owns the native trigger ID; Popover connects its disclosure state to that element.
        if (IsDisabled)
            attributes["disabled"] = true;

        if (_options.Count > 1 && !HasAccessibleName(attributes))
            attributes["aria-label"] = Localizer["OpenSelectionList"].Value;
        attributes["data-bui-dropdown-select-trigger"] = "true";
        if (string.Equals(Convert.ToString(attributes.GetValueOrDefault("aria-haspopup")), "listbox", StringComparison.OrdinalIgnoreCase))
            attributes["onkeydown"] = EventCallback.Factory.Create<KeyboardEventArgs>(this, HandleTriggerKeyDown);
        return attributes;
    }

    private static bool HasAccessibleName(IReadOnlyDictionary<string, object> attributes)
    {
        return HasValue(attributes, "aria-label") || HasValue(attributes, "aria-labelledby");

        static bool HasValue(IReadOnlyDictionary<string, object> values, string key) =>
            values.TryGetValue(key, out var value) && !string.IsNullOrWhiteSpace(Convert.ToString(value));
    }

    private async Task HandleTriggerKeyDown(KeyboardEventArgs args)
    {
        if (args.Key is "ArrowDown" or "ArrowUp")
            await OpenDropdownAsync();
    }

    private async Task OpenDropdownAsync()
    {
        if (IsDisabled || _popover is null)
            return;

        await _popover.ShowAsync();
        await Task.Yield();
        if (_surfaceFocusAsync is not null)
            await _surfaceFocusAsync();
    }

    internal void RegisterSurfaceFocus(Func<Task> focusAsync) => _surfaceFocusAsync = focusAsync;

    internal void UnregisterSurfaceFocus(Func<Task> focusAsync)
    {
        if (_surfaceFocusAsync == focusAsync)
            _surfaceFocusAsync = null;
    }
    private Dictionary<string, object> GetClearButtonAttributes(DropdownOption<TValue> option)
    {
        var accessibleName = Localizer["ClearSelectedValue", option.Text].Value;
        return new Dictionary<string, object>
        {
            ["aria-label"] = accessibleName,
            ["title"] = accessibleName,
            ["disabled"] = IsDisabled
        };
    }

    private async Task ClearSelectedOptionAsync(TValue? value)
    {
        _restoreTriggerFocusAfterRender = true;
        await ClearOption.InvokeAsync(value);
    }

    public void Close()
    {
        _popover?.Close();
    }

    internal Task CloseAsync(bool restoreFocus)
    {
        return _popover?.CloseAsync(restoreFocus) ?? Task.CompletedTask;
    }

    public void Refresh()
    {
        _popover?.RefreshSurface();
    }
}
