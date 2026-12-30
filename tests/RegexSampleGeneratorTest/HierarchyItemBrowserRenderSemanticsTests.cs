using System.Text.RegularExpressions;
using Bluent.UI.Extensions;
using Bluent.UI.Utilities;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class HierarchyItemBrowserRenderSemanticsTests
{
    [Test]
    public async Task MustExistAcceptsExistingNameWithoutCaseSensitivity()
    {
        var markup = await RenderBrowserAsync(mustExist: true, defaultFileName: "report.pdf");
        var selectButton = FindButton(markup, "Select");
        Assert.Multiple(() => { Assert.That(selectButton, Is.Not.Empty); Assert.That(selectButton, Does.Not.Contain("disabled")); });
    }

    [Test]
    public async Task MustExistRejectsMissingName()
    {
        var markup = await RenderBrowserAsync(mustExist: true, defaultFileName: "missing.pdf");
        Assert.That(FindButton(markup, "Select"), Does.Contain("disabled"));
    }

    [Test]
    public async Task CreateModeRejectsNameThatOnlyDiffersByCase()
    {
        var markup = await RenderBrowserAsync(mustExist: false, defaultFileName: "report.pdf");
        Assert.That(FindButton(markup, "Select"), Does.Contain("disabled"));
    }

    [Test]
    public async Task CreateModeAcceptsUniqueName()
    {
        var markup = await RenderBrowserAsync(mustExist: false, defaultFileName: "new-report.pdf");
        Assert.That(FindButton(markup, "Select"), Does.Not.Contain("disabled"));
    }

    [Test]
    public async Task BrowserRendersAsyncProviderItemsAsBluentButtons()
    {
        var markup = await RenderBrowserAsync();
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("Report.PDF"));
            Assert.That(markup, Does.Contain("aria-pressed=\"false\""));
            Assert.That(markup, Does.Not.Contain("Nothing to display."));
        });
    }
    [Test]
    public async Task BrowserProvidesAccessibleNamesForNavigationAndOptionalActions()
    {
        var markup = await RenderBrowserAsync(rename: true, delete: true,
            additionalAttributes: new Dictionary<string, object?> { ["dir"] = "rtl", ["data-testid"] = "hierarchy-item-browser" });
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-label=\"Back\""));
            Assert.That(markup, Does.Contain("aria-label=\"Forward\""));
            Assert.That(markup, Does.Contain("aria-label=\"Up\""));
            Assert.That(markup, Does.Contain("aria-label=\"Path\""));
            Assert.That(markup, Does.Contain("aria-label=\"Locations\""));
            Assert.That(markup, Does.Contain("aria-label=\"Items\""));
            Assert.That(markup, Does.Contain("aria-label=\"Rename\""));
            Assert.That(markup, Does.Contain("aria-label=\"Delete\""));
            Assert.That(markup, Does.Contain("dir=\"rtl\""));
            Assert.That(markup, Does.Contain("data-testid=\"hierarchy-item-browser\""));
        });
    }

    [Test]
    public async Task OptionalEditActionsAreNotRenderedWithoutCallbacks()
    {
        var markup = await RenderBrowserAsync();
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Not.Contain("aria-label=\"Rename\""));
            Assert.That(markup, Does.Not.Contain("aria-label=\"Delete\""));
        });
    }

    [Test]
    public async Task BrowserMarksEmptyCollectionAsLiveStatus()
    {
        var markup = await RenderBrowserAsync(empty: true);
        Assert.That(markup, Does.Contain("role=\"status\" aria-live=\"polite\""));
    }

    private static string FindButton(string markup, string label) =>
        Regex.Matches(markup, "<button\\b[^>]*>.*?</button>", RegexOptions.Singleline)
            .Select(match => match.Value)
            .FirstOrDefault(button => button.Contains($"aria-label=\"{label}\"", StringComparison.Ordinal)) ?? string.Empty;

    private static async Task<string> RenderBrowserAsync(
        bool mustExist = false, string? defaultFileName = null,
        bool rename = false, bool delete = false, bool empty = false,
        Dictionary<string, object?>? additionalAttributes = null)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddSingleton<NavigationManager, TestNavigationManager>();
        services.AddBluentUI();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var parameters = new Dictionary<string, object?>
        {
            [nameof(HierarchyItemBrowser.GetHierarchyItems)] = (ReadHierarchyItemsDelegate)(async _ =>
            {
                await Task.Delay(10);
                return empty ? new List<HierarchyItem>() : new List<HierarchyItem> { new("Report.PDF") };
            }),
            [nameof(HierarchyItemBrowser.MustExist)] = mustExist,
            [nameof(HierarchyItemBrowser.DefaultFileName)] = defaultFileName
        };
        if (rename)
            parameters[nameof(HierarchyItemBrowser.OnRenameItem)] = EventCallback.Factory.Create<(HierarchyPathSelection item, string name)>(new object(), _ => Task.CompletedTask);
        if (delete)
            parameters[nameof(HierarchyItemBrowser.OnDeleteItem)] = EventCallback.Factory.Create<HierarchyPathSelection>(new object(), _ => Task.CompletedTask);
        if (additionalAttributes is not null)
            parameters[nameof(HierarchyItemBrowser.AdditionalAttributes)] = additionalAttributes;

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<HierarchyItemBrowser>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });
        return markup;
    }

    private sealed class TestNavigationManager : NavigationManager
    {
        public TestNavigationManager() => Initialize("http://localhost/", "http://localhost/");
        protected override void NavigateToCore(string uri, bool forceLoad) { }
    }

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) => ValueTask.FromResult(default(TValue)!);
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) => ValueTask.FromResult(default(TValue)!);
    }
}
