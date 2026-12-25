using System.Reflection;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Bluent.UI.Services;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.HtmlRendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class DockPanelRenderSemanticsTests
{
    [Test]
    public void DockServiceDeactivatingAnInactivePanelDoesNotClearTheCurrentPanel()
    {
        var service = new DockService();
        var first = CreatePanel(service, "tools", "Explorer");
        var second = CreatePanel(service, "tools", "Search");

        service.ActivatePanel(first);
        service.DeactivatePanel(second);

        Assert.That(service.GetActivePanel("tools"), Is.SameAs(first));
    }

    [Test]
    public void DockServiceRegistersEachPanelOnceAndRemovesEmptyDockAreas()
    {
        var service = new DockService();
        var panel = CreatePanel(service, "tools", "Explorer");

        service.RegisterPanel(panel, "tools");
        service.RegisterPanel(panel, "tools");

        Assert.Multiple(() =>
        {
            Assert.That(service.GetRegisteredPanels("tools"), Has.Count.EqualTo(1));
            Assert.That(service.GetDockNames(), Is.EqualTo(new[] { "tools" }));
        });

        service.UnregisterPanel(panel);

        Assert.Multiple(() =>
        {
            Assert.That(service.GetRegisteredPanels("tools"), Is.Empty);
            Assert.That(service.GetDockNames(), Is.Empty);
            Assert.That(service.GetActivePanel("tools"), Is.Null);
        });
    }

    [Test]
    public void DockPanelMovingAreasRemovesThePreviousRegistrationAndKeepsItsActiveState()
    {
        var service = new DockService();
        var panel = CreatePanel(service, "tools", "Explorer");
        service.RegisterPanel(panel, "tools");
        SetPrivateField(panel, "_registeredDockName", "tools");
        service.ActivatePanel(panel);

        panel.SetDockName("navigation");

        Assert.Multiple(() =>
        {
            Assert.That(panel.DockName, Is.EqualTo("navigation"));
            Assert.That(service.GetRegisteredPanels("tools"), Is.Empty);
            Assert.That(service.GetRegisteredPanels("navigation"), Is.EqualTo(new[] { panel }));
            Assert.That(service.GetDockNames(), Is.EqualTo(new[] { "navigation" }));
            Assert.That(service.GetActivePanel("tools"), Is.Null);
            Assert.That(service.GetActivePanel("navigation"), Is.SameAs(panel));
        });
    }

    [Test]
    public void DockServicePreservesImplicitActivePanelAcrossModeChangesAndKeepsExplicitlyEmptyAreasEmpty()
    {
        var service = new DockService();
        var panel = CreatePanel(service, "tools", "Explorer");
        service.RegisterPanel(panel, "tools");

        Assert.That(service.GetActivePanel("tools"), Is.SameAs(panel));

        service.SetDockMode("tools", DockMode.Floating);

        Assert.Multiple(() =>
        {
            Assert.That(service.GetActivePanel("tools"), Is.SameAs(panel));
            Assert.That(service.GetDockMode("tools"), Is.EqualTo(DockMode.Floating));
        });

        service.SetDockMode("tools", DockMode.Pinned);
        Assert.That(service.GetActivePanel("tools"), Is.SameAs(panel));

        service.DeactivatePanel(panel);
        service.SetDockMode("tools", DockMode.Floating);

        Assert.That(service.GetActivePanel("tools"), Is.Null,
            "Switching modes must not reactivate an area that was explicitly emptied.");
    }
    [Test]
    public void DockServiceRaisesModeChangeOnlyForAnActualTransition()
    {
        var service = new DockService();
        var changedAreas = new List<string>();
        service.PanelDockModeChanged += (_, args) => changedAreas.Add(args.DockName);

        service.SetDockMode("tools", DockMode.Pinned);
        service.SetDockMode("tools", DockMode.Floating);
        service.SetDockMode("tools", DockMode.Floating);
        service.SetDockMode("tools", DockMode.Pinned);

        Assert.Multiple(() =>
        {
            Assert.That(changedAreas, Is.EqualTo(new[] { "tools", "tools" }));
            Assert.That(service.GetDockMode("tools"), Is.EqualTo(DockMode.Pinned));
        });
    }

    [Test]
    public async Task DockBarRendersNamedToggleButtonsAndDetachesEveryServiceSubscriptionOnDispose()
    {
        var service = new DockService();
        service.RegisterPanel(CreatePanel(service, "tools", "Explorer"), "tools");
        service.RegisterPanel(CreatePanel(service, "tools", "Search"), "tools");

        var services = CreateServices(service);
        var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        HtmlRootComponent root = default;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            root = await renderer.RenderComponentAsync<DockBar>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(DockBar.DockName)] = "tools"
                }));

            await root.QuiescenceTask;

            var markup = root.ToHtmlString();
            Assert.Multiple(() =>
            {
                Assert.That(markup, Does.Contain("role=\"group\""));
                Assert.That(markup, Does.Contain("bui-dock-bar"));
                Assert.That(markup, Does.Not.Contain("bui-dock-bar vertical"));
                Assert.That(markup, Does.Contain("aria-label=\"Explorer\""));
                Assert.That(markup, Does.Contain("aria-label=\"Search\""));
                Assert.That(markup, Does.Contain("aria-pressed=\"false\""));
            });
        });

        await renderer.DisposeAsync();

        Assert.Multiple(() =>
        {
            Assert.That(GetEventSubscriberCount(service, "PanelActivated"), Is.Zero);
            Assert.That(GetEventSubscriberCount(service, "PanelDeactivated"), Is.Zero);
            Assert.That(GetEventSubscriberCount(service, "PanelRegistered"), Is.Zero);
            Assert.That(GetEventSubscriberCount(service, "PanelUnregistered"), Is.Zero);
            Assert.That(GetEventSubscriberCount(service, "PanelDockModeChanged"), Is.Zero);
        });

        await services.DisposeAsync();
    }

    [Test]
    public async Task DockBarForwardsVisibleTitlesVerticalOrientationAndRotationAndRendersActiveState()
    {
        var service = new DockService();
        var panel = CreatePanel(service, "rotated-actions", "Command history");
        service.RegisterPanel(panel, "rotated-actions");
        service.ActivatePanel(panel);

        var services = CreateServices(service);
        await using var provider = services;
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<DockBar>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(DockBar.DockName)] = "rotated-actions",
                    [nameof(DockBar.DisplayTitle)] = true,
                    [nameof(DockBar.Orientation)] = Orientation.Vertical,
                    [nameof(DockBar.RotateItems)] = true,
                    [nameof(DockBar.AdditionalAttributes)] = new Dictionary<string, object>
                    {
                        ["aria-label"] = "Rotated command panels"
                    }
                }));

            await root.QuiescenceTask;
            markup = root.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=" + (char)34 + "group" + (char)34));
            Assert.That(markup, Does.Contain("aria-label=" + (char)34 + "Rotated command panels" + (char)34));
            Assert.That(markup, Does.Contain("class=" + (char)34 + "bui-dock-bar vertical"));
            Assert.That(markup, Does.Contain("Command history"));
            Assert.That(markup, Does.Contain("class=" + (char)34 + "bui-button vertical rotated"));
            Assert.That(markup, Does.Contain("aria-pressed=" + (char)34 + "true" + (char)34));
            Assert.That(markup, Does.Not.Contain("aria-label=" + (char)34 + "Command history" + (char)34));
        });
    }

    [Test]
    public async Task DockContainerRendersAnAccessibleNamedRegionAndLocalizedHeaderActions()
    {
        var service = new DockService();
        var panel = CreatePanel(service, "tools", "Explorer");
        SetPublicProperty(panel, nameof(DockPanel.Icon), null);
        SetPublicProperty(panel, nameof(DockPanel.ChildContent),
            (RenderFragment)(builder => builder.AddContent(0, "Explorer content")));
        service.RegisterPanel(panel, "tools");
        service.SetDockMode("tools", DockMode.Pinned);

        var services = CreateServices(service);
        await using var provider = services;
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<DockContainer>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(DockContainer.DockName)] = "tools"
                }));

            await root.QuiescenceTask;
            markup = root.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"region\""));
            Assert.That(markup, Does.Contain("aria-label=\"Explorer\""));
            Assert.That(markup, Does.Contain("aria-label=\"More actions\""));
            Assert.That(markup, Does.Contain("aria-label=\"Close Explorer\""));
            Assert.That(markup, Does.Contain("Explorer content"));
        });
    }

    [Test]
    public async Task DockContainerCollapsesAndRestoresSplitPanelMinSizeBounds()
    {
        var service = new DockService();
        var explorer = CreatePanel(service, "explorer", "Explorer");
        var workbench = CreatePanel(service, "workbench", "Workbench");
        service.RegisterPanel(explorer, "explorer");
        service.DeactivatePanel(explorer);
        service.RegisterPanel(workbench, "workbench");
        service.ActivatePanel(workbench);

        var services = CreateServices(service);
        await using var provider = services;
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        string initialMarkup = string.Empty;
        string afterCloseMarkup = string.Empty;
        string afterReopenMarkup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<SplitPanelContainer>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(SplitPanelContainer.StartMinSize)] = 220,
                    [nameof(SplitPanelContainer.StartMaxSize)] = 420,
                    [nameof(SplitPanelContainer.BottomMinSize)] = 130,
                    [nameof(SplitPanelContainer.BottomMaxSize)] = 360,
                    [nameof(SplitPanelContainer.Start)] = (RenderFragment)(builder =>
                    {
                        builder.OpenComponent<DockContainer>(0);
                        builder.AddAttribute(1, nameof(DockContainer.DockName), "explorer");
                        builder.CloseComponent();
                    }),
                    [nameof(SplitPanelContainer.Bottom)] = (RenderFragment)(builder =>
                    {
                        builder.OpenComponent<DockContainer>(0);
                        builder.AddAttribute(1, nameof(DockContainer.DockName), "workbench");
                        builder.CloseComponent();
                    }),
                    [nameof(SplitPanelContainer.Center)] = (RenderFragment)(builder =>
                        builder.AddContent(0, "Center workspace"))
                }));

            await root.QuiescenceTask;
            initialMarkup = root.ToHtmlString();

            service.DeactivatePanel(workbench);
            await root.QuiescenceTask;
            afterCloseMarkup = root.ToHtmlString();

            service.ActivatePanel(explorer);
            await root.QuiescenceTask;
            afterReopenMarkup = root.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(initialMarkup, Does.Contain("class=\"split-panel start-panel \" style=\"min-width:0px\""));
            Assert.That(initialMarkup, Does.Not.Contain("min-width:220px"));
            Assert.That(initialMarkup, Does.Contain("class=\"split-panel bottom-panel resizable\" style=\"min-height:130px;max-height:360px\""));

            Assert.That(afterCloseMarkup, Does.Contain("class=\"split-panel bottom-panel \" style=\"min-height:0px\""));
            Assert.That(afterCloseMarkup, Does.Not.Contain("min-height:130px"));

            Assert.That(afterReopenMarkup, Does.Contain("class=\"split-panel start-panel resizable\" style=\"min-width:220px;max-width:420px\""));
        });
    }

    private static DockPanel CreatePanel(IDockService service, string dockName, string title)
    {
        var panel = new DockPanel();
        SetPublicProperty(panel, nameof(DockPanel.DockName), dockName);
        SetPublicProperty(panel, nameof(DockPanel.Title), title);
        SetPublicProperty(panel, nameof(DockPanel.ChildContent),
            (RenderFragment)(builder => builder.AddContent(0, $"{title} content")));

        SetPrivateProperty(panel, "DockService", service);
        return panel;
    }

    private static ServiceProvider CreateServices(IDockService dockService)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        services.AddSingleton(dockService);
        services.AddSingleton<IDockService>(dockService);
        return services.BuildServiceProvider();
    }

    private static int GetEventSubscriberCount(object service, string eventName)
    {
        var eventField = service.GetType().GetField(
            eventName,
            BindingFlags.Instance | BindingFlags.NonPublic);

        var handlers = eventField?.GetValue(service) as Delegate;
        return handlers?.GetInvocationList().Length ?? 0;
    }

    private static void SetPublicProperty(object instance, string name, object? value)
    {
        var property = instance.GetType().GetProperty(name, BindingFlags.Instance | BindingFlags.Public);
        Assert.That(property, Is.Not.Null, $"Expected public component parameter '{name}'.");
        property!.SetValue(instance, value);
    }

    private static void SetPrivateProperty(object instance, string name, object value)
    {
        var property = instance.GetType().GetProperty(
            name,
            BindingFlags.Instance | BindingFlags.NonPublic);

        Assert.That(property, Is.Not.Null, $"Expected private injectable property '{name}'.");
        property!.SetValue(instance, value);
    }

    private static void SetPrivateField(object instance, string name, object value)
    {
        var field = instance.GetType().GetField(
            name,
            BindingFlags.Instance | BindingFlags.NonPublic);

        Assert.That(field, Is.Not.Null, $"Expected private field '{name}'.");
        field!.SetValue(instance, value);
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(
            string identifier,
            CancellationToken cancellationToken,
            object?[]? args)
            => ValueTask.FromResult(default(TValue)!);
    }
}
