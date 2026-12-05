using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;

namespace Bluent.UI.Components;

public partial class ActionCard
{
    private bool _hasLoaded;

    [Parameter] public RenderFragment? HeaderAction { get; set; }
    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public bool IsExpanded { get; set; }
    [Parameter] public EventCallback<bool> IsExpandedChanged { get; set; }
    [Parameter] public EventCallback OnClick { get; set; }
    [Parameter] public IconDefinition? Icon { get; set; }
    [Parameter] public RenderFragment? IconContent { get; set; }
    [Parameter] public string? Href { get; set; }
    [Parameter, EditorRequired] public string Title { get; set; } = default!;
    [Parameter] public string? Description { get; set; }
    [Parameter] public RenderFragment? DescriptionContent { get; set; }
    [Parameter] public bool DeferredLoading { get; set; }

    private bool IsExpandable => ChildContent is not null;
    private bool IsLink => !string.IsNullOrWhiteSpace(Href);
    private bool HasPrimaryAction => !IsLink && OnClick.HasDelegate;
    private bool NeedsSeparateDisclosure => IsExpandable && (IsLink || HasPrimaryAction);
    private bool HasDescription => !string.IsNullOrWhiteSpace(Description) || DescriptionContent is not null;
    private bool HasTooltip => TooltipContent is not null || !string.IsNullOrEmpty(Tooltip);
    private bool HasCallerRootName => AdditionalAttributes?.Keys.Any(key => string.Equals(key, "aria-label", StringComparison.OrdinalIgnoreCase) || string.Equals(key, "aria-labelledby", StringComparison.OrdinalIgnoreCase)) == true;
    private string? RootLabelledBy => AdditionalAttributes?.FirstOrDefault(attribute => string.Equals(attribute.Key, "aria-labelledby", StringComparison.OrdinalIgnoreCase)).Value?.ToString() ?? (HasCallerRootName ? null : TitleId);
    private string? RootTabIndex => AdditionalAttributes?.FirstOrDefault(attribute => string.Equals(attribute.Key, "tabindex", StringComparison.OrdinalIgnoreCase)).Value?.ToString() ?? (HasTooltip ? "0" : null);
    private bool IsActive => !IsDisabled && (IsExpandable || IsLink || OnClick.HasDelegate);

    private string PanelId => $"{Id}-panel";
    private string TitleId => $"{Id}-title";
    private string DescriptionId => $"{Id}-description";
    private string DisclosureLabel => $"{(IsExpanded ? "Collapse" : "Expand")} {Title}";

    protected override void OnParametersSet()
    {
        base.OnParametersSet();
        if (!DeferredLoading || IsExpanded)
            _hasLoaded = true;
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-action-card";
        if (IsActive)
            yield return "active";
        if (IsExpandable && IsExpanded)
            yield return "expanded";
        if (IsDisabled)
            yield return "disabled";
    }

    private async Task HandlePrimaryClick()
    {
        if (IsDisabled || IsLink || !OnClick.HasDelegate)
            return;
        await OnClick.InvokeAsync();
    }

    private async Task HandleDisclosureClick()
    {
        if (IsDisabled || !IsExpandable)
            return;

        IsExpanded = !IsExpanded;
        if (IsExpanded)
            _hasLoaded = true;

        await IsExpandedChanged.InvokeAsync(IsExpanded);
    }

    private RenderFragment PrimaryHeaderContent => builder =>
    {
        var sequence = 0;

        if (Icon.HasValue)
        {
            builder.OpenElement(sequence++, "span");
            builder.AddAttribute(sequence++, "class", "icon");
            builder.AddAttribute(sequence++, "aria-hidden", "true");
            builder.OpenComponent<Bluent.UI.Components.Icon>(sequence++);
            builder.AddAttribute(sequence++, "Value", Icon);
            builder.CloseComponent();
            builder.CloseElement();
        }
        else if (IconContent is not null)
        {
            builder.OpenElement(sequence++, "span");
            builder.AddAttribute(sequence++, "class", "icon");
            builder.AddAttribute(sequence++, "aria-hidden", "true");
            builder.AddContent(sequence++, IconContent);
            builder.CloseElement();
        }

        builder.OpenElement(sequence++, "span");
        builder.AddAttribute(sequence++, "class", "titles");
        builder.OpenElement(sequence++, "span");
        builder.AddAttribute(sequence++, "class", "title");
        builder.AddAttribute(sequence++, "id", TitleId);
        builder.AddContent(sequence++, Title);
        builder.CloseElement();

        if (!string.IsNullOrWhiteSpace(Description))
        {
            builder.OpenElement(sequence++, "span");
            builder.AddAttribute(sequence++, "class", "description");
            builder.AddAttribute(sequence++, "id", DescriptionId);
            builder.AddContent(sequence++, Description);
            builder.CloseElement();
        }
        else if (DescriptionContent is not null)
        {
            builder.OpenElement(sequence++, "span");
            builder.AddAttribute(sequence++, "class", "description");
            builder.AddAttribute(sequence++, "id", DescriptionId);
            builder.AddContent(sequence++, DescriptionContent);
            builder.CloseElement();
        }

        builder.CloseElement();

        if (IsExpandable && !NeedsSeparateDisclosure)
        {
            builder.OpenElement(sequence++, "span");
            builder.AddAttribute(sequence++, "class", "expand-icon");
            builder.AddAttribute(sequence++, "aria-hidden", "true");
            builder.OpenComponent<Bluent.UI.Components.Icon>(sequence++);
            builder.AddAttribute(sequence++, "Value", FluentIcons.ChevronDown);
            builder.CloseComponent();
            builder.CloseElement();
        }
        else if (IsLink || HasPrimaryAction)
        {
            builder.OpenElement(sequence++, "span");
            builder.AddAttribute(sequence++, "class", "nav-icon");
            builder.AddAttribute(sequence++, "aria-hidden", "true");
            builder.OpenComponent<Bluent.UI.Components.Icon>(sequence++);
            builder.AddAttribute(sequence++, "Value", FluentIcons.ChevronRight);
            builder.CloseComponent();
            builder.CloseElement();
        }
    };

    private IEnumerable<KeyValuePair<string, object>>? GetRootAttributes()
    {
        if (AdditionalAttributes is null)
            return null;

        return AdditionalAttributes.Where(attribute =>
            !string.Equals(attribute.Key, "id", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "class", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "style", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "href", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "disabled", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "tabindex", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "role", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-labelledby", StringComparison.OrdinalIgnoreCase));
    }
}
