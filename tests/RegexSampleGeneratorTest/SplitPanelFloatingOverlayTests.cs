using System.Reflection;
using Bluent.Core;
using Bluent.UI.Components;
using Bluent.UI.Components.SplitPanelComponent.Internal;
using Bluent.UI.Extensions;
using Bluent.UI.Interops.Abstractions;
using Bluent.UI.Services;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class SplitPanelFloatingOverlayTests
{
    [Test]
    public async Task FloatingStartPanelRendersWorkspaceOverlayClassAndZOffsetWithoutAlteringPinnedRegions()
    {
        var service = new DockService();
        var explorer = CreatePanel(service, "nav", "Explorer");
        var inspector = CreatePanel(service, "inspector", "Inspector");
        service.RegisterPanel(explorer, "nav");
        service.RegisterPanel(inspector, "inspector");
        service.SetDockMode("nav", DockMode.Floating);
        service.SetDockMode("inspector", DockMode.Pinned);

        await using var provider = CreateServices(service);
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<SplitPanelContainer>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(SplitPanelContainer.Header)] = Content("Workspace Header"),
                    [nameof(SplitPanelContainer.Footer)] = Content("Workspace Footer"),
                    [nameof(SplitPanelContainer.StartSide)] = Content("Start Rail"),
                    [nameof(SplitPanelContainer.EndSide)] = Content("End Rail"),
                    [nameof(SplitPanelContainer.StartMinSize)] = 200,
                    [nameof(SplitPanelContainer.StartMaxSize)] = 420,
                    [nameof(SplitPanelContainer.EndMinSize)] = 180,
                    [nameof(SplitPanelContainer.EndMaxSize)] = 360,
                    [nameof(SplitPanelContainer.Start)] = DockContainerFragment("nav"),
                    [nameof(SplitPanelContainer.End)] = DockContainerFragment("inspector"),
                    [nameof(SplitPanelContainer.Center)] = Content("Center Workspace")
                }));

            await root.QuiescenceTask;
            markup = root.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"split-panel start-panel floating resizable\""));
            Assert.That(markup, Does.Contain("--bui-floating-z-offset:0"));
            Assert.That(markup, Does.Contain("min-width:200px;max-width:420px"));
            Assert.That(markup, Does.Contain("class=\"split-panel end-panel resizable\""));
            Assert.That(markup, Does.Not.Contain("end-panel floating"));
            Assert.That(markup, Does.Contain("Workspace Header"));
            Assert.That(markup, Does.Contain("Workspace Footer"));
            Assert.That(markup, Does.Contain("Start Rail"));
            Assert.That(markup, Does.Contain("End Rail"));
            Assert.That(markup, Does.Contain("Center Workspace"));
        });
    }

    [Test]
    public async Task FloatingOverlaySupportsAllFourLogicalPositionsStartEndTopBottom()
    {
        var service = new DockService();
        foreach (var (dockName, title) in new[]
                 {
                     ("start-dock", "Start Panel"),
                     ("end-dock", "End Panel"),
                     ("top-dock", "Top Panel"),
                     ("bottom-dock", "Bottom Panel")
                 })
        {
            var panel = CreatePanel(service, dockName, title);
            service.RegisterPanel(panel, dockName);
            service.SetDockMode(dockName, DockMode.Floating);
        }

        await using var provider = CreateServices(service);
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<SplitPanelContainer>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(SplitPanelContainer.StartMinSize)] = 180,
                    [nameof(SplitPanelContainer.StartMaxSize)] = 360,
                    [nameof(SplitPanelContainer.EndMinSize)] = 190,
                    [nameof(SplitPanelContainer.EndMaxSize)] = 380,
                    [nameof(SplitPanelContainer.TopMinSize)] = 90,
                    [nameof(SplitPanelContainer.TopMaxSize)] = 240,
                    [nameof(SplitPanelContainer.BottomMinSize)] = 110,
                    [nameof(SplitPanelContainer.BottomMaxSize)] = 280,
                    [nameof(SplitPanelContainer.Start)] = DockContainerFragment("start-dock"),
                    [nameof(SplitPanelContainer.End)] = DockContainerFragment("end-dock"),
                    [nameof(SplitPanelContainer.Top)] = DockContainerFragment("top-dock"),
                    [nameof(SplitPanelContainer.Bottom)] = DockContainerFragment("bottom-dock"),
                    [nameof(SplitPanelContainer.Center)] = Content("Center Workspace")
                }));

            await root.QuiescenceTask;
            markup = root.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"split-panel start-panel floating resizable\""));
            Assert.That(markup, Does.Contain("class=\"split-panel end-panel floating resizable\""));
            Assert.That(markup, Does.Contain("class=\"split-panel top-panel floating resizable\""));
            Assert.That(markup, Does.Contain("class=\"split-panel bottom-panel floating resizable\""));
            Assert.That(markup, Does.Contain("min-width:180px;max-width:360px"));
            Assert.That(markup, Does.Contain("min-width:190px;max-width:380px"));
            Assert.That(markup, Does.Contain("min-height:90px;max-height:240px"));
            Assert.That(markup, Does.Contain("min-height:110px;max-height:280px"));
            Assert.That(markup, Does.Contain("start-resizer"));
            Assert.That(markup, Does.Contain("end-resizer"));
            Assert.That(markup, Does.Contain("top-resizer"));
            Assert.That(markup, Does.Contain("bottom-resizer"));
        });
    }

    [Test]
    public async Task FloatingAndPinnedSizesAreIndependentAndRestoredAcrossModeTransitions()
    {
        var service = new DockService();
        var explorer = CreatePanel(service, "nav", "Explorer");
        service.RegisterPanel(explorer, "nav");
        service.SetDockMode("nav", DockMode.Pinned);

        await using var provider = CreateServices(service);
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        SplitPanelContainer? split = null;
        string pinnedResizedMarkup = string.Empty;
        string floatingInitialMarkup = string.Empty;
        string floatingResizedMarkup = string.Empty;
        string restoredPinnedMarkup = string.Empty;
        string restoredFloatingMarkup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<SplitHost>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(SplitHost.OnReady)] = (Action<SplitHost>)(h => split = h.SplitPanel),
                    [nameof(SplitHost.StartMinSize)] = 180,
                    [nameof(SplitHost.StartMaxSize)] = 460,
                    [nameof(SplitHost.Start)] = DockContainerFragment("nav")
                }));

            await root.QuiescenceTask;
            Assert.That(split, Is.Not.Null);

            split!.SetSize(SplitArea.Start, 260);
            await root.QuiescenceTask;
            pinnedResizedMarkup = root.ToHtmlString();

            service.SetDockMode("nav", DockMode.Floating);
            await root.QuiescenceTask;
            floatingInitialMarkup = root.ToHtmlString();

            split.SetSize(SplitArea.Start, 350);
            await root.QuiescenceTask;
            floatingResizedMarkup = root.ToHtmlString();

            service.SetDockMode("nav", DockMode.Pinned);
            await root.QuiescenceTask;
            restoredPinnedMarkup = root.ToHtmlString();

            service.SetDockMode("nav", DockMode.Floating);
            await root.QuiescenceTask;
            restoredFloatingMarkup = root.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(pinnedResizedMarkup, Does.Contain("width:260px"));
            Assert.That(floatingInitialMarkup, Does.Contain("start-panel floating resizable"));
            Assert.That(floatingInitialMarkup, Does.Not.Contain("width:260px"));
            Assert.That(floatingResizedMarkup, Does.Contain("width:350px"));
            Assert.That(restoredPinnedMarkup, Does.Contain("width:260px"));
            Assert.That(restoredPinnedMarkup, Does.Not.Contain("start-panel floating"));
            Assert.That(restoredFloatingMarkup, Does.Contain("width:350px"));
            Assert.That(restoredFloatingMarkup, Does.Contain("start-panel floating resizable"));
        });
    }

    [Test]
    public async Task FloatingResizeRespectsMinAndMaxConstraintsOnInlineAndBlockAxes()
    {
        var service = new DockService();
        service.RegisterPanel(CreatePanel(service, "nav", "Explorer"), "nav");
        service.RegisterPanel(CreatePanel(service, "console", "Console"), "console");
        service.SetDockMode("nav", DockMode.Floating);
        service.SetDockMode("console", DockMode.Floating);

        await using var provider = CreateServices(service);
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        SplitPanelContainer? split = null;
        string belowMinMarkup = string.Empty;
        string aboveMaxMarkup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<SplitHost>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(SplitHost.OnReady)] = (Action<SplitHost>)(h => split = h.SplitPanel),
                    [nameof(SplitHost.StartMinSize)] = 200,
                    [nameof(SplitHost.StartMaxSize)] = 380,
                    [nameof(SplitHost.BottomMinSize)] = 120,
                    [nameof(SplitHost.BottomMaxSize)] = 260,
                    [nameof(SplitHost.Start)] = DockContainerFragment("nav"),
                    [nameof(SplitHost.Bottom)] = DockContainerFragment("console")
                }));

            await root.QuiescenceTask;
            Assert.That(split, Is.Not.Null);

            split!.SetSize(SplitArea.Start, 80);
            split.SetSize(SplitArea.Bottom, 40);
            await root.QuiescenceTask;
            belowMinMarkup = root.ToHtmlString();

            split.SetSize(SplitArea.Start, 900);
            split.SetSize(SplitArea.Bottom, 700);
            await root.QuiescenceTask;
            aboveMaxMarkup = root.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(belowMinMarkup, Does.Contain("width:200px"));
            Assert.That(belowMinMarkup, Does.Contain("height:120px"));
            Assert.That(aboveMaxMarkup, Does.Contain("width:380px"));
            Assert.That(aboveMaxMarkup, Does.Contain("height:260px"));
        });
    }

    [Test]
    public async Task FloatingKeyboardResizeRespectsRtlDirectionAndKeepsPinnedSizeUnchanged()
    {
        var service = new DockService();
        service.RegisterPanel(CreatePanel(service, "nav", "Explorer"), "nav");
        service.RegisterPanel(CreatePanel(service, "inspector", "Inspector"), "inspector");
        service.SetDockMode("nav", DockMode.Pinned);
        service.SetDockMode("inspector", DockMode.Pinned);

        var domHelper = new FakeDomHelper(width: 240, height: 180, direction: "rtl");
        await using var provider = CreateServices(service, domHelper);
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        SplitPanelContainer? split = null;
        string rtlFloatingMarkup = string.Empty;
        string restoredPinnedMarkup = string.Empty;
        int startOrderAfterKeyboardResize = -1;
        int endOrderAfterKeyboardResize = -1;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<SplitHost>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(SplitHost.OnReady)] = (Action<SplitHost>)(h => split = h.SplitPanel),
                    [nameof(SplitHost.StartMinSize)] = 180,
                    [nameof(SplitHost.StartMaxSize)] = 420,
                    [nameof(SplitHost.EndMinSize)] = 180,
                    [nameof(SplitHost.EndMaxSize)] = 420,
                    [nameof(SplitHost.Start)] = DockContainerFragment("nav"),
                    [nameof(SplitHost.End)] = DockContainerFragment("inspector")
                }));

            await root.QuiescenceTask;
            Assert.That(split, Is.Not.Null);

            split!.SetSize(SplitArea.Start, 220);
            split.SetSize(SplitArea.End, 230);
            await root.QuiescenceTask;

            service.SetDockMode("nav", DockMode.Floating);
            service.SetDockMode("inspector", DockMode.Floating);
            await root.QuiescenceTask;

            // DefaultSize (150) is clamped to StartMinSize/EndMinSize (180) on first floating activation.
            // In RTL, Start is on the right edge so ArrowLeft grows Start (+10 with Shift -> 190).
            await InvokeKeyboardResizeAsync(split, SplitArea.Start, new KeyboardEventArgs { Key = "ArrowLeft", ShiftKey = true });
            startOrderAfterKeyboardResize = GetFloatingStackOrder(split, SplitArea.Start);

            // In RTL, End is on the left edge so ArrowRight grows End (+10 with Shift -> 190).
            await InvokeKeyboardResizeAsync(split, SplitArea.End, new KeyboardEventArgs { Key = "ArrowRight", ShiftKey = true });
            endOrderAfterKeyboardResize = GetFloatingStackOrder(split, SplitArea.End);

            await root.QuiescenceTask;
            rtlFloatingMarkup = root.ToHtmlString();

            service.SetDockMode("nav", DockMode.Pinned);
            service.SetDockMode("inspector", DockMode.Pinned);
            await root.QuiescenceTask;
            restoredPinnedMarkup = root.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(rtlFloatingMarkup, Does.Contain("start-panel floating resizable\" style=\"width:190px;min-width:180px;max-width:420px;--bui-floating-z-offset:0\""));
            Assert.That(rtlFloatingMarkup, Does.Contain("end-panel floating resizable\" style=\"width:190px;min-width:180px;max-width:420px;--bui-floating-z-offset:1\""));
            Assert.That(startOrderAfterKeyboardResize, Is.EqualTo(1));
            Assert.That(endOrderAfterKeyboardResize, Is.EqualTo(1));
            Assert.That(restoredPinnedMarkup, Does.Contain("width:220px"));
            Assert.That(restoredPinnedMarkup, Does.Contain("width:230px"));
        });
    }

    [Test]
    public async Task MultipleFloatingPanelsMaintainDeterministicStackingOrderAndBringToFront()
    {
        var service = new DockService();
        service.RegisterPanel(CreatePanel(service, "nav", "Explorer"), "nav");
        service.RegisterPanel(CreatePanel(service, "inspector", "Inspector"), "inspector");
        service.RegisterPanel(CreatePanel(service, "console", "Console"), "console");

        await using var provider = CreateServices(service);
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        SplitPanelContainer? split = null;
        int initialStartOrder = -1;
        int initialEndOrder = -1;
        int initialBottomOrder = -1;
        int promotedStartOrder = -1;
        int afterEndOrder = -1;
        int afterBottomOrder = -1;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<SplitHost>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(SplitHost.OnReady)] = (Action<SplitHost>)(h => split = h.SplitPanel),
                    [nameof(SplitHost.Start)] = DockContainerFragment("nav"),
                    [nameof(SplitHost.End)] = DockContainerFragment("inspector"),
                    [nameof(SplitHost.Bottom)] = DockContainerFragment("console")
                }));

            await root.QuiescenceTask;
            Assert.That(split, Is.Not.Null);

            service.SetDockMode("nav", DockMode.Floating);
            service.SetDockMode("inspector", DockMode.Floating);
            service.SetDockMode("console", DockMode.Floating);
            await root.QuiescenceTask;

            initialStartOrder = GetFloatingStackOrder(split!, SplitArea.Start);
            initialEndOrder = GetFloatingStackOrder(split!, SplitArea.End);
            initialBottomOrder = GetFloatingStackOrder(split!, SplitArea.Bottom);

            BringFloatingToFront(split!, SplitArea.Start);
            await root.QuiescenceTask;

            promotedStartOrder = GetFloatingStackOrder(split!, SplitArea.Start);
            afterEndOrder = GetFloatingStackOrder(split!, SplitArea.End);
            afterBottomOrder = GetFloatingStackOrder(split!, SplitArea.Bottom);
        });

        Assert.Multiple(() =>
        {
            Assert.That(initialStartOrder, Is.EqualTo(0));
            Assert.That(initialEndOrder, Is.EqualTo(1));
            Assert.That(initialBottomOrder, Is.EqualTo(2));

            Assert.That(afterEndOrder, Is.EqualTo(0));
            Assert.That(afterBottomOrder, Is.EqualTo(1));
            Assert.That(promotedStartOrder, Is.EqualTo(2));
        });
    }

    [Test]
    public async Task ClosingAndReopeningFloatingPanelRemovesStaleOverlayAndRestoresFloatingSize()
    {
        var service = new DockService();
        var explorer = CreatePanel(service, "nav", "Explorer");
        service.RegisterPanel(explorer, "nav");
        service.SetDockMode("nav", DockMode.Floating);

        await using var provider = CreateServices(service);
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        SplitPanelContainer? split = null;
        string openMarkup = string.Empty;
        string closedMarkup = string.Empty;
        string reopenedMarkup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<SplitHost>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(SplitHost.OnReady)] = (Action<SplitHost>)(h => split = h.SplitPanel),
                    [nameof(SplitHost.StartMinSize)] = 180,
                    [nameof(SplitHost.StartMaxSize)] = 420,
                    [nameof(SplitHost.Start)] = DockContainerFragment("nav")
                }));

            await root.QuiescenceTask;
            Assert.That(split, Is.Not.Null);

            split!.SetSize(SplitArea.Start, 310);
            await root.QuiescenceTask;
            openMarkup = root.ToHtmlString();

            service.DeactivatePanel(explorer);
            await root.QuiescenceTask;
            closedMarkup = root.ToHtmlString();

            service.ActivatePanel(explorer);
            await root.QuiescenceTask;
            reopenedMarkup = root.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(openMarkup, Does.Contain("start-panel floating resizable"));
            Assert.That(openMarkup, Does.Contain("width:310px"));

            Assert.That(closedMarkup, Does.Not.Contain("start-panel floating"));
            Assert.That(closedMarkup, Does.Not.Contain("--bui-floating-z-offset"));
            Assert.That(closedMarkup, Does.Contain("class=\"split-panel start-panel \" style=\"min-width:0px\""));

            Assert.That(reopenedMarkup, Does.Contain("start-panel floating resizable"));
            Assert.That(reopenedMarkup, Does.Contain("width:310px"));
        });
    }

    [Test]
    public async Task ChangingDockNameResetsSplitPanelStateWithoutLeakingFloatingOrSize()
    {
        var service = new DockService();
        service.RegisterPanel(CreatePanel(service, "alpha", "Alpha"), "alpha");
        service.RegisterPanel(CreatePanel(service, "beta", "Beta"), "beta");
        service.SetDockMode("alpha", DockMode.Floating);
        service.SetDockMode("beta", DockMode.Pinned);

        await using var provider = CreateServices(service);
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        DynamicDockNameHost? host = null;
        string alphaMarkup = string.Empty;
        string betaMarkup = string.Empty;
        string emptyMarkup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<DynamicDockNameHost>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(DynamicDockNameHost.InitialDockName)] = "alpha",
                    [nameof(DynamicDockNameHost.OnReady)] = (Action<DynamicDockNameHost>)(h => host = h)
                }));

            await root.QuiescenceTask;
            Assert.That(host?.SplitPanel, Is.Not.Null);

            host!.SplitPanel!.SetSize(SplitArea.Start, 330);
            await root.QuiescenceTask;
            alphaMarkup = root.ToHtmlString();

            host.SwitchDockName("beta");
            await root.QuiescenceTask;
            betaMarkup = root.ToHtmlString();

            host.SwitchDockName("gamma");
            await root.QuiescenceTask;
            emptyMarkup = root.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(alphaMarkup, Does.Contain("start-panel floating resizable"));
            Assert.That(alphaMarkup, Does.Contain("width:330px"));

            Assert.That(betaMarkup, Does.Contain("class=\"split-panel start-panel resizable\""));
            Assert.That(betaMarkup, Does.Not.Contain("start-panel floating"));
            Assert.That(betaMarkup, Does.Not.Contain("width:330px"));
            Assert.That(betaMarkup, Does.Contain("Beta content"));

            Assert.That(emptyMarkup, Does.Not.Contain("start-panel floating"));
            Assert.That(emptyMarkup, Does.Contain("class=\"split-panel start-panel \" style=\"min-width:0px\""));
        });
    }

    [Test]
    public async Task NestedDockContainerInsideActivePanelDoesNotHijackOuterSplitPanel()
    {
        var service = new DockService();
        var inner = CreatePanel(service, "inner-tools", "Inner Tools");
        service.RegisterPanel(inner, "inner-tools");
        service.SetDockMode("inner-tools", DockMode.Floating);

        var outer = CreatePanel(service, "outer-nav", "Outer Nav");
        SetPublicProperty(outer, nameof(DockPanel.ChildContent), (RenderFragment)(builder =>
        {
            builder.OpenElement(0, "div");
            builder.AddAttribute(1, "class", "outer-body");
            builder.OpenComponent<DockContainer>(2);
            builder.AddAttribute(3, nameof(DockContainer.DockName), "inner-tools");
            builder.CloseComponent();
            builder.CloseElement();
        }));
        service.RegisterPanel(outer, "outer-nav");
        service.SetDockMode("outer-nav", DockMode.Pinned);

        await using var provider = CreateServices(service);
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        string initialMarkup = string.Empty;
        string afterInnerCloseMarkup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<SplitPanelContainer>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(SplitPanelContainer.StartMinSize)] = 200,
                    [nameof(SplitPanelContainer.StartMaxSize)] = 400,
                    [nameof(SplitPanelContainer.Start)] = DockContainerFragment("outer-nav"),
                    [nameof(SplitPanelContainer.Center)] = Content("Center")
                }));

            await root.QuiescenceTask;
            initialMarkup = root.ToHtmlString();

            service.DeactivatePanel(inner);
            await root.QuiescenceTask;
            afterInnerCloseMarkup = root.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(initialMarkup, Does.Contain("class=\"split-panel start-panel resizable\""));
            Assert.That(initialMarkup, Does.Not.Contain("start-panel floating"));
            Assert.That(initialMarkup, Does.Contain("Inner Tools content"));

            Assert.That(afterInnerCloseMarkup, Does.Contain("class=\"split-panel start-panel resizable\""));
            Assert.That(afterInnerCloseMarkup, Does.Contain("min-width:200px;max-width:400px"));
        });
    }

    [Test]
    public async Task DisposingDockContainerClearsSplitPanelFloatingStateAndUnsubscribesFromDockService()
    {
        var service = new DockService();
        service.RegisterPanel(CreatePanel(service, "nav", "Explorer"), "nav");
        service.SetDockMode("nav", DockMode.Floating);

        await using var provider = CreateServices(service);
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        ToggleableDockContainerHost? host = null;
        string mountedMarkup = string.Empty;
        string unmountedMarkup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<ToggleableDockContainerHost>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(ToggleableDockContainerHost.OnReady)] = (Action<ToggleableDockContainerHost>)(h => host = h)
                }));

            await root.QuiescenceTask;
            Assert.That(host, Is.Not.Null);
            mountedMarkup = root.ToHtmlString();

            host!.UnmountDockContainer();
            await root.QuiescenceTask;
            unmountedMarkup = root.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(mountedMarkup, Does.Contain("start-panel floating resizable"));
            Assert.That(unmountedMarkup, Does.Not.Contain("start-panel floating"));
            Assert.That(unmountedMarkup, Does.Contain("class=\"split-panel start-panel resizable\""));
            Assert.That(GetEventSubscriberCount(service, "PanelActivated"), Is.Zero);
            Assert.That(GetEventSubscriberCount(service, "PanelDeactivated"), Is.Zero);
            Assert.That(GetEventSubscriberCount(service, "PanelDockModeChanged"), Is.Zero);
        });
    }

    [Test]
    public async Task FloatingOpenContainerSetsNegativeTabIndexAndPinnedDoesNot()
    {
        var service = new DockService();
        service.RegisterPanel(CreatePanel(service, "nav", "Explorer"), "nav");
        service.RegisterPanel(CreatePanel(service, "inspector", "Inspector"), "inspector");
        service.SetDockMode("nav", DockMode.Floating);
        service.SetDockMode("inspector", DockMode.Pinned);

        await using var provider = CreateServices(service);
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<SplitPanelContainer>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(SplitPanelContainer.Start)] = DockContainerFragment("nav"),
                    [nameof(SplitPanelContainer.End)] = DockContainerFragment("inspector"),
                    [nameof(SplitPanelContainer.Center)] = Content("Center")
                }));

            await root.QuiescenceTask;
            markup = root.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-dock-container open floating start-aligned"));
            Assert.That(markup, Does.Match("bui-dock-container open floating start-aligned[^>]*tabindex=\"-1\""));
            Assert.That(markup, Does.Not.Match("bui-dock-container open \"[^>]*tabindex=\"-1\""));
        });
    }

    [Test]
    public async Task DockBarExposesDataDockNameAttributeForFloatingDismissTargeting()
    {
        var service = new DockService();
        service.RegisterPanel(CreatePanel(service, "explorer", "Explorer"), "explorer");

        await using var provider = CreateServices(service);
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<DockBar>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(DockBar.DockName)] = "explorer"
                }));

            await root.QuiescenceTask;
            markup = root.ToHtmlString();
        });

        Assert.That(markup, Does.Contain("data-dock-name=\"explorer\""));
    }

    [Test]
    public async Task RequestDismissFromJsDeactivatesFloatingPanelOnlyWhenDismissEnabled()
    {
        var service = new DockService();
        var explorer = CreatePanel(service, "nav", "Explorer");
        service.RegisterPanel(explorer, "nav");
        service.SetDockMode("nav", DockMode.Floating);

        await using var provider = CreateServices(service);
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        DockContainer? optOutContainer = null;
        DockContainer? defaultContainer = null;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var optOutRoot = await renderer.RenderComponentAsync<DockContainerCaptureHost>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(DockContainerCaptureHost.DockName)] = "nav",
                    [nameof(DockContainerCaptureHost.DismissOnOutsideInteraction)] = false,
                    [nameof(DockContainerCaptureHost.OnReady)] = (Action<DockContainer>)(c => optOutContainer = c)
                }));
            await optOutRoot.QuiescenceTask;
            await optOutContainer!.RequestDismissFromJs();
            Assert.That(service.GetActivePanel("nav"), Is.SameAs(explorer));

            var defaultRoot = await renderer.RenderComponentAsync<DockContainerCaptureHost>(
                ParameterView.FromDictionary(new Dictionary<string, object?>
                {
                    [nameof(DockContainerCaptureHost.DockName)] = "nav",
                    [nameof(DockContainerCaptureHost.DismissOnOutsideInteraction)] = true,
                    [nameof(DockContainerCaptureHost.OnReady)] = (Action<DockContainer>)(c => defaultContainer = c)
                }));
            await defaultRoot.QuiescenceTask;
            await defaultContainer!.RequestDismissFromJs();
            Assert.That(service.GetActivePanel("nav"), Is.Null);
        });
    }

    private sealed class DockContainerCaptureHost : ComponentBase
    {
        [Parameter] public string DockName { get; set; } = string.Empty;
        [Parameter] public bool DismissOnOutsideInteraction { get; set; } = true;
        [Parameter] public Action<DockContainer>? OnReady { get; set; }

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<DockContainer>(0);
            builder.AddAttribute(1, nameof(DockContainer.DockName), DockName);
            builder.AddAttribute(2, nameof(DockContainer.DismissOnOutsideInteraction), DismissOnOutsideInteraction);
            builder.AddComponentReferenceCapture(3, r => OnReady?.Invoke((DockContainer)r));
            builder.CloseComponent();
        }
    }

    private sealed class SplitHost : ComponentBase
    {
        [Parameter] public Action<SplitHost>? OnReady { get; set; }
        [Parameter] public int? StartMinSize { get; set; }
        [Parameter] public int? StartMaxSize { get; set; }
        [Parameter] public int? EndMinSize { get; set; }
        [Parameter] public int? EndMaxSize { get; set; }
        [Parameter] public int? TopMinSize { get; set; }
        [Parameter] public int? TopMaxSize { get; set; }
        [Parameter] public int? BottomMinSize { get; set; }
        [Parameter] public int? BottomMaxSize { get; set; }
        [Parameter] public RenderFragment? Start { get; set; }
        [Parameter] public RenderFragment? End { get; set; }
        [Parameter] public RenderFragment? Top { get; set; }
        [Parameter] public RenderFragment? Bottom { get; set; }

        public SplitPanelContainer? SplitPanel { get; private set; }

        protected override void OnAfterRender(bool firstRender)
        {
            if (firstRender)
                OnReady?.Invoke(this);
        }

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<SplitPanelContainer>(0);
            builder.AddAttribute(1, nameof(SplitPanelContainer.StartMinSize), StartMinSize);
            builder.AddAttribute(2, nameof(SplitPanelContainer.StartMaxSize), StartMaxSize);
            builder.AddAttribute(3, nameof(SplitPanelContainer.EndMinSize), EndMinSize);
            builder.AddAttribute(4, nameof(SplitPanelContainer.EndMaxSize), EndMaxSize);
            builder.AddAttribute(5, nameof(SplitPanelContainer.TopMinSize), TopMinSize);
            builder.AddAttribute(6, nameof(SplitPanelContainer.TopMaxSize), TopMaxSize);
            builder.AddAttribute(7, nameof(SplitPanelContainer.BottomMinSize), BottomMinSize);
            builder.AddAttribute(8, nameof(SplitPanelContainer.BottomMaxSize), BottomMaxSize);
            builder.AddAttribute(9, nameof(SplitPanelContainer.Start), Start);
            builder.AddAttribute(10, nameof(SplitPanelContainer.End), End);
            builder.AddAttribute(11, nameof(SplitPanelContainer.Top), Top);
            builder.AddAttribute(12, nameof(SplitPanelContainer.Bottom), Bottom);
            builder.AddAttribute(13, nameof(SplitPanelContainer.Center), Content("Center"));
            builder.AddComponentReferenceCapture(14, reference =>
            {
                SplitPanel = (SplitPanelContainer)reference;
                OnReady?.Invoke(this);
            });
            builder.CloseComponent();
        }
    }

    private sealed class DynamicDockNameHost : ComponentBase
    {
        private string _dockName = string.Empty;

        [Parameter] public string InitialDockName { get; set; } = string.Empty;
        [Parameter] public Action<DynamicDockNameHost>? OnReady { get; set; }
        public SplitPanelContainer? SplitPanel { get; private set; }

        protected override void OnInitialized()
        {
            _dockName = InitialDockName;
        }

        public void SwitchDockName(string nextDockName)
        {
            _dockName = nextDockName;
            StateHasChanged();
        }

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<SplitPanelContainer>(0);
            builder.AddAttribute(1, nameof(SplitPanelContainer.StartMinSize), 180);
            builder.AddAttribute(2, nameof(SplitPanelContainer.StartMaxSize), 420);
            builder.AddAttribute(3, nameof(SplitPanelContainer.Start), (RenderFragment)(b =>
            {
                b.OpenComponent<DockContainer>(0);
                b.AddAttribute(1, nameof(DockContainer.DockName), _dockName);
                b.CloseComponent();
            }));
            builder.AddAttribute(4, nameof(SplitPanelContainer.Center), Content("Center"));
            builder.AddComponentReferenceCapture(5, reference =>
            {
                SplitPanel = (SplitPanelContainer)reference;
                OnReady?.Invoke(this);
            });
            builder.CloseComponent();
        }
    }

    private sealed class ToggleableDockContainerHost : ComponentBase
    {
        private bool _showDockContainer = true;

        [Parameter] public Action<ToggleableDockContainerHost>? OnReady { get; set; }

        protected override void OnInitialized()
        {
            OnReady?.Invoke(this);
        }

        public void UnmountDockContainer()
        {
            _showDockContainer = false;
            StateHasChanged();
        }

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<SplitPanelContainer>(0);
            builder.AddAttribute(1, nameof(SplitPanelContainer.StartMinSize), 180);
            builder.AddAttribute(2, nameof(SplitPanelContainer.StartMaxSize), 420);
            builder.AddAttribute(3, nameof(SplitPanelContainer.Start), (RenderFragment)(b =>
            {
                if (_showDockContainer)
                {
                    b.OpenComponent<DockContainer>(0);
                    b.AddAttribute(1, nameof(DockContainer.DockName), "nav");
                    b.CloseComponent();
                }
                else
                {
                    b.AddContent(2, "Fallback Start");
                }
            }));
            builder.AddAttribute(4, nameof(SplitPanelContainer.Center), Content("Center"));
            builder.CloseComponent();
        }
    }

    private static RenderFragment Content(string text) => builder => builder.AddContent(0, text);

    private static RenderFragment DockContainerFragment(string dockName) => builder =>
    {
        builder.OpenComponent<DockContainer>(0);
        builder.AddAttribute(1, nameof(DockContainer.DockName), dockName);
        builder.CloseComponent();
    };

    private static DockPanel CreatePanel(IDockService service, string dockName, string title)
    {
        var panel = new DockPanel();
        SetPublicProperty(panel, nameof(DockPanel.DockName), dockName);
        SetPublicProperty(panel, nameof(DockPanel.Title), title);
        SetPublicProperty(panel, nameof(DockPanel.ChildContent), Content($"{title} content"));
        SetPrivateProperty(panel, "DockService", service);
        return panel;
    }

    private static ServiceProvider CreateServices(IDockService dockService, IDomHelper? domHelper = null)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        services.AddSingleton(dockService);
        services.AddSingleton<IDockService>(dockService);
        if (domHelper is not null)
            services.AddSingleton(domHelper);
        return services.BuildServiceProvider();
    }

    private static Task<bool> InvokeKeyboardResizeAsync(SplitPanelContainer split, SplitArea area, KeyboardEventArgs args)
    {
        var method = typeof(SplitPanelContainer).GetMethod("HandleKeyboardResizeAsync", BindingFlags.Instance | BindingFlags.NonPublic);
        Assert.That(method, Is.Not.Null);
        return (Task<bool>)method!.Invoke(split, [area, args])!;
    }

    private static int GetFloatingStackOrder(SplitPanelContainer split, SplitArea area)
    {
        var method = typeof(SplitPanelContainer).GetMethod("GetFloatingStackOrder", BindingFlags.Instance | BindingFlags.NonPublic);
        Assert.That(method, Is.Not.Null);
        return (int)method!.Invoke(split, [area])!;
    }

    private static void BringFloatingToFront(SplitPanelContainer split, SplitArea area)
    {
        var method = typeof(SplitPanelContainer).GetMethod("BringFloatingToFront", BindingFlags.Instance | BindingFlags.NonPublic);
        Assert.That(method, Is.Not.Null);
        method!.Invoke(split, [area]);
    }

    private static int GetEventSubscriberCount(object service, string eventName)
    {
        var eventField = service.GetType().GetField(eventName, BindingFlags.Instance | BindingFlags.NonPublic);
        var handlers = eventField?.GetValue(service) as Delegate;
        return handlers?.GetInvocationList().Length ?? 0;
    }

    private static void SetPublicProperty(object instance, string name, object? value)
    {
        var property = instance.GetType().GetProperty(name, BindingFlags.Instance | BindingFlags.Public);
        Assert.That(property, Is.Not.Null);
        property!.SetValue(instance, value);
    }

    private static void SetPrivateProperty(object instance, string name, object value)
    {
        var property = instance.GetType().GetProperty(name, BindingFlags.Instance | BindingFlags.NonPublic);
        Assert.That(property, Is.Not.Null);
        property!.SetValue(instance, value);
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);
    }

    private sealed class FakeDomHelper(double width, double height, string direction) : IDomHelper
    {
        public ValueTask<bool> CanInstallPwaAsync() => ValueTask.FromResult(false);
        public Task DownloadAsync(string fileName, Stream stream) => Task.CompletedTask;
        public Task EvalVoidAsync(string script) => Task.CompletedTask;
        public Task ExitFullscreen() => Task.CompletedTask;
        public ValueTask<string> GetBrowserInfoAsync() => ValueTask.FromResult("Test");
        public ValueTask<string> GetOsInfoAsync() => ValueTask.FromResult("Test");
        public ValueTask<bool> InstallPwaAsync() => ValueTask.FromResult(false);
        public Task InvokeClickEvent(string selector) => Task.CompletedTask;
        public Task InvokeClickEvent(ElementReference element) => Task.CompletedTask;
        public ValueTask<bool> IsMobileAsync() => ValueTask.FromResult(false);
        public ValueTask<bool> IsPwaInstalledAsync() => ValueTask.FromResult(false);
        public ValueTask<bool> MatchMediaAsync(string mediaQuery) => ValueTask.FromResult(false);
        public ValueTask<DomRect?> GetBoundingClientRectAsync(string selector) =>
            ValueTask.FromResult<DomRect?>(new DomRect { Width = width, Height = height, Direction = direction });
        public Task RegisterSplitPanelSeparatorKeyboardHandlerAsync(ElementReference element) => Task.CompletedTask;
        public Task UnregisterSplitPanelSeparatorKeyboardHandlerAsync(ElementReference element) => Task.CompletedTask;
        public Task RequestFullscreen(string selector) => Task.CompletedTask;
        public Task RegisterPointerMoveHandler<THandler>(THandler component)
            where THandler : IPointerMoveEventHandler, IBluentComponent => Task.CompletedTask;
        public Task UnregisterPointerMoveHandler<THandler>(THandler component)
            where THandler : IPointerMoveEventHandler, IBluentComponent => Task.CompletedTask;
        public Task RegisterPointerUpHandler<THandler>(THandler component)
            where THandler : IPointerUpEventHandler, IBluentComponent => Task.CompletedTask;
        public Task UnregisterPointerUpHandler<THandler>(THandler component)
            where THandler : IPointerUpEventHandler, IBluentComponent => Task.CompletedTask;
    }
}
