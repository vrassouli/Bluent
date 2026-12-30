using Bluent.UI.Components;
using Bluent.UI.Components.DrawerComponent;
using Bluent.UI.Extensions;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace RegexSampleGeneratorTest;

public class DrawerContainerTests
{
    [Test]
    public async Task OpeningSecondDrawerKeepsBothDrawersOpen()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(
            services,
            services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DrawerContainer>();
            var drawerService = services.GetRequiredService<IDrawerService>();

            var firstResult = drawerService.ShowAsync(TextContent("First drawer"));
            var secondResult = drawerService.ShowAsync(TextContent("Second drawer"));
            await container.QuiescenceTask;

            var markup = container.ToHtmlString();

            Assert.Multiple(() =>
            {
                Assert.That(CountOccurrences(markup, "class=\"drawer-wrapper\""), Is.EqualTo(2));
                Assert.That(CountOccurrences(markup, "class=\"bui-overlay "), Is.EqualTo(2));
                Assert.That(CountOccurrences(markup, "class=\"bui-drawer "), Is.EqualTo(2));
                Assert.That(markup, Does.Contain("First drawer"));
                Assert.That(markup, Does.Contain("Second drawer"));
                Assert.That(firstResult.IsCompleted, Is.False);
                Assert.That(secondResult.IsCompleted, Is.False);
            });
        });
    }

    [Test]
    public async Task NonModalDrawerDoesNotAddOverlay()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(
            services,
            services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DrawerContainer>();
            var drawerService = services.GetRequiredService<IDrawerService>();

            _ = drawerService.ShowAsync(
                TextContent("Modal drawer"),
                new DrawerConfiguration());
            _ = drawerService.ShowAsync(
                TextContent("Non-modal drawer"),
                new DrawerConfiguration(modal: false));
            await container.QuiescenceTask;

            var markup = container.ToHtmlString();

            Assert.Multiple(() =>
            {
                Assert.That(CountOccurrences(markup, "class=\"drawer-wrapper\""), Is.EqualTo(2));
                Assert.That(CountOccurrences(markup, "class=\"bui-overlay "), Is.EqualTo(1));
                Assert.That(markup, Does.Contain("--drawer-stack-index: 0"));
                Assert.That(markup, Does.Contain("--drawer-stack-index: 1"));
            });
        });
    }

    [Test]
    public async Task NamedDrawerUsesAccessibleNameWithoutClaimingKeyboardModality()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(
            services,
            services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DrawerContainer>();
            var service = services.GetRequiredService<IDrawerService>();
            _ = service.ShowAsync(
                TextContent("Named drawer content"),
                new DrawerConfiguration
                {
                    AccessibleName = "Review details",
                    AccessibleDescription = "Review the submitted record"
                });

            await container.QuiescenceTask;
            var markup = container.ToHtmlString();

            Assert.Multiple(() =>
            {
                Assert.That(markup, Does.Contain(string.Concat("aria-label=", (char)34, "Review details", (char)34)));
                Assert.That(markup, Does.Contain("Review the submitted record"));
                Assert.That(markup, Does.Not.Contain(string.Concat("aria-modal=", (char)34, "true", (char)34)));
                Assert.That(markup, Does.Not.Contain("data-bui-v3-keyboard-modal"));
            });
        });
    }
    [Test]
    public async Task RawConfigurationCloseButtonLabelFlowsIntoCustomDrawerContent()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(
            services,
            services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DrawerContainer>();
            var service = services.GetRequiredService<IDrawerService>();
            RenderFragment content = builder =>
            {
                builder.OpenComponent<DrawerContent>(0);
                builder.AddAttribute(1, nameof(DrawerContent.Title), "Review submission");
                builder.CloseComponent();
            };

            _ = service.ShowAsync(content, new DrawerConfiguration
            {
                AccessibleName = "Submission review",
                CloseButtonLabel = "Close submission review"
            });

            await container.QuiescenceTask;
            var markup = container.ToHtmlString();

            Assert.Multiple(() =>
            {
                Assert.That(markup, Does.Contain(string.Concat("aria-label=", (char)34, "Submission review", (char)34)));
                Assert.That(markup, Does.Contain("Review submission"));
                Assert.That(markup, Does.Contain(string.Concat("aria-label=", (char)34, "Close submission review", (char)34)));
                Assert.That(markup, Does.Not.Contain("aria-labelledby="));
            });
        });
    }
    [Test]
    public async Task TitleServiceKeepsVisibleHeadingAndAccessibleSurfaceName()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(
            services,
            services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DrawerContainer>();
            var service = services.GetRequiredService<IDrawerService>();

            _ = service.ShowAsync<EmptyDrawerBody>(
                "Review submission",
                null,
                options => options
                    .SetAccessibleDrawer("Submission review", "Close submission review")
                    .SetAccessibleDescription("Check the submitted values"));

            await container.QuiescenceTask;
            var markup = container.ToHtmlString();

            Assert.Multiple(() =>
            {
                Assert.That(markup, Does.Contain("Review submission"));
                Assert.That(markup, Does.Contain(string.Concat("aria-label=", (char)34, "Submission review", (char)34)));
                Assert.That(markup, Does.Contain("Check the submitted values"));
                Assert.That(markup, Does.Contain(string.Concat("aria-label=", (char)34, "Close submission review", (char)34)));
                Assert.That(markup, Does.Not.Contain("aria-labelledby="));
            });
        });
    }
    [Test]
    public async Task ThemeScopeIsAppliedToDrawerWrapperWithoutChangingHost()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(
            services,
            services.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var container = await renderer.RenderComponentAsync<DrawerContainer>();
            var service = services.GetRequiredService<IDrawerService>();
            _ = service.ShowAsync(
                TextContent("Scoped RTL content"),
                new DrawerConfiguration
                {
                    AccessibleName = "Scoped RTL drawer",
                    ThemeScope = new PortalThemeScope("dark", "rtl", "compact", true, "word")
                });

            await container.QuiescenceTask;
            var markup = container.ToHtmlString();

            Assert.Multiple(() =>
            {
                Assert.That(markup, Does.Contain(string.Concat("data-bui-theme=", (char)34, "dark", (char)34)));
                Assert.That(markup, Does.Contain(string.Concat("data-density=", (char)34, "compact", (char)34)));
                Assert.That(markup, Does.Contain(string.Concat("data-bui-brand=", (char)34, "word", (char)34)));
                Assert.That(markup, Does.Contain(string.Concat("dir=", (char)34, "rtl", (char)34)));
                Assert.That(markup, Does.Contain("data-bui-v3-tokens="));
            });
        });
    }
    [Test]
    public void ModalKeyboardRequiresNamedModalDrawer()
    {
        var services = CreateServices();
        try
        {
            var service = services.GetRequiredService<IDrawerService>();

            Assert.Throws<ArgumentException>(() => service.ShowAsync(
                TextContent("Unnamed keyboard drawer"),
                new DrawerConfiguration { EnableModalKeyboard = true }));

            Assert.Throws<ArgumentException>(() => service.ShowAsync(
                TextContent("Non-modal keyboard drawer"),
                new DrawerConfiguration(modal: false)
                {
                    AccessibleName = "Named but nonmodal",
                    EnableModalKeyboard = true
                }));

            Assert.Throws<ArgumentException>(() => service.ShowAsync(
                TextContent("Description without name"),
                new DrawerConfiguration { AccessibleDescription = "Description" }));

            Assert.Throws<ArgumentException>(() => service.ShowAsync(
                TextContent("Empty launcher"),
                new DrawerConfiguration { ReturnFocusTargetId = " " }));
        }
        finally
        {
            services.Dispose();
        }
    }

    [Test]
    public async Task PageLocalHostDisposalCompletesOptInDrawerRequest()
    {
        await using var services = CreateServices();
        var renderer = new HtmlRenderer(
            services,
            services.GetRequiredService<ILoggerFactory>());
        Task<dynamic?>? pending = null;

        try
        {
            await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var container = await renderer.RenderComponentAsync<DrawerContainer>();
                pending = services.GetRequiredService<IDrawerService>().ShowAsync(
                    TextContent("Return focus only"),
                    new DrawerConfiguration { ReturnFocusTargetId = "drawer-launcher" });

                await container.QuiescenceTask;
                Assert.That(pending.IsCompleted, Is.False);
            });
        }
        finally
        {
            await renderer.DisposeAsync();
        }

        Assert.That(pending, Is.Not.Null);
        Assert.That(pending!.IsCompletedSuccessfully, Is.True);
        Assert.That((object?)await pending, Is.Null);
    }

    [Test]
    public async Task PageLocalHostDisposalCompletesLegacyUnnamedDrawerRequest()
    {
        await using var services = CreateServices();
        var renderer = new HtmlRenderer(
            services,
            services.GetRequiredService<ILoggerFactory>());
        Task<dynamic?>? pending = null;

        try
        {
            await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var container = await renderer.RenderComponentAsync<DrawerContainer>();
                pending = services.GetRequiredService<IDrawerService>().ShowAsync(
                    TextContent("Legacy route-local request"));

                await container.QuiescenceTask;
                Assert.That(pending.IsCompleted, Is.False);
            });
        }
        finally
        {
            await renderer.DisposeAsync();
        }

        Assert.That(pending, Is.Not.Null);
        Assert.That(pending!.IsCompletedSuccessfully, Is.True);
        Assert.That((object?)await pending, Is.Null);
    }
    [Test]
    public async Task ClosingServiceDrawerCompletesResultAndRemovesContainerSurface()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(
            services,
            services.GetRequiredService<ILoggerFactory>());

        DrawerContainer? drawerContainer = null;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<DrawerContainerCaptureHost>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(DrawerContainerCaptureHost.OnContainerCreated)] =
                        (Action<DrawerContainer>)(value => drawerContainer = value)
                }));

            Assert.That(drawerContainer, Is.Not.Null);

            var pending = services.GetRequiredService<IDrawerService>().ShowAsync(
                TextContent("Close lifecycle"),
                new DrawerConfiguration());

            await root.QuiescenceTask;

            var contexts = (System.Collections.IEnumerable)typeof(DrawerContainer)
                .GetField("_contexts", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
                .GetValue(drawerContainer)!;
            var context = contexts.Cast<object>().Single();
            var drawer = (Drawer)context.GetType()
                .GetProperty("DrawerReference", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
                .GetValue(context)!;

            drawer.Close("accepted");
            var animationEnd = typeof(Drawer).GetMethod(
                "AnimationEndedHandler",
                System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!;
            await (Task)animationEnd.Invoke(drawer, null)!;
            await root.QuiescenceTask;

            Assert.Multiple(() =>
            {
                Assert.That(pending.IsCompletedSuccessfully, Is.True);
                Assert.That(root.ToHtmlString(), Does.Not.Contain("Close lifecycle"));
            });

            Assert.That((string?)await pending, Is.EqualTo("accepted"));
        });
    }

    private sealed class DrawerContainerCaptureHost : ComponentBase
    {
        [Parameter] public Action<DrawerContainer>? OnContainerCreated { get; set; }

        protected override void BuildRenderTree(Microsoft.AspNetCore.Components.Rendering.RenderTreeBuilder builder)
        {
            builder.OpenComponent<DrawerContainer>(0);
            builder.AddComponentReferenceCapture(1, component =>
                OnContainerCreated?.Invoke((DrawerContainer)component));
            builder.CloseComponent();
        }
    }
    [Test]
    public async Task ClosingDrawerNotifiesOnlyOnceWhenBothAnimationsEnd()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(
            services,
            services.GetRequiredService<ILoggerFactory>());

        Drawer? drawer = null;
        var closeCount = 0;
        var closeCallback = EventCallback.Factory.Create<dynamic?>(
            this,
            _ =>
            {
                closeCount++;
                return Task.CompletedTask;
            });

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<DrawerCaptureHost>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(DrawerCaptureHost.OnClose)] = closeCallback,
                    [nameof(DrawerCaptureHost.OnDrawerCreated)] = (Action<Drawer>)(value => drawer = value)
                }));

            await root.QuiescenceTask;
            Assert.That(drawer, Is.Not.Null);

            drawer!.Close("accepted");
            var handler = typeof(Drawer).GetMethod(
                "AnimationEndedHandler",
                System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!;

            await (Task)handler.Invoke(drawer, null)!;
            await (Task)handler.Invoke(drawer, null)!;
            await root.QuiescenceTask;
        });

        Assert.That(closeCount, Is.EqualTo(1));
    }

    private sealed class DrawerCaptureHost : ComponentBase
    {
        [Parameter] public EventCallback<dynamic?> OnClose { get; set; }
        [Parameter] public Action<Drawer>? OnDrawerCreated { get; set; }

        protected override void BuildRenderTree(Microsoft.AspNetCore.Components.Rendering.RenderTreeBuilder builder)
        {
            builder.OpenComponent<Drawer>(0);
            builder.AddAttribute(1, nameof(Drawer.OnClose), OnClose);
            builder.AddComponentReferenceCapture(2, component => OnDrawerCreated?.Invoke((Drawer)component));
            builder.CloseComponent();
        }
    }

    public sealed class EmptyDrawerBody : ComponentBase { }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddBluentUI();

        return services.BuildServiceProvider();
    }

    private static RenderFragment TextContent(string text)
    {
        return builder => builder.AddContent(0, text);
    }

    private static int CountOccurrences(string value, string search)
    {
        return (value.Length - value.Replace(search, string.Empty).Length) / search.Length;
    }
}
