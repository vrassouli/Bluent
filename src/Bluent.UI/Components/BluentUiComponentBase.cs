using Bluent.Core;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public abstract class BluentUiComponentBase : BluentComponentBase, IAsyncDisposable
{
    [Parameter] public string? Tooltip { get; set; }
    [Parameter] public RenderFragment? TooltipContent { get; set; }
    [Parameter] public Placement TooltipPlacement { get; set; } = Placement.Top;
    [Parameter] public PopoverAppearance TooltipAppearance { get; set; } = PopoverAppearance.Default;
    [Parameter] public bool DisplayTooltipArrow { get; set; }

    [Inject] private ITooltipService TooltipService { get; set; } = default!;

    private TooltipRegistration? _registeredTooltip;

    private readonly record struct TooltipRegistration(
        string? Text,
        RenderFragment? Content,
        Placement Placement,
        PopoverAppearance Appearance,
        bool DisplayArrow);

    protected bool IsDisabled => AdditionalAttributes?.ContainsKey("disabled") == true &&
                                 AdditionalAttributes["disabled"] is true;

    protected override void OnAfterRender(bool firstRender)
    {
        SynchronizeTooltipRegistration();
        base.OnAfterRender(firstRender);
    }

    public virtual ValueTask DisposeAsync()
    {
        if (_registeredTooltip is not null)
        {
            _registeredTooltip = null;
            TooltipService.Destroy(Id);
        }

        return ValueTask.CompletedTask;
    }

    private void SynchronizeTooltipRegistration()
    {
        var current = TooltipContent is null && string.IsNullOrEmpty(Tooltip)
            ? (TooltipRegistration?)null
            : new TooltipRegistration(
                Tooltip,
                TooltipContent,
                TooltipPlacement,
                TooltipAppearance,
                DisplayTooltipArrow);

        if (current == _registeredTooltip)
            return;

        if (_registeredTooltip is not null)
            TooltipService.Destroy(Id);

        _registeredTooltip = current;
        if (current is not { } registration)
            return;

        var setting = new PopoverSettings(Id, registration.Placement, 6, 5)
        {
            TriggerEvents = ["mouseenter", "focus"],
            HideEvents = ["mouseleave", "blur"],
            IsTooltip = true
        };

        TooltipService.SetTrigger(
            GetTooltipFragment(registration.Text, registration.Content),
            new PopoverConfiguration(
                setting,
                registration.DisplayArrow,
                registration.Appearance,
                false));
    }

    private static RenderFragment GetTooltipFragment(string? tooltip, RenderFragment? tooltipContent)
    {
        if (tooltipContent is not null)
            return tooltipContent;

        return builder =>
        {
            builder.OpenElement(0, "span");
            builder.AddContent(1, tooltip);
            builder.CloseElement();
        };
    }
}
