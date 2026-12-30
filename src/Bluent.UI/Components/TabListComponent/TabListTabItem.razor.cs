using Bluent.UI.Common.Utilities;
using Humanizer;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Routing;

namespace Bluent.UI.Components.TabListComponent;

public partial class TabListTabItem
{
    private string? _href;
    private string? _overflowText;
    private IconDefinition? _overflowIcon;
    private bool _hasOverflowActions;
    private bool _hasOverflowLayoutSnapshot;
    [Parameter] public string Text { get; set; } = default!;
    [Parameter] public string? MenuLabel { get; set; }
    [Parameter] public IconDefinition? Icon { get; set; }
    [Parameter] public bool DeferredLoading { get; set; }
    [Parameter] public string? Href { get; set; }
    [Parameter] public NavLinkMatch Match { get; set; }
    [Parameter] public Orientation Orientation { get; set; } = Orientation.Horizontal;
    [Parameter] public object? Data { get; set; }
    [Parameter] public EventCallback OnClick { get; set; }
    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public RenderFragment? Actions { get; set; }
    [CascadingParameter] public Overflow TabList { get; set; } = default!;
    [Inject] private NavigationManager NavigationManager { get; set; } = default!;

    internal bool IsLink => !string.IsNullOrEmpty(Href);
    internal bool IsDisabledTab => IsDisabled;
    internal bool IsLinkActive => _isLinkActive;
    private bool _isLinkActive;

    protected override void OnInitialized()
    {
        if (TabList is not TabList tabList)
            throw new InvalidOperationException($"'{GetType().Name}' component should be nested inside a '{nameof(Components.TabList)}' component.");

        tabList.Add(this);

        if (TabList.Orientation == Orientation.Horizontal)
            TooltipPlacement = Placement.Bottom;
        else
            TooltipPlacement = Placement.Right;

        NavigationManager.LocationChanged += NavigationManager_LocationChanged;

        base.OnInitialized();
    }

    public override ValueTask DisposeAsync()
    {
        NavigationManager.LocationChanged -= NavigationManager_LocationChanged;
        if (TabList is TabList tabList)
            tabList.Remove(this);

        return base.DisposeAsync();
    }

    protected override void OnParametersSet()
    {
        if (_href != Href)
        {
            _href = Href;
            CheckLinkActiveState();
        }

        var hasOverflowActions = Actions is not null;
        var overflowLayoutChanged = !_hasOverflowLayoutSnapshot ||
            !string.Equals(_overflowText, Text, StringComparison.Ordinal) ||
            !Equals(_overflowIcon, Icon) ||
            _hasOverflowActions != hasOverflowActions;

        _overflowText = Text;
        _overflowIcon = Icon;
        _hasOverflowActions = hasOverflowActions;
        _hasOverflowLayoutSnapshot = true;

        if (overflowLayoutChanged && TabList is TabList tabList)
            tabList.RequestOverflowCheck();

        base.OnParametersSet();
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "tab-item";
        if (Orientation != Orientation.Horizontal)
            yield return Orientation.ToString().Kebaberize();

        if (IsLink ? _isLinkActive : TabList is TabList tabList && tabList.IsSelected(this))
            yield return "selected";
    }

    private async Task ClickHandler()
    {
        if (!IsLink && TabList is TabList tabList)
            tabList.SelectTab(this);

        await OnClick.InvokeAsync();
    }

    internal void OnStateChanged()
    {
        StateHasChanged();
    }

    private string GetItemTag()
    {
        if (IsLink)
            return "a";

        return "button";
    }

    private void NavigationManager_LocationChanged(object? sender, LocationChangedEventArgs e)
    {
        CheckLinkActiveState();
    }

    private void CheckLinkActiveState()
    {
        if (!IsLink)
            return;

        var hrefAbsolute = Href == null ? null : NavigationManager.ToAbsoluteUri(Href).AbsoluteUri;
        var isActive = UrlMatcher.ShouldMatch(Match, NavigationManager.Uri, hrefAbsolute);

        if (_isLinkActive != isActive)
        {
            _isLinkActive = isActive;
            StateHasChanged();
        }
    }
}
