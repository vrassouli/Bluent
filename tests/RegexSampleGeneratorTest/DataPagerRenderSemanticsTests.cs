using System.Globalization;
using System.Net;
using System.Reflection;
using System.Text.RegularExpressions;
using Bluent.UI.Components;
using Bluent.UI.Components.DataPagerComponent.Resources;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Localization;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class DataPagerRenderSemanticsTests
{
    [Test]
    public async Task Callback_mode_renders_named_navigation_and_exactly_one_current_page()
    {
        var callbackParameters = Parameters(3, 12, 5);
        callbackParameters[nameof(DataPager.ShowPreviousPage)] = true;
        callbackParameters[nameof(DataPager.ShowNextPage)] = true;
        var markup = await RenderPagerAsync(callbackParameters);
        var nav = GetTag(markup, "nav");
        var buttons = GetTags(markup, "button");
        var current = buttons.Where(tag => GetAttribute(tag, "aria-current") == "page").ToArray();
        Assert.Multiple(() =>
        {
            Assert.That(GetAttribute(nav, "aria-label"), Is.EqualTo("Pagination"));
            Assert.That(current, Has.Length.EqualTo(1));
            Assert.That(GetAttribute(current[0], "aria-current"), Is.EqualTo("page"));
            Assert.That(GetAttribute(current[0], "class"), Does.Contain("primary"));
            Assert.That(markup, Does.Contain("aria-label=\"First page\""));
            Assert.That(markup, Does.Contain("aria-label=\"Previous page\""));
            Assert.That(markup, Does.Contain("aria-label=\"Next page\""));
            Assert.That(markup, Does.Contain("aria-label=\"Last page\""));
            Assert.That(markup, Does.Not.Contain("aria-pressed"));
            Assert.That(buttons.All(tag => GetAttribute(tag, "class")?.Contains("bui-button", StringComparison.Ordinal) == true), Is.True);
        });
    }

    [Test]
    public async Task Caller_accessible_name_and_labelledby_are_preserved()
    {
        var withLabel = Parameters(2, 5);
        withLabel[nameof(DataPager.AdditionalAttributes)] = new Dictionary<string, object> { ["aria-label"] = "Orders navigation", ["data-testid"] = "orders-pager" };
        var labelledBy = Parameters(2, 5);
        labelledBy[nameof(DataPager.AdditionalAttributes)] = new Dictionary<string, object> { ["aria-labelledby"] = "orders-heading" };
        var labelledMarkup = await RenderPagerAsync(withLabel);
        var labelledByMarkup = await RenderPagerAsync(labelledBy);
        Assert.Multiple(() =>
        {
            Assert.That(GetAttribute(GetTag(labelledMarkup, "nav"), "aria-label"), Is.EqualTo("Orders navigation"));
            Assert.That(labelledMarkup, Does.Contain("data-testid=\"orders-pager\""));
            Assert.That(GetAttribute(GetTag(labelledByMarkup, "nav"), "aria-labelledby"), Is.EqualTo("orders-heading"));
            Assert.That(GetAttribute(GetTag(labelledByMarkup, "nav"), "aria-label"), Is.Null);
        });
    }

    [Test]
    public async Task Url_mode_uses_custom_query_key_and_preserves_repeated_values_and_fragment()
    {
        var parameters = Parameters(3, 12, 5);
        parameters[nameof(DataPager.PageQueryParameter)] = "pageIndex";
        var markup = await RenderPagerAsync(parameters, "https://example.test/orders?filter=active&tag=one&tag=two&pageIndex=3#results");
        var pageOne = GetTags(markup, "a").First(tag => GetAttribute(tag, "class")?.Contains("bui-button", StringComparison.Ordinal) == true && GetText(tag) == "1");
        var href = GetAttribute(pageOne, "href");
        Assert.Multiple(() =>
        {
            Assert.That(href, Does.Contain("filter=active"));
            Assert.That(Regex.Matches(href!, "tag=").Count, Is.EqualTo(2));
            Assert.That(href, Does.Contain("pageIndex=1"));
            Assert.That(href, Does.Not.Contain("page=1"));
            Assert.That(href, Does.EndWith("#results"));
        });
    }

    [Test]
    public async Task Url_mode_keeps_native_anchor_for_current_page()
    {
        var parameters = Parameters(2, 7, 5);
        parameters[nameof(DataPager.PageQueryParameter)] = "p";
        var markup = await RenderPagerAsync(parameters);
        var current = GetTags(markup, "a").Single(tag => GetAttribute(tag, "aria-current") == "page");
        Assert.Multiple(() => { Assert.That(GetAttribute(current, "href"), Does.Contain("p=2")); Assert.That(GetAttribute(current, "aria-pressed"), Is.Null); });
    }

    [Test]
    public async Task Url_mode_uses_native_disabled_buttons_at_boundaries_and_anchors_for_available_actions()
    {
        var first = Parameters(1, 10);
        first[nameof(DataPager.PageQueryParameter)] = "pageIndex";
        var last = Parameters(10, 10);
        last[nameof(DataPager.PageQueryParameter)] = "pageIndex";
        var firstMarkup = await RenderPagerAsync(first);
        var lastMarkup = await RenderPagerAsync(last);
        var disabledFirst = GetTags(firstMarkup, "button").Single(tag => GetAttribute(tag, "class")?.Contains("bui-data-pager-first", StringComparison.Ordinal) == true);
        var enabledNext = GetTags(firstMarkup, "a").Single(tag => GetAttribute(tag, "class")?.Contains("bui-data-pager-next", StringComparison.Ordinal) == true);
        var disabledNext = GetTags(lastMarkup, "button").Single(tag => GetAttribute(tag, "class")?.Contains("bui-data-pager-next", StringComparison.Ordinal) == true);
        Assert.Multiple(() =>
        {
            Assert.That(HasBooleanAttribute(disabledFirst, "disabled"), Is.True);
            Assert.That(GetAttribute(disabledFirst, "href"), Is.Null);
            Assert.That(GetAttribute(disabledFirst, "type"), Is.EqualTo("button"));
            Assert.That(GetAttribute(enabledNext, "href"), Does.Contain("pageIndex=2"));
            Assert.That(HasBooleanAttribute(disabledNext, "disabled"), Is.True);
            Assert.That(GetAttribute(disabledNext, "href"), Is.Null);
            Assert.That(GetAttribute(disabledNext, "type"), Is.EqualTo("button"));
        });
    }

    [TestCase(1, 20, 5, new[] { 1, 2, 3, 4, 5 })]
    [TestCase(10, 20, 5, new[] { 8, 9, 10, 11, 12 })]
    [TestCase(20, 20, 5, new[] { 16, 17, 18, 19, 20 })]
    [TestCase(3, 4, 8, new[] { 1, 2, 3, 4 })]
    [TestCase(4, 200, 0, new[] { 4 })]
    public async Task Page_window_is_full_bounded_and_shifts_at_both_edges(int page, int pageCount, int maxButtons, int[] expected)
        => Assert.That(GetPageNumbers(await RenderPagerAsync(Parameters(page, pageCount, maxButtons))), Is.EqualTo(expected));

    [Test]
    public async Task Invalid_current_page_is_normalized_without_mutating_the_parameter()
    {
        var markup = await RenderPagerAsync(Parameters(999, 7, 5));
        var current = GetTags(markup, "button").Single(tag => GetAttribute(tag, "aria-current") == "page");
        Assert.Multiple(() =>
        {
            Assert.That(GetPageNumbers(markup), Is.EqualTo(new[] { 3, 4, 5, 6, 7 }));
            Assert.That(GetText(current), Is.EqualTo("7"));
            Assert.That(DataPager.NormalizePage(0, 7), Is.EqualTo(1));
            Assert.That(DataPager.NormalizePage(-10, 7), Is.EqualTo(1));
            Assert.That(DataPager.NormalizePage(99, 7), Is.EqualTo(7));
            Assert.That(DataPager.NormalizePage(99, 0), Is.EqualTo(0));
        });
    }

    [Test]
    public async Task Zero_page_count_renders_no_navigation_landmark()
        => Assert.That(await RenderPagerAsync(Parameters(1, 0)), Does.Not.Contain("<nav"));

    [Test]
    public async Task Persian_culture_localizes_navigation_and_icon_only_action_names()
    {
        var oldCulture = CultureInfo.CurrentCulture; var oldUiCulture = CultureInfo.CurrentUICulture;
        try
        {
            CultureInfo.CurrentCulture = new CultureInfo("fa-IR"); CultureInfo.CurrentUICulture = new CultureInfo("fa-IR");
            var services = CreateServices("https://example.test/orders"); services.AddSingleton<IStringLocalizer<DataPagerResources>>(new TestPagerLocalizer(true));
            var markup = await RenderPagerWithServicesAsync(Parameters(2, 5), services);
            Assert.Multiple(() =>
            {
                Assert.That(GetAttribute(GetTag(markup, "nav"), "aria-label"), Is.EqualTo("صفحه‌بندی"));
                var decoded = WebUtility.HtmlDecode(markup);
                Assert.That(decoded, Does.Contain("aria-label=\"صفحه اول\"")); Assert.That(decoded, Does.Contain("aria-label=\"صفحه قبل\""));
                Assert.That(decoded, Does.Contain("aria-label=\"صفحه بعد\"")); Assert.That(decoded, Does.Contain("aria-label=\"صفحه آخر\""));
            });
        }
        finally { CultureInfo.CurrentCulture = oldCulture; CultureInfo.CurrentUICulture = oldUiCulture; }
    }

    [Test]
    public async Task Embedded_resource_manager_localizes_english_and_persian_strings()
    {
        var oldCulture = CultureInfo.CurrentCulture;
        var oldUiCulture = CultureInfo.CurrentUICulture;
        try
        {
            var services = CreateServices("https://example.test/orders", useEmbeddedResources: true);
            CultureInfo.CurrentCulture = new CultureInfo("en-US");
            CultureInfo.CurrentUICulture = new CultureInfo("en-US");
            var english = await RenderPagerWithServicesAsync(Parameters(2, 5), services);
            CultureInfo.CurrentCulture = new CultureInfo("fa-IR");
            CultureInfo.CurrentUICulture = new CultureInfo("fa-IR");
            var persian = await RenderPagerWithServicesAsync(Parameters(2, 5), services);
            var decodedPersian = WebUtility.HtmlDecode(persian);
            Assert.Multiple(() =>
            {
                Assert.That(GetAttribute(GetTag(english, "nav"), "aria-label"), Is.EqualTo("Pagination"));
                Assert.That(english, Does.Contain("aria-label=\"First page\""));
                Assert.That(GetAttribute(GetTag(persian, "nav"), "aria-label"), Is.EqualTo("صفحه‌بندی"));
                Assert.That(decodedPersian, Does.Contain("aria-label=\"صفحه اول\""));
                Assert.That(decodedPersian, Does.Contain("aria-label=\"صفحه قبل\""));
                Assert.That(decodedPersian, Does.Contain("aria-label=\"صفحه بعد\""));
                Assert.That(decodedPersian, Does.Contain("aria-label=\"صفحه آخر\""));
            });
        }
        finally
        {
            CultureInfo.CurrentCulture = oldCulture;
            CultureInfo.CurrentUICulture = oldUiCulture;
        }
    }

    [Test]
    public async Task Page_numbers_remain_bounded_for_int_max_page_count()
        => Assert.That(GetPageNumbers(await RenderPagerAsync(Parameters(int.MaxValue, int.MaxValue, 5))), Is.EqualTo(new[] { int.MaxValue - 4, int.MaxValue - 3, int.MaxValue - 2, int.MaxValue - 1, int.MaxValue }));

    [Test]
    public async Task Excessive_max_page_buttons_are_capped_at_one_hundred()
        => Assert.That(GetPageNumbers(await RenderPagerAsync(Parameters(50, 1000, int.MaxValue))), Has.Length.EqualTo(100));

    [Test]
    public async Task Boundary_controls_are_natively_disabled_only_at_their_respective_edges()
    {
        var firstMarkup = await RenderPagerAsync(Parameters(1, 10));
        var middleMarkup = await RenderPagerAsync(Parameters(5, 10));
        var lastMarkup = await RenderPagerAsync(Parameters(10, 10));
        var firstButtons = GetTags(firstMarkup, "button");
        var middleButtons = GetTags(middleMarkup, "button");
        var lastButtons = GetTags(lastMarkup, "button");
        Assert.Multiple(() =>
        {
            Assert.That(HasBooleanAttribute(firstButtons[0], "disabled"), Is.True);
            Assert.That(HasBooleanAttribute(firstButtons[^1], "disabled"), Is.False);
            Assert.That(HasBooleanAttribute(middleButtons[0], "disabled"), Is.False);
            Assert.That(HasBooleanAttribute(middleButtons[^1], "disabled"), Is.False);
            Assert.That(HasBooleanAttribute(lastButtons[0], "disabled"), Is.False);
            Assert.That(HasBooleanAttribute(lastButtons[^1], "disabled"), Is.True);
        });
    }

    [Test]
    public async Task Bound_callback_is_awaited_and_does_not_mutate_parent_owned_page()
    {
        var release = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var started = false; var completed = false; var received = 0;
        var boundParameters = Parameters(2, 8);
        boundParameters[nameof(DataPager.PageChanged)] = EventCallback.Factory.Create<int>(this, async page => { started = true; received = page; await release.Task; completed = true; });
        var pager = await CapturePagerAsync(boundParameters);
        var pending = pager.GoToAsync(5);
        Assert.Multiple(() => { Assert.That(started, Is.True); Assert.That(completed, Is.False); Assert.That(pending.IsCompleted, Is.False); Assert.That(pager.EffectivePage, Is.EqualTo(2)); Assert.That(pager.Page, Is.EqualTo(2)); Assert.That(received, Is.EqualTo(5)); });
        release.SetResult(); await pending; Assert.That(completed, Is.True);
    }

    [Test]
    public async Task Unbound_mode_uses_local_state_and_url_mode_does_not_invoke_callback()
    {
        var unbound = await CapturePagerAsync(Parameters(2, 8)); await unbound.GoToAsync(6); Assert.That(unbound.EffectivePage, Is.EqualTo(6));
        var invoked = false; var url = Parameters(2, 8); url[nameof(DataPager.PageQueryParameter)] = "page"; url[nameof(DataPager.PageChanged)] = EventCallback.Factory.Create<int>(this, _ => invoked = true);
        var pager = await CapturePagerAsync(url); await pager.GoToAsync(7);
        Assert.Multiple(() => { Assert.That(invoked, Is.False); Assert.That(pager.EffectivePage, Is.EqualTo(2)); });
    }

    [Test]
    public void Existing_public_parameter_surface_is_preserved()
    {
        var actual = typeof(DataPager).GetProperties(BindingFlags.Instance | BindingFlags.Public).Where(p => p.DeclaringType == typeof(DataPager) && p.IsDefined(typeof(ParameterAttribute), true)).Select(p => p.Name).OrderBy(n => n).ToArray();
        Assert.That(actual, Is.EqualTo(new[] { "ButtonShape", "FirstButtonIcon", "FirstPageText", "LastButtonIcon", "LastPageText", "MaxPageButtons", "NextButtonIcon", "NextPageText", "Page", "PageChanged", "PageCount", "PageQueryParameter", "PreviousButtonIcon", "PreviousPageText", "ShowFirstPage", "ShowLastPage", "ShowNextPage", "ShowPreviousPage" }));
    }

    private static Dictionary<string, object?> Parameters(int page, int count, int max = 5) => new() { [nameof(DataPager.Page)] = page, [nameof(DataPager.PageCount)] = count, [nameof(DataPager.MaxPageButtons)] = max, [nameof(DataPager.ShowPreviousPage)] = true, [nameof(DataPager.ShowNextPage)] = true };
    private static Task<string> RenderPagerAsync(Dictionary<string, object?> parameters, string uri = "https://example.test/components/data-pagers") => RenderPagerWithServicesAsync(parameters, CreateServices(uri));
    private static async Task<string> RenderPagerWithServicesAsync(Dictionary<string, object?> parameters, ServiceCollection services)
    {
        await using var provider = services.BuildServiceProvider(); await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>()); string markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () => { var root = await renderer.RenderComponentAsync<DataPager>(ParameterView.FromDictionary(parameters)); await root.QuiescenceTask; markup = root.ToHtmlString(); }); return markup;
    }
    private static async Task<DataPager> CapturePagerAsync(Dictionary<string, object?> parameters)
    {
        await using var provider = CreateServices("https://example.test/components/data-pagers").BuildServiceProvider(); await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>()); DataPager? instance = null;
        var hostParameters = new Dictionary<string, object?> { [nameof(PagerHost.Parameters)] = parameters, [nameof(PagerHost.Capture)] = (Action<DataPager>)(pager => instance = pager) };
        await renderer.Dispatcher.InvokeAsync(async () => { var host = await renderer.RenderComponentAsync<PagerHost>(ParameterView.FromDictionary(hostParameters)); await host.QuiescenceTask; }); return instance ?? throw new InvalidOperationException("DataPager instance was not captured.");
    }
    private static ServiceCollection CreateServices(string uri, bool useEmbeddedResources = false)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<NavigationManager>(new TestNavigationManager(uri));
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        if (useEmbeddedResources)
            services.AddLocalization();
        else
            services.AddSingleton<IStringLocalizer<DataPagerResources>>(new TestPagerLocalizer(false));
        services.AddBluentUI();
        return services;
    }
    private static int[] GetPageNumbers(string markup) => GetTags(markup, "button").Select(GetText).Where(text => int.TryParse(text, NumberStyles.None, CultureInfo.InvariantCulture, out _)).Select(text => int.Parse(text, CultureInfo.InvariantCulture)).ToArray();
    private static string GetTag(string markup, string element) => Regex.Match(markup, $@"<{Regex.Escape(element)}\b[^>]*>", RegexOptions.IgnoreCase).Value;
    private static string[] GetTags(string markup, string element) => Regex.Matches(markup, $@"<{Regex.Escape(element)}\b[^>]*>.*?</{Regex.Escape(element)}>", RegexOptions.IgnoreCase | RegexOptions.Singleline).Select(m => m.Value).ToArray();
    private static string? GetAttribute(string tag, string name) { var m = Regex.Match(tag, $@"\b{Regex.Escape(name)}=""([^""]*)""", RegexOptions.IgnoreCase); return m.Success ? WebUtility.HtmlDecode(m.Groups[1].Value) : null; }
    private static string GetText(string tag) => WebUtility.HtmlDecode(Regex.Replace(Regex.Replace(tag, "<[^>]+>", string.Empty), "\\s+", " ").Trim());
    private static bool HasBooleanAttribute(string tag, string name) => Regex.IsMatch(tag, $@"\b{Regex.Escape(name)}(?:\s|=|>)", RegexOptions.IgnoreCase);

    private sealed class PagerHost : ComponentBase
    {
        [Parameter] public Dictionary<string, object?> Parameters { get; set; } = []; [Parameter] public Action<DataPager>? Capture { get; set; }
        protected override void BuildRenderTree(RenderTreeBuilder b) { b.OpenComponent<DataPager>(0); var i=1; foreach(var p in Parameters) b.AddAttribute(i++,p.Key,p.Value); b.AddComponentReferenceCapture(i++,o=>Capture?.Invoke((DataPager)o)); b.CloseComponent(); }
    }
    private sealed class TestNavigationManager : NavigationManager
    {
        public TestNavigationManager(string uri) => Initialize("https://example.test/", uri);
        protected override void NavigateToCore(string uri, bool forceLoad) => Uri=ToAbsoluteUri(uri).ToString();
    }
    private sealed class TestPagerLocalizer(bool persian) : IStringLocalizer<DataPagerResources>
    {
        private readonly Dictionary<string,string> en = new() { ["Pagination"]="Pagination",["FirstPage"]="First page",["PreviousPage"]="Previous page",["NextPage"]="Next page",["LastPage"]="Last page" };
        private readonly Dictionary<string,string> fa = new() { ["Pagination"]="صفحه‌بندی",["FirstPage"]="صفحه اول",["PreviousPage"]="صفحه قبل",["NextPage"]="صفحه بعد",["LastPage"]="صفحه آخر" };
        private Dictionary<string,string> Values => persian ? fa : en;
        public LocalizedString this[string name] => new(name, Values.GetValueOrDefault(name,name), false);
        public LocalizedString this[string name, params object[] arguments] => new(name,string.Format(this[name].Value,arguments),false);
        public IEnumerable<LocalizedString> GetAllStrings(bool includeParentCultures) => Values.Select(p=>new LocalizedString(p.Key,p.Value,false));
    }
    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) => ValueTask.FromResult(default(TValue)!);
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) => ValueTask.FromResult(default(TValue)!);
    }
}
