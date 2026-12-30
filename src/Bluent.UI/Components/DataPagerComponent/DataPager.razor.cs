using System.Globalization;
using Bluent.UI.Components.DataPagerComponent.Resources;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Localization;

namespace Bluent.UI.Components;

public partial class DataPager
{
    [Parameter] public ButtonShape ButtonShape { get; set; } = ButtonShape.Circular;
    [Parameter] public bool ShowFirstPage { get; set; } = true;
    [Parameter] public bool ShowPreviousPage { get; set; }
    [Parameter] public bool ShowNextPage { get; set; }
    [Parameter] public bool ShowLastPage { get; set; } = true;
    [Parameter] public string? FirstPageText { get; set; }
    [Parameter] public string? PreviousPageText { get; set; }
    [Parameter] public string? NextPageText { get; set; }
    [Parameter] public string? LastPageText { get; set; }
    [Parameter] public IconDefinition? NextButtonIcon { get; set; } = FluentIcons.ChevronRight;
    [Parameter] public IconDefinition? PreviousButtonIcon { get; set; } = FluentIcons.ChevronLeft;
    [Parameter] public IconDefinition? FirstButtonIcon { get; set; } = FluentIcons.ArrowPrevious;
    [Parameter] public IconDefinition? LastButtonIcon { get; set; } = FluentIcons.ArrowNext;
    [Parameter, EditorRequired] public int PageCount { get; set; }
    [Parameter] public int Page { get; set; } = 1;
    [Parameter] public EventCallback<int> PageChanged { get; set; }
    [Parameter] public int MaxPageButtons { get; set; } = 5;
    [Parameter] public string? PageQueryParameter { get; set; }

    [Inject] private NavigationManager NavigationManager { get; set; } = default!;
    [Inject] internal IStringLocalizer<DataPagerResources> Localizer { get; set; } = default!;

    private int? _uncontrolledPage;
    private int? _lastPageParameter;

    private const int MaximumPageButtons = 100;

    private bool HasPages => PageCount > 0;
    private bool IsUrlMode => !string.IsNullOrWhiteSpace(PageQueryParameter);
    private int CurrentPage => HasPages
        ? NormalizePage(PageChanged.HasDelegate ? Page : _uncontrolledPage ?? Page, PageCount)
        : 0;

    internal int EffectivePage => CurrentPage;
    private int PreviousPageDestination => CurrentPage <= 1 ? 1 : CurrentPage - 1;
    private int NextPageDestination => CurrentPage >= PageCount ? PageCount : CurrentPage + 1;

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-data-pager";
    }

    protected override void OnParametersSet()
    {
        if (_lastPageParameter != Page)
        {
            _lastPageParameter = Page;
            _uncontrolledPage = Page;
        }

        // A bound Page is parent-owned. The local fallback is only used when
        // the consumer intentionally omits PageChanged.
        if (PageChanged.HasDelegate)
            _uncontrolledPage = null;

        base.OnParametersSet();
    }

    private Dictionary<string, object> GetNavigationAttributes()
    {
        var result = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase);
        if (AdditionalAttributes is not null)
        {
            foreach (var attribute in AdditionalAttributes)
                result[attribute.Key] = attribute.Value;
        }

        if (!result.ContainsKey("aria-label") && !result.ContainsKey("aria-labelledby"))
            result["aria-label"] = Localizer["Pagination"].Value;

        return result;
    }

    private Dictionary<string, object> GetControlAttributes(string? visibleText, string accessibleName, bool disabled)
    {
        var attributes = new Dictionary<string, object> { ["disabled"] = disabled };
        if (string.IsNullOrWhiteSpace(visibleText))
            attributes["aria-label"] = accessibleName;
        return attributes;
    }

    private Dictionary<string, object> GetFirstPageAttributes()
        => GetControlAttributes(FirstPageText, Localizer["FirstPage"].Value, CurrentPage == 1);

    private Dictionary<string, object> GetPreviousPageAttributes()
        => GetControlAttributes(PreviousPageText, Localizer["PreviousPage"].Value, CurrentPage == 1);

    private Dictionary<string, object> GetNextPageAttributes()
        => GetControlAttributes(NextPageText, Localizer["NextPage"].Value, CurrentPage == PageCount);

    private Dictionary<string, object> GetLastPageAttributes()
        => GetControlAttributes(LastPageText, Localizer["LastPage"].Value, CurrentPage == PageCount);

    private string GetPageText(int pageNumber)
        => pageNumber.ToString(CultureInfo.InvariantCulture);

    private Dictionary<string, object>? GetPageAttributes(int page)
        => page == CurrentPage
            ? new Dictionary<string, object> { ["aria-current"] = "page" }
            : null;

    private IEnumerable<int> GetPageNumbers()
    {
        if (!HasPages)
            yield break;

        var visibleCount = Math.Min(PageCount, Math.Clamp(MaxPageButtons, 1, MaximumPageButtons));
        var current = (long)CurrentPage;
        var start = Math.Max(1L, current - ((long)visibleCount - 1) / 2);
        var end = start + visibleCount - 1;

        if (end > PageCount)
        {
            end = PageCount;
            start = end - visibleCount + 1;
        }

        for (var page = start; page <= end; page++)
            yield return (int)page;
    }

    private string? GetLink(int page)
        => IsUrlMode && HasPages
            ? UpdatePageQuery(page)
            : null;

    private string UpdatePageQuery(int newPageValue)
    {
        var currentUri = new Uri(NavigationManager.Uri, UriKind.Absolute);
        var configuredKey = PageQueryParameter!;
        var query = new List<KeyValuePair<string, string?>>();

        foreach (var pair in QueryHelpers.ParseQuery(currentUri.Query))
        {
            if (string.Equals(pair.Key, configuredKey, StringComparison.Ordinal))
                continue;

            foreach (var value in pair.Value)
                query.Add(new KeyValuePair<string, string?>(pair.Key, value));
        }

        query.Add(new KeyValuePair<string, string?>(configuredKey, newPageValue.ToString(CultureInfo.InvariantCulture)));

        var url = QueryHelpers.AddQueryString(currentUri.GetLeftPart(UriPartial.Path), query);
        return url + currentUri.Fragment;
    }

    internal async Task GoToAsync(int page)
    {
        if (!HasPages || IsUrlMode)
            return;

        var destination = NormalizePage(page, PageCount);
        if (destination == CurrentPage)
            return;

        if (PageChanged.HasDelegate)
        {
            await PageChanged.InvokeAsync(destination);
            return;
        }

        _uncontrolledPage = destination;
    }

    internal static int NormalizePage(int page, int pageCount)
        => pageCount <= 0 ? 0 : Math.Clamp(page, 1, pageCount);
}
