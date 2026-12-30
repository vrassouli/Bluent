using Bluent.Core;
using Bluent.UI.Common.Utilities;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Routing;
using Microsoft.AspNetCore.Components.Web;
using System.Linq.Expressions;

namespace Bluent.UI.Components;

public partial class ListItem
{
    private string? _href;
    private ElementReference _elementReference;
    private bool _previousSelected;

    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public object? Data { get; set; }
    [Parameter] public string? Text { get; set; }
    [Parameter] public IconDefinition? Icon { get; set; }
    [Parameter] public ListItemSize Size { get; set; } = ListItemSize.Medium;
    [Parameter] public ListItemAppearance Appearance { get; set; } = ListItemAppearance.Standard;
    // [Parameter] public bool? Draggable { get; set; }
    // [Parameter] public Func<object> DragData { get; set; }
    [Parameter] public bool Selected { get; set; }
    [Parameter] public EventCallback<bool> SelectedChanged { get; set; }
    [Parameter] public EventCallback OnClick { get; set; }
    [Parameter] public string? Href { get; set; }
    [Parameter] public NavLinkMatch Match { get; set; }
    [CascadingParameter] public ItemsList List { get; set; } = default!;
    [CascadingParameter] public AccordionPanel? AccordionPanel { get; set; }
    [CascadingParameter] public DndContext? DndContext { get; set; }
    [Inject] private NavigationManager NavigationManager { get; set; } = default!;

    internal bool IsLink => !string.IsNullOrEmpty(Href);

    internal bool IsDisabledItem =>
        AdditionalAttributes?.Any(attribute =>
            string.Equals(attribute.Key, "disabled", StringComparison.OrdinalIgnoreCase) &&
            attribute.Value is not null &&
            attribute.Value is not null && attribute.Value is not false) == true;

    private IEnumerable<KeyValuePair<string, object>> NonButtonAttributes =>
        AdditionalAttributes?.Where(attribute =>
            !string.Equals(attribute.Key, "disabled", StringComparison.OrdinalIgnoreCase)) ??
        Enumerable.Empty<KeyValuePair<string, object>>();

    private object GetItemId() =>
        AdditionalAttributes is not null && AdditionalAttributes.TryGetValue("id", out var customId)
            ? customId
            : Id;

    private bool IsDropdownOption =>
        AdditionalAttributes?.TryGetValue("data-bui-dropdown-option", out var marker) == true &&
        string.Equals(Convert.ToString(marker), "true", StringComparison.OrdinalIgnoreCase);

    private RenderFragment RenderItem => builder =>
    {
        if (List.UsesLegacyRenderer)
            RenderLegacyItem(builder);
        else if (List.IsSelectionList)
            RenderSelectionItem(builder);
        else if (List.UsesDataListRenderer)
            RenderDataListStaticItem(builder);
        else
            RenderPlainListItem(builder);
    };

    private RenderFragment ItemContent => builder =>
    {
        if (ChildContent is not null)
        {
            builder.AddContent(0, ChildContent);
            return;
        }

        if (Icon.HasValue || List.ShouldRenderIcon())
        {
            if (Icon.HasValue && Icon.Value.Filled.HasValue)
            {
                builder.OpenComponent<Icon>(1);
                builder.AddAttribute(2, "Value", Icon);
                builder.AddAttribute(3, "Variant", IconVariant.Filled);
                builder.AddAttribute(4, "Class", "active-icon");
                builder.CloseComponent();
            }

            builder.OpenComponent<Icon>(5);
            builder.AddAttribute(6, "Value", Icon);
            builder.AddAttribute(7, "Class", "icon");
            builder.CloseComponent();
        }

        if (!string.IsNullOrEmpty(Text))
        {
            builder.OpenElement(8, "div");
            builder.AddAttribute(9, "class", "text");
            builder.OpenElement(10, "div");
            builder.AddContent(11, Text);
            builder.CloseElement();
            builder.CloseElement();
        }
    };

    protected override async Task OnInitializedAsync()
    {
        if (List is null)
            throw new InvalidOperationException($"'{nameof(ListItem)}' component should be nested inside a '{nameof(ItemsList)}' component.");

        if (List.SelectionMode == SelectionMode.Multiple && IsLink)
            throw new InvalidOperationException($"'{nameof(ListItem)}' component does not support '{nameof(SelectionMode.Multiple)}' selection mode, when rendered as link.");

        NavigationManager.LocationChanged += NavigationManager_LocationChanged;
        List.Add(this);
        _previousSelected = Selected;

        if (Selected)
        {
            if (List.UsesLegacyRenderer)
                List.OnItemSelectionChanged(this);
            else
                await List.OnItemSelectionChangedAsync(this);
        }

        await base.OnInitializedAsync();
    }

    protected override void OnParametersSet()
    {
        if (_href != Href)
        {
            _href = Href;
            CheckLinkActiveState();
        }

        if (Selected && !_previousSelected && List?.IsSelectionList == true)
            _ = List.SetActiveItemAsync(this);

        _previousSelected = Selected;

        base.OnParametersSet();
    }

    public override ValueTask DisposeAsync()
    {
        NavigationManager.LocationChanged -= NavigationManager_LocationChanged;
        List.Remove(this);

        return base.DisposeAsync();
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "listitem";

        if (Selected)
            yield return "selected";

        if (Size != ListItemSize.Medium)
            yield return Size.ToString().ToLowerInvariant();

        if (Appearance != ListItemAppearance.Standard)
            yield return Appearance.ToString().ToLowerInvariant();
    }

    private async Task ClickHandler()
    {
        if (IsDisabledItem)
            return;

        if (List.IsSelectionList)
        {
            await List.SetActiveItemAsync(this);
            await FocusAsync();

            var selected = List.SelectionMode == SelectionMode.Single || !Selected;
            if (selected != Selected)
            {
                await SetSelectionAsync(selected);
                await List.OnItemSelectionChangedAsync(this);
            }
        }
        else if (!IsLink && List.UsesLegacyRenderer)
        {
            if (List.SelectionMode == SelectionMode.Single)
            {
                await SetSelectionAsync(true);
                List.OnItemSelectionChanged(this);
            }
            else if (List.SelectionMode == SelectionMode.Multiple)
            {
                await SetSelectionAsync(!Selected);
                List.OnItemSelectionChanged(this);
            }
        }

        await OnClick.InvokeAsync();
    }

    private Task HandleFocus() => List.SetActiveItemAsync(this);

    internal ValueTask FocusAsync() => _elementReference.FocusAsync(preventScroll: true);

    private void DragEndHandler() => DndContext?.Clear();

    private string GetItemTag() => IsLink ? "a" : "div";

    internal void SetSelection(bool selected) => _ = SetSelectionAsync(selected);

    internal async Task SetSelectionAsync(bool selected)
    {
        if (selected == Selected)
            return;

        Selected = selected;
        await SelectedChanged.InvokeAsync(Selected);

        if (selected)
            AccordionPanel?.Expand();

        await InvokeAsync(StateHasChanged);
    }

    private void NavigationManager_LocationChanged(object? sender, LocationChangedEventArgs e)
    {
        _ = InvokeAsync(CheckLinkActiveStateAsync);
    }

    private void CheckLinkActiveState() => _ = CheckLinkActiveStateAsync();

    private async Task CheckLinkActiveStateAsync()
    {
        if (!IsLink)
            return;

        var hrefAbsolute = NavigationManager.ToAbsoluteUri(Href!).AbsoluteUri;
        var isActive = UrlMatcher.ShouldMatch(Match, NavigationManager.Uri, hrefAbsolute);

        if (isActive != Selected)
            await SetSelectionAsync(isActive);
    }

    private void RenderLegacyItem(RenderTreeBuilder builder)
    {
        builder.OpenElement(0, GetItemTag());
        builder.AddMultipleAttributes(1, NonButtonAttributes);
        builder.AddAttribute(2, "id", GetItemId());
        builder.AddAttribute(3, "class", GetComponentClass());
        builder.AddAttribute(4, "style", Style);
        builder.AddAttribute(5, "onclick", EventCallback.Factory.Create(this, ClickHandler));
        if (IsDisabledItem)
        {
            builder.AddAttribute(6, "aria-disabled", "true");
            if (IsLink)
            {
                builder.AddAttribute(7, "role", "link");
                builder.AddAttribute(8, "tabindex", -1);
            }
        }
        if (IsLink && !IsDisabledItem)
            builder.AddAttribute(9, "href", Href);

        builder.OpenRegion(10);
        if (List.SelectionMode == SelectionMode.Multiple)
            RenderLegacySelector(builder);

        builder.OpenElement(20, "div");
        builder.AddAttribute(21, "class", "content");
        builder.AddContent(22, ItemContent);
        builder.CloseElement();
        builder.CloseRegion();
        builder.CloseElement();
    }

    private void RenderLegacySelector(RenderTreeBuilder builder)
    {
        builder.OpenElement(0, "div");
        builder.AddAttribute(1, "class", "selector");
        builder.AddAttribute(2, "aria-hidden", IsDropdownOption ? "true" : null);

        if (IsDropdownOption)
        {
            if (Selected)
            {
                builder.OpenElement(3, "span");
                builder.AddAttribute(4, "class", "bui-dropdown-option-check");
                builder.AddAttribute(5, "aria-hidden", "true");
                builder.AddContent(6, "\u2713");
                builder.CloseElement();
            }
        }
        else
        {
            builder.OpenComponent<Checkbox<bool>>(7);
            builder.AddAttribute(8, "Value", Selected);
            builder.AddAttribute(9, "ValueChanged", EventCallback.Factory.Create<bool>(this, SetSelection));
            builder.AddAttribute(10, "ValueExpression", (Expression<Func<bool>>)(() => Selected));
            builder.CloseComponent();
        }

        builder.CloseElement();
    }

    private void RenderSelectionItem(RenderTreeBuilder builder)
    {
        builder.OpenElement(0, "div");
        builder.AddMultipleAttributes(1, NonButtonAttributes);
        builder.AddAttribute(3, "id", GetItemId());
        builder.AddAttribute(4, "class", GetComponentClass());
        builder.AddAttribute(5, "style", Style);
        builder.AddAttribute(6, "role", "option");
        builder.AddAttribute(7, "aria-selected", Selected ? "true" : "false");
        builder.AddAttribute(8, "aria-disabled", IsDisabledItem ? "true" : null);
        builder.AddAttribute(9, "tabindex", List.GetTabIndex(this));
        builder.AddAttribute(10, "onfocus", EventCallback.Factory.Create<FocusEventArgs>(this, HandleFocus));
        builder.AddAttribute(11, "onclick", EventCallback.Factory.Create(this, ClickHandler));
        builder.AddElementReferenceCapture(12, elementReference => _elementReference = elementReference);

        builder.OpenRegion(20);
        if (List.SelectionMode == SelectionMode.Multiple)
        {
            builder.OpenElement(0, "span");
            builder.AddAttribute(1, "class", "selector");
            builder.AddAttribute(2, "aria-hidden", "true");

            if (Selected)
            {
                builder.OpenElement(3, "span");
                builder.AddAttribute(4, "class", "bui-list-option-check");
                builder.AddContent(5, "\u2713");
                builder.CloseElement();
            }

            builder.CloseElement();
        }

        builder.OpenElement(10, "div");
        builder.AddAttribute(11, "class", "content");
        builder.AddContent(12, ItemContent);
        builder.CloseElement();
        builder.CloseRegion();
        builder.CloseElement();
    }

    private void RenderDataListStaticItem(RenderTreeBuilder builder)
    {
        builder.OpenElement(0, "div");
        builder.AddMultipleAttributes(1, NonButtonAttributes);
        builder.AddAttribute(2, "id", GetItemId());
        builder.AddAttribute(3, "class", GetComponentClass());
        builder.AddAttribute(4, "style", Style);
        builder.AddAttribute(5, "role", "listitem");
        builder.AddAttribute(6, "aria-disabled", IsDisabledItem ? "true" : null);
        builder.AddContent(7, ItemContent);
        builder.CloseElement();
    }

    private void RenderPlainListItem(RenderTreeBuilder builder)
    {
        builder.OpenElement(0, "li");
        builder.AddAttribute(1, "class", GetComponentClass());
        builder.AddAttribute(2, "style", Style);
        builder.OpenRegion(3);

        if (IsLink)
        {
            builder.OpenElement(0, "a");
            builder.AddMultipleAttributes(1, NonButtonAttributes);
            builder.AddAttribute(2, "id", GetItemId());
            builder.AddAttribute(3, "class", "content");
            builder.AddAttribute(4, "aria-current", Selected ? "page" : null);

            if (IsDisabledItem)
            {
                // Keep the destination discoverable without leaving an active hyperlink.
                builder.AddAttribute(5, "role", "link");
                builder.AddAttribute(6, "aria-disabled", "true");
                builder.AddAttribute(7, "tabindex", -1);
            }
            else
            {
                builder.AddAttribute(8, "href", Href);
                builder.AddAttribute(9, "onclick", EventCallback.Factory.Create(this, ClickHandler));
            }

            builder.AddContent(10, ItemContent);
            builder.CloseElement();
        }
        else if (OnClick.HasDelegate)
        {
            builder.OpenElement(10, "button");
            builder.AddAttribute(11, "type", "button");
            builder.AddMultipleAttributes(12, AdditionalAttributes);
            builder.AddAttribute(13, "id", GetItemId());
            builder.AddAttribute(14, "class", "content");
            builder.AddAttribute(15, "onclick", EventCallback.Factory.Create(this, ClickHandler));
            builder.AddContent(16, ItemContent);
            builder.CloseElement();
        }
        else
        {
            builder.OpenElement(20, "div");
            builder.AddMultipleAttributes(21, NonButtonAttributes);
            builder.AddAttribute(22, "id", GetItemId());
            builder.AddAttribute(23, "class", "content");
            builder.AddAttribute(24, "aria-disabled", IsDisabledItem ? "true" : null);
            builder.AddContent(25, ItemContent);
            builder.CloseElement();
        }

        builder.CloseRegion();
        builder.CloseElement();
    }
}
