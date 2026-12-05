using Humanizer;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public class Card : BluentUiComponentBase
{
    [Parameter] public CardOrientation Orientation { get; set; } = CardOrientation.Vertical;
    [Parameter] public CardSize Size { get; set; } = CardSize.Medium;
    [Parameter] public CardAppearance Appearance { get; set; } = CardAppearance.Filled;
    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public EventCallback OnClick { get; set; }
    [Parameter] public bool Selected { get; set; }
    [Parameter] public EventCallback<bool> SelectedChanged { get; set; }
    [Parameter] public string? Href { get; set; }

    [Inject] private IJSRuntime JSRuntime { get; set; } = default!;

    private bool IsLink => !string.IsNullOrWhiteSpace(Href);
    private bool HasTooltip => TooltipContent is not null || !string.IsNullOrEmpty(Tooltip);
    protected bool IsSelectable => SelectedChanged.HasDelegate;
    private bool IsRootAction => OnClick.HasDelegate || IsSelectable;
    private bool _keyboardInitialized;
    private bool IsDisabledRoot => IsDisabled && (IsRootAction || IsLink);
    protected bool IsActive => (IsRootAction || IsLink) && !IsDisabled;

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        await base.OnAfterRenderAsync(firstRender);

        // Install the document-level keyboard delegate whenever a root action becomes available.
        // A card can be rendered disabled first and enabled later by its parent.
        if (_keyboardInitialized || !IsRootAction || IsLink)
            return;

        var module = await JSRuntime.InvokeAsync<IJSObjectReference>(
            "import", "./_content/Bluent.UI/bluent.ui.js");

        try
        {
            await module.InvokeVoidAsync("initializeCardKeyboard");
            _keyboardInitialized = true;
        }
        finally
        {
            await module.DisposeAsync();
        }
    }
    protected override void BuildRenderTree(RenderTreeBuilder builder)
    {
        var tag = GetCardTag();
        var ownsInteractionSemantics = IsRootAction && !IsLink;
        var isDisabledLink = IsLink && IsDisabled;

        builder.OpenElement(0, tag);

        if (tag == "a")
            builder.AddAttribute(1, "href", Href);

        builder.AddMultipleAttributes(2, GetRootAttributes(ownsInteractionSemantics, isDisabledLink));
        builder.AddAttribute(3, "id", Id);
        builder.AddAttribute(4, "class", GetComponentClass());
        builder.AddAttribute(5, "style", Style);

        if (ownsInteractionSemantics)
        {
            builder.AddAttribute(6, "role", IsSelectable ? "checkbox" : "button");
            builder.AddAttribute(7, "tabindex", IsDisabled ? "-1" : "0");
            if (IsSelectable)
                builder.AddAttribute(8, "aria-checked", Selected ? "true" : "false");
            if (IsDisabled)
                builder.AddAttribute(9, "aria-disabled", "true");
            builder.AddAttribute(10, "data-bui-card-interaction", IsSelectable ? "checkbox" : "button");
        }
        else if (isDisabledLink)
        {
            // An unavailable link keeps its link identity without exposing navigation.
            builder.AddAttribute(11, "role", "link");
            builder.AddAttribute(12, "aria-disabled", "true");
            builder.AddAttribute(13, "tabindex", "-1");
        }
        else if (!IsLink)
        {
            // A composite/static card groups related content and child-owned actions.
            builder.AddAttribute(14, "role", "group");
            if (HasTooltip && AdditionalAttributes?.Keys.Any(key => string.Equals(key, "tabindex", StringComparison.OrdinalIgnoreCase)) != true)
                builder.AddAttribute(15, "tabindex", "0");
        }

        if (!IsDisabled && (OnClick.HasDelegate || (!IsLink && IsSelectable)))
            builder.AddAttribute(16, "onclick", EventCallback.Factory.Create(this, ClickHandler));

        builder.AddContent(17, ChildContent);
        builder.CloseElement();
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-card";

        if (IsActive)
            yield return "active";

        if (Selected)
            yield return "selected";

        if (IsDisabledRoot)
            yield return "disabled";

        if (Orientation != CardOrientation.Vertical)
            yield return Orientation.ToString().Kebaberize();

        if (Size != CardSize.Medium)
            yield return Size.ToString().Kebaberize();

        if (Appearance != CardAppearance.Filled)
            yield return Appearance.ToString().Kebaberize();
    }

    private IEnumerable<KeyValuePair<string, object>>? GetRootAttributes(
        bool ownsInteractionSemantics,
        bool isDisabledLink)
    {
        if (AdditionalAttributes is null)
            return null;

        return AdditionalAttributes.Where(attribute =>
            !string.Equals(attribute.Key, "id", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "href", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "disabled", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "role", StringComparison.OrdinalIgnoreCase) &&
            !((ownsInteractionSemantics || isDisabledLink) &&
              (string.Equals(attribute.Key, "tabindex", StringComparison.OrdinalIgnoreCase) ||
               string.Equals(attribute.Key, "aria-checked", StringComparison.OrdinalIgnoreCase) ||
               string.Equals(attribute.Key, "aria-disabled", StringComparison.OrdinalIgnoreCase) ||
               string.Equals(attribute.Key, "data-bui-card-interaction", StringComparison.OrdinalIgnoreCase))));
    }

    private async Task ClickHandler()
    {
        if (IsDisabled)
            return;

        // Href owns link semantics. OnClick may additionally observe link activation;
        // selectable state is only interactive when the card itself is a checkbox.
        if (!IsLink && IsSelectable)
        {
            Selected = !Selected;
            await InvokeAsync(() => SelectedChanged.InvokeAsync(Selected));
        }

        await InvokeAsync(OnClick.InvokeAsync);
    }

    private string GetCardTag()
    {
        return IsLink && !IsDisabled ? "a" : "div";
    }
}
