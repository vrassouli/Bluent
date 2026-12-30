using Bluent.UI.Components.MessageBarComponent.Resources;
using Humanizer;
using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.Localization;

namespace Bluent.UI.Components;

public partial class MessageBar
{
    private bool _dismissed;
    private bool _hasReceivedDismissedParameter;
    private bool _lastDismissedParameter;

    [Parameter] public MessageBarType Type { get; set; } = MessageBarType.Default;
    [Parameter] public bool Dismissed { get; set; }
    [Parameter] public EventCallback<bool> DismissedChanged { get; set; }
    [Parameter] public bool Dismissable { get; set; }
    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public RenderFragment? Actions { get; set; }
    [Parameter] public bool Multiline { get; set; }
    [Parameter] public EventCallback OnDismiss { get; set; }
    [Parameter] public IconDefinition? Icon { get; set; }

    /// <summary>
    /// Optional accessible name override for the icon-only dismiss button.
    /// The localized MessageBar resource is used when this value is blank.
    /// </summary>
    [Parameter] public string? DismissButtonLabel { get; set; }

    [Inject] private IStringLocalizer<MessageBarResources> Localizer { get; set; } = default!;

    protected override Task OnParametersSetAsync()
    {
        // An external parameter transition is authoritative. When the parent
        // rerenders with the same value, preserve a local dismissal so that
        // uncontrolled usage continues to work.
        if (!_hasReceivedDismissedParameter || Dismissed != _lastDismissedParameter)
            _dismissed = Dismissed;

        _lastDismissedParameter = Dismissed;
        _hasReceivedDismissedParameter = true;

        return base.OnParametersSetAsync();
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-message-bar";

        if (Multiline)
            yield return "multiline";

        if (Type != MessageBarType.Default)
            yield return Type.ToString().Kebaberize();
    }

    private string GetLiveRegionRole()
        => Type is MessageBarType.Warning or MessageBarType.Danger ? "alert" : "status";

    private string GetDismissButtonAccessibleName()
        => string.IsNullOrWhiteSpace(DismissButtonLabel)
            ? Localizer["DismissMessage"].Value
            : DismissButtonLabel;

    private IconDefinition GetIcon()
    {
        if (Icon.HasValue)
            return Icon.Value;

        return Type switch
        {
            MessageBarType.Warning => FluentIcons.Warning,
            MessageBarType.Danger => FluentIcons.ErrorCircle,
            MessageBarType.Success => FluentIcons.CheckmarkCircle,
            MessageBarType.Information => FluentIcons.Info,
            _ => FluentIcons.Alert
        };
    }

    private Task HandleDismiss()
    {
        // Preserve the established callback override: consumers that provide
        // OnDismiss own the resulting state transition.
        if (OnDismiss.HasDelegate)
            return OnDismiss.InvokeAsync(null);

        if (!_dismissed)
        {
            _dismissed = true;
            return DismissedChanged.InvokeAsync(_dismissed);
        }

        return Task.CompletedTask;
    }
}
