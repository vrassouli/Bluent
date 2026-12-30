using Bluent.UI.Common.Utilities;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Routing;
using Microsoft.AspNetCore.Components.Web;

namespace Bluent.UI.Components;

public partial class NavItem
{
    private string? _href;
    private NavLinkMatch _match;
    private bool _isActive;
    private bool _lastExpanded;
    private bool _hasAppliedParameters;
    private bool _restoreFocusAfterCollapse;
    private ElementReference _disclosureButton;
    private readonly HashSet<NavItem> _children = [];

    [Parameter, EditorRequired] public string Text { get; set; } = string.Empty;
    [Parameter, EditorRequired] public IconDefinition? Icon { get; set; }
    [Parameter] public string? Href { get; set; }
    [Parameter] public NavLinkMatch Match { get; set; }
    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public RenderFragment? Options { get; set; }
    [Parameter] public bool Expanded { get; set; }
    [Parameter] public bool AutoCloseDrawer { get; set; } = true;
    [Parameter] public EventCallback<bool> ExpandedChanged { get; set; }

    [CascadingParameter] private Drawer? Drawer { get; set; }
    [CascadingParameter] private NavList? ParentNavList { get; set; }
    [CascadingParameter(Name = "BluentNavItem")] private NavItem? ParentItem { get; set; }
    [Inject] private NavigationManager NavigationManager { get; set; } = default!;

    private bool IsLink => !string.IsNullOrWhiteSpace(Href);
    private bool IsExpandable => ChildContent is not null;
    private bool IsExpanded => IsExpandable && Expanded && !IsDisabled;
    private string SubmenuId => $"{Id}-submenu";
    private string DisclosureAccessibleName => IsExpanded ? $"Collapse {Text}" : $"Expand {Text}";

    private IEnumerable<KeyValuePair<string, object>> GetItemAttributes()
    {
        if (AdditionalAttributes is null)
            return [];

        return AdditionalAttributes.Where(attribute =>
            !string.Equals(attribute.Key, "role", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "id", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "class", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "style", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "disabled", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "type", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "href", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "role", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-current", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-expanded", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-controls", StringComparison.OrdinalIgnoreCase));
    }
    private bool HasActiveDescendant => _children.Any(child => !child.IsDisabled && (child._isActive || child.HasActiveDescendant));

    protected override void OnInitialized()
    {
        ParentNavList?.Register(this);
        ParentItem?.RegisterChild(this);
        NavigationManager.LocationChanged += NavigationManager_LocationChanged;
        base.OnInitialized();
    }

    protected override void OnParametersSet()
    {
        if (_href != Href || _match != Match)
        {
            _href = Href;
            _match = Match;
            CheckLinkActiveState();
        }

        base.OnParametersSet();
    }

    protected override async Task OnParametersSetAsync()
    {
        var currentExpanded = IsExpanded;
        if (_hasAppliedParameters && _lastExpanded && !currentExpanded && ParentNavList is not null)
            _restoreFocusAfterCollapse = await ParentNavList.IsFocusWithinAsync(SubmenuId);

        _lastExpanded = currentExpanded;
        _hasAppliedParameters = true;
        await base.OnParametersSetAsync();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (_restoreFocusAfterCollapse)
        {
            _restoreFocusAfterCollapse = false;
            await _disclosureButton.FocusAsync();
        }

        await base.OnAfterRenderAsync(firstRender);
    }

    public override async ValueTask DisposeAsync()
    {
        ParentNavList?.Unregister(this);
        ParentItem?.UnregisterChild(this);
        NavigationManager.LocationChanged -= NavigationManager_LocationChanged;
        await base.DisposeAsync();
    }

    public override IEnumerable<string> GetClasses()
    {
        foreach (var c in base.GetClasses())
            yield return c;

        yield return "bui-nav-item";

        // A disabled destination is not the current interactive route. Keep
        // its disabled presentation even when its Href matches the location.
        if (_isActive && !IsDisabled)
            yield return "active";

        if (HasActiveDescendant && !IsDisabled)
            yield return "has-active-descendant";

        if (IsExpandable)
            yield return "expandable";

        if (IsExpanded)
            yield return "expanded";

        if (IsDisabled)
            yield return "disabled";
    }

    private void RegisterChild(NavItem child)
    {
        _children.Add(child);
        NotifyNavigationStateChanged();
    }

    private void UnregisterChild(NavItem child)
    {
        _children.Remove(child);
        NotifyNavigationStateChanged();
    }

    private void NotifyNavigationStateChanged()
    {
        _ = InvokeAsync(StateHasChanged);
        ParentItem?.NotifyNavigationStateChanged();
    }

    private async Task ToggleExpandedAsync()
    {
        if (IsDisabled || !IsExpandable)
            return;

        Expanded = !Expanded;
        await ExpandedChanged.InvokeAsync(Expanded);
    }

    internal async Task CollapseFromEscapeAsync()
    {
        if (!IsExpanded)
            return;

        Expanded = false;
        await ExpandedChanged.InvokeAsync(false);
        await InvokeAsync(StateHasChanged);
        await _disclosureButton.FocusAsync();
    }

    internal async Task CollapseFromNavigationAsync()
    {
        if (!IsExpanded)
            return;

        Expanded = false;
        await ExpandedChanged.InvokeAsync(false);
        await InvokeAsync(StateHasChanged);
    }

    private Task HandleLinkClick()
    {
        if (!IsDisabled && AutoCloseDrawer)
            Drawer?.Close();

        return Task.CompletedTask;
    }

    private void NavigationManager_LocationChanged(object? sender, LocationChangedEventArgs e)
    {
        CheckLinkActiveState();
    }

    private void CheckLinkActiveState()
    {
        // Recompute to false when Href is cleared. This also keeps the visual
        // current-route state in sync when Match changes without changing Href.
        var isActive = IsLink && UrlMatcher.ShouldMatch(
            Match,
            NavigationManager.Uri,
            NavigationManager.ToAbsoluteUri(Href!).AbsoluteUri);

        if (isActive == _isActive)
            return;

        _isActive = isActive;
        StateHasChanged();
        ParentItem?.NotifyNavigationStateChanged();
    }
}
