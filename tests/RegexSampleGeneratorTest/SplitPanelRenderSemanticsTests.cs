using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;
using NUnit.Framework;

namespace RegexSampleGeneratorTest;

public sealed class SplitPanelRenderSemanticsTests
{
    [Test]
    public async Task RendersAllEightNamedSeparatorsAndKeepsCenterNonResizable()
    {
        var markup = await RenderAsync(Regions());
        Assert.That(Count(markup, "role=\"separator\""), Is.EqualTo(8));
        Assert.That(markup, Does.Contain("aria-orientation=\"horizontal\""));
        Assert.That(markup, Does.Contain("aria-orientation=\"vertical\""));
        Assert.That(markup, Does.Contain("aria-label=\"Resize header panel\""));
        Assert.That(markup, Does.Contain("aria-label=\"Resize start-side panel\""));
        Assert.That(markup, Does.Contain("aria-label=\"Resize end panel\""));
        Assert.That(markup, Does.Contain("aria-controls=\""));
        Assert.That(markup, Does.Contain("Center content"));
        Assert.That(markup, Does.Not.Contain("center-resizer"));
    }

    [Test]
    public async Task AppliesMinAndMaxConstraintsToEveryRegionOnItsCorrectAxis()
    {
        var parameters = Regions();
        var expected = new Dictionary<string, string>
        {
            [nameof(SplitPanelContainer.HeaderMinSize)] = "min-height:40px",
            [nameof(SplitPanelContainer.HeaderMaxSize)] = "max-height:90px",
            [nameof(SplitPanelContainer.TopMinSize)] = "min-height:30px",
            [nameof(SplitPanelContainer.TopMaxSize)] = "max-height:80px",
            [nameof(SplitPanelContainer.BottomMinSize)] = "min-height:25px",
            [nameof(SplitPanelContainer.BottomMaxSize)] = "max-height:75px",
            [nameof(SplitPanelContainer.FooterMinSize)] = "min-height:35px",
            [nameof(SplitPanelContainer.FooterMaxSize)] = "max-height:85px",
            [nameof(SplitPanelContainer.StartMinSize)] = "min-width:120px",
            [nameof(SplitPanelContainer.StartMaxSize)] = "max-width:280px",
            [nameof(SplitPanelContainer.StartSideMinSize)] = "min-width:70px",
            [nameof(SplitPanelContainer.StartSideMaxSize)] = "max-width:180px",
            [nameof(SplitPanelContainer.EndMinSize)] = "min-width:110px",
            [nameof(SplitPanelContainer.EndMaxSize)] = "max-width:270px",
            [nameof(SplitPanelContainer.EndSideMinSize)] = "min-width:60px",
            [nameof(SplitPanelContainer.EndSideMaxSize)] = "max-width:160px"
        };
        var values = new[] {40,90,30,80,25,75,35,85,120,280,70,180,110,270,60,160};
        var index = 0;
        foreach (var parameter in expected.Keys)
            parameters[parameter] = values[index++];

        var markup = await RenderAsync(parameters);
        foreach (var value in expected.Values)
            Assert.That(markup, Does.Contain(value), value);
    }

    [TestCase(nameof(SplitPanelContainer.HeaderMinSize))]
    [TestCase(nameof(SplitPanelContainer.TopMinSize))]
    [TestCase(nameof(SplitPanelContainer.BottomMinSize))]
    [TestCase(nameof(SplitPanelContainer.FooterMinSize))]
    [TestCase(nameof(SplitPanelContainer.StartMinSize))]
    [TestCase(nameof(SplitPanelContainer.StartSideMinSize))]
    [TestCase(nameof(SplitPanelContainer.EndMinSize))]
    [TestCase(nameof(SplitPanelContainer.EndSideMinSize))]
    [TestCase(nameof(SplitPanelContainer.HeaderMaxSize))]
    [TestCase(nameof(SplitPanelContainer.TopMaxSize))]
    [TestCase(nameof(SplitPanelContainer.BottomMaxSize))]
    [TestCase(nameof(SplitPanelContainer.FooterMaxSize))]
    [TestCase(nameof(SplitPanelContainer.StartMaxSize))]
    [TestCase(nameof(SplitPanelContainer.StartSideMaxSize))]
    [TestCase(nameof(SplitPanelContainer.EndMaxSize))]
    [TestCase(nameof(SplitPanelContainer.EndSideMaxSize))]
    public void RejectsNegativeBounds(string parameter)
    {
        var parameters = Regions();
        parameters[parameter] = -1;
        Assert.ThrowsAsync<InvalidOperationException>(async () => await RenderAsync(parameters));
    }

    [Test]
    public void RejectsMinSizeGreaterThanMaxSize()
    {
        var parameters = Regions();
        parameters[nameof(SplitPanelContainer.StartMinSize)] = 201;
        parameters[nameof(SplitPanelContainer.StartMaxSize)] = 200;
        Assert.ThrowsAsync<InvalidOperationException>(async () => await RenderAsync(parameters));
    }

    [Test]
    public async Task FixedResizeModeDoesNotExposeFocusableSeparator()
    {
        var parameters = Regions();
        parameters[nameof(SplitPanelContainer.HeaderResizeMode)] = ResizeMode.Fixed;
        parameters[nameof(SplitPanelContainer.StartResizeMode)] = ResizeMode.Fixed;
        var markup = await RenderAsync(parameters);
        Assert.That(Count(markup, "role=\"separator\""), Is.EqualTo(6));
        Assert.That(markup, Does.Not.Contain("Resize header panel"));
        Assert.That(markup, Does.Not.Contain("Resize start panel"));
    }

    [Test]
    public async Task CenterOnlyLayoutDoesNotAddResizeControls()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(SplitPanelContainer.Center)] = Content("Center content")
        });
        Assert.That(markup, Does.Contain("Center content"));
        Assert.That(markup, Does.Not.Contain("role=\"separator\""));
        Assert.That(markup, Does.Not.Contain("resizer"));
    }

    private static Dictionary<string, object?> Regions() => new()
    {
        [nameof(SplitPanelContainer.Header)] = Content("Header content"),
        [nameof(SplitPanelContainer.Top)] = Content("Top content"),
        [nameof(SplitPanelContainer.StartSide)] = Content("Start side content"),
        [nameof(SplitPanelContainer.Start)] = Content("Start content"),
        [nameof(SplitPanelContainer.Center)] = Content("Center content"),
        [nameof(SplitPanelContainer.End)] = Content("End content"),
        [nameof(SplitPanelContainer.EndSide)] = Content("End side content"),
        [nameof(SplitPanelContainer.Bottom)] = Content("Bottom content"),
        [nameof(SplitPanelContainer.Footer)] = Content("Footer content")
    };

    private static int Count(string value, string fragment) =>
        (value.Length - value.Replace(fragment, string.Empty, StringComparison.Ordinal).Length) / fragment.Length;

    private static RenderFragment Content(string value) => builder => builder.AddContent(0, value);

    private static async Task<string> RenderAsync(Dictionary<string, object?> parameters)
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<SplitPanelContainer>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });
        return markup;
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);
    }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        return services.BuildServiceProvider();
    }
}
