using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace RegexSampleGeneratorTest;

public sealed class DrawerContentRenderSemanticsTests
{
    [Test]
    public async Task DynamicComponentTakesPrecedenceAndReceivesContentParameters()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var parameters = new Dictionary<string, object?>
            {
                [nameof(DrawerContent.Title)] = "Dynamic content",
                [nameof(DrawerContent.ChildContent)] = TextContent("Fallback child content"),
                [nameof(DrawerContent.ContentComponentType)] = typeof(DynamicDrawerBody),
                [nameof(DrawerContent.ContentParameters)] = new Dictionary<string, object?>
                {
                    [nameof(DynamicDrawerBody.Message)] = "Forwarded parameter value"
                }
            };

            var root = await renderer.RenderComponentAsync<DrawerContent>(ParameterView.FromDictionary(parameters));
            await root.QuiescenceTask;

            var markup = root.ToHtmlString();
            Assert.Multiple(() =>
            {
                Assert.That(markup, Does.Contain("Forwarded parameter value"));
                Assert.That(markup, Does.Not.Contain("Fallback child content"));
                Assert.That(markup, Does.Contain("Dynamic content"));
            });
        });
    }

    [Test]
    public async Task DismissButtonCanBeHiddenWithoutRemovingConsumerFooter()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<DrawerContent>(ParameterView.FromDictionary(
                new Dictionary<string, object?>
                {
                    [nameof(DrawerContent.Title)] = "Consumer-managed dismissal",
                    [nameof(DrawerContent.ShowDismissButton)] = false,
                    [nameof(DrawerContent.ChildContent)] = TextContent("Body content"),
                    [nameof(DrawerContent.FooterContent)] = TextContent("Consumer close action")
                }));
            await root.QuiescenceTask;

            var markup = root.ToHtmlString();
            Assert.Multiple(() =>
            {
                Assert.That(markup, Does.Contain("Consumer close action"));
                Assert.That(markup, Does.Contain("<footer"));
                Assert.That(markup, Does.Not.Contain("aria-label="));
                Assert.That(markup, Does.Not.Contain("bui-button"));
            });
        });
    }

    [Test]
    public async Task ExplicitDismissLabelOverridesCascadedLabelAndWhitespaceFallsBack()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var drawer = new Drawer();
            typeof(Drawer).GetProperty(nameof(Drawer.CloseButtonLabel))!.SetValue(drawer, "Cascaded close label");
            var childContent = (RenderFragment)(builder =>
            {
                builder.OpenComponent<DrawerContent>(0);
                builder.AddAttribute(1, nameof(DrawerContent.Title), "Explicit label");
                builder.AddAttribute(2, nameof(DrawerContent.DismissButtonLabel), "Direct dismiss label");
                builder.CloseComponent();

                builder.OpenComponent<DrawerContent>(3);
                builder.AddAttribute(4, nameof(DrawerContent.Title), "Fallback label");
                builder.AddAttribute(5, nameof(DrawerContent.DismissButtonLabel), "   ");
                builder.CloseComponent();
            });

            var root = await renderer.RenderComponentAsync<CascadingDrawerHost>(ParameterView.FromDictionary(
                new Dictionary<string, object?>
                {
                    [nameof(CascadingDrawerHost.Drawer)] = drawer,
                    [nameof(CascadingDrawerHost.ChildContent)] = childContent
                }));
            await root.QuiescenceTask;

            var markup = root.ToHtmlString();
            Assert.Multiple(() =>
            {
                Assert.That(markup, Does.Contain("aria-label=\"Direct dismiss label\""));
                Assert.That(markup, Does.Contain("title=\"Direct dismiss label\""));
                Assert.That(markup, Does.Contain("aria-label=\"Cascaded close label\""));
                Assert.That(markup, Does.Contain("title=\"Cascaded close label\""));
            });
        });
    }

    [Test]
    public async Task FooterIsOmittedWhenNullAndRenderedWhenProvided()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var withoutFooter = await renderer.RenderComponentAsync<DrawerContent>(ParameterView.FromDictionary(
                new Dictionary<string, object?> { [nameof(DrawerContent.Title)] = "No footer" }));
            await withoutFooter.QuiescenceTask;
            Assert.That(withoutFooter.ToHtmlString(), Does.Not.Contain("<footer"));

            var withFooter = await renderer.RenderComponentAsync<DrawerContent>(ParameterView.FromDictionary(
                new Dictionary<string, object?>
                {
                    [nameof(DrawerContent.Title)] = "Has footer",
                    [nameof(DrawerContent.FooterContent)] = TextContent("Footer slot content")
                }));
            await withFooter.QuiescenceTask;
            Assert.That(withFooter.ToHtmlString(), Does.Contain("<footer").And.Contain("Footer slot content"));
        });
    }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddBluentUI();
        return services.BuildServiceProvider();
    }

    private static RenderFragment TextContent(string text) => builder => builder.AddContent(0, text);

    public sealed class DynamicDrawerBody : ComponentBase
    {
        [Parameter] public string? Message { get; set; }
        protected override void BuildRenderTree(RenderTreeBuilder builder) => builder.AddContent(0, Message);
    }

    private sealed class CascadingDrawerHost : ComponentBase
    {
        [Parameter] public Drawer? Drawer { get; set; }
        [Parameter] public RenderFragment? ChildContent { get; set; }

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<CascadingValue<Drawer>>(0);
            builder.AddAttribute(1, nameof(CascadingValue<Drawer>.Value), Drawer);
            builder.AddAttribute(2, nameof(CascadingValue<Drawer>.ChildContent), ChildContent);
            builder.CloseComponent();
        }
    }
}
