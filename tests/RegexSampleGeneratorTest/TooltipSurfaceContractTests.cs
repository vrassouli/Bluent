using Bluent.UI.Components;
using Bluent.UI.Components.PopoverComponent;
using Bluent.UI.Components.TooltipComponent;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using System.Reflection;
using System.Text.Json;

namespace RegexSampleGeneratorTest;

public sealed class TooltipSurfaceContractTests
{
    [Test]
    public async Task SurfaceUsesTooltipSemanticsAndTheDedicatedStyleClass()
    {
        var markup = await RenderSurfaceAsync(displayArrow: false);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"bui-popover-surface bui-tooltip"));
            Assert.That(markup, Does.Contain("role=\"tooltip\""));
            Assert.That(markup, Does.Contain("surface content"));
            Assert.That(markup, Does.Not.Contain("class=\"arrow\""));
        });
    }

    [Test]
    public async Task DecorativeArrowIsHiddenFromTheAccessibilityTree()
    {
        var markup = await RenderSurfaceAsync(displayArrow: true);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"tooltip\""));
            Assert.That(markup, Does.Contain("class=\"arrow\""));
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
        });
    }

    [Test]
    public void InternalTooltipFlagIsSerializedForTheJavaScriptLifecycle()
    {
        var settings = new PopoverSettings("tooltip-trigger", Placement.Top, 6, 5);
        var property = typeof(PopoverSettings).GetProperty(
            "IsTooltip",
            BindingFlags.Instance | BindingFlags.NonPublic);

        Assert.That(property, Is.Not.Null);
        property!.SetValue(settings, true);

        var json = JsonSerializer.Serialize(settings, new JsonSerializerOptions(JsonSerializerDefaults.Web));

        Assert.That(json, Does.Contain("\"isTooltip\":true"));
    }

    [Test]
    public void ExistingPopoverSettingsRemainNonTooltipByDefault()
    {
        var settings = new PopoverSettings("popover-trigger", Placement.Bottom, 6, 5);

        var json = JsonSerializer.Serialize(settings, new JsonSerializerOptions(JsonSerializerDefaults.Web));

        Assert.That(json, Does.Contain("\"isTooltip\":false"));
    }

    [Test]
    public void TooltipTransitionDoesNotAnimateViewportCoordinates()
    {
        var root = GetRepositoryRoot();
        var tooltipStyles = File.ReadAllText(Path.Combine(
            root, "src", "Bluent.UI", "Styles", "Components", "_tooltip.scss"));
        var popoverStyles = File.ReadAllText(Path.Combine(
            root, "src", "Bluent.UI", "Styles", "Components", "_popover.scss"));

        Assert.Multiple(() =>
        {
            Assert.That(tooltipStyles, Does.Contain("transition-property: opacity, transform;"));
            Assert.That(tooltipStyles, Does.Not.Contain("transition-property: all;"));
            Assert.That(tooltipStyles, Does.Contain("@media (prefers-reduced-motion: reduce)"));
            Assert.That(popoverStyles, Does.Contain("transition-property: opacity, transform;"));
        });
    }

    [Test]
    public void TooltipWaitsForResolvedPositionAndUsesResolvedPlacementForMotion()
    {
        var root = GetRepositoryRoot();
        var script = File.ReadAllText(Path.Combine(
            root, "src", "Bluent.UI.Scripts", "src", "Popover", "Popover.ts"));

        var tooltipOpening = script.IndexOf("if (settings.isTooltip)", StringComparison.Ordinal);
        var awaitedPosition = script.IndexOf("let positioned = await this.updatePosition(settings);", StringComparison.Ordinal);
        var reveal = script.IndexOf("surface.classList.add('show');", StringComparison.Ordinal);
        var resolvedPlacement = script.IndexOf("this.updateTooltipPlacement(surface, trigger, placement);", StringComparison.Ordinal);
        var transformOrigin = script.IndexOf("surface.style.transformOrigin = transformOrigin;", StringComparison.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(tooltipOpening, Is.GreaterThanOrEqualTo(0));
            Assert.That(awaitedPosition, Is.GreaterThan(tooltipOpening));
            Assert.That(reveal, Is.GreaterThan(awaitedPosition));
            Assert.That(resolvedPlacement, Is.GreaterThan(awaitedPosition));
            Assert.That(transformOrigin, Is.GreaterThan(resolvedPlacement));
            Assert.That(script, Does.Contain("surface.getBoundingClientRect();"));
            Assert.That(script, Does.Contain("this._positionRequests.get(settings.triggerId) !== requestId"));
            Assert.That(script, Does.Contain("this._positionRequests.delete(triggerId);"));
        });
    }

    [Test]
    public void TooltipSupportsAllResolvedPhysicalAndLogicalPlacementClasses()
    {
        var root = GetRepositoryRoot();
        var script = File.ReadAllText(Path.Combine(
            root, "src", "Bluent.UI.Scripts", "src", "Popover", "Popover.ts"));
        var styles = File.ReadAllText(Path.Combine(
            root, "src", "Bluent.UI", "Styles", "Components", "_tooltip.scss"));

        var placements = new[]
        {
            "top", "top-start", "top-end",
            "right", "right-start", "right-end",
            "bottom", "bottom-start", "bottom-end",
            "left", "left-start", "left-end",
        };

        Assert.Multiple(() =>
        {
            foreach (var placement in placements)
            {
                Assert.That(script, Does.Contain("'" + placement + "'"), "Missing runtime placement: " + placement);
                Assert.That(styles, Does.Contain("&." + placement), "Missing animation style: " + placement);
            }
        });
    }
    [Test]
    public void PopoverAllowsRealPointerEnterButIgnoresStationaryLayoutEnter()
    {
        var root = GetRepositoryRoot();
        var script = File.ReadAllText(Path.Combine(
            root, "src", "Bluent.UI.Scripts", "src", "Popover", "Popover.ts"));

        var pointerEnter = script.IndexOf("private readonly _documentPointerEnter", StringComparison.Ordinal);
        var pointerMove = script.IndexOf("private readonly _documentPointerMove", StringComparison.Ordinal);
        var previousPosition = script.IndexOf("previous.x !== event.clientX || previous.y !== event.clientY", StringComparison.Ordinal);
        var registration = script.IndexOf("document.addEventListener('pointerenter', this._documentPointerEnter, true);", StringComparison.Ordinal);
        var disposal = script.IndexOf("document.removeEventListener('pointerenter', this._documentPointerEnter, true);", StringComparison.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(pointerEnter, Is.GreaterThanOrEqualTo(0));
            Assert.That(pointerMove, Is.GreaterThan(pointerEnter));
            Assert.That(previousPosition, Is.GreaterThan(pointerEnter));
            Assert.That(registration, Is.GreaterThanOrEqualTo(0));
            Assert.That(disposal, Is.GreaterThan(registration));
            Assert.That(script, Does.Contain("this._lastPointerMovePosition = { x: event.clientX, y: event.clientY };"));
            Assert.That(script, Does.Contain("this._lastPointerMovePosition = null;"));
        });
    }
    [Test]
    public void TooltipOpeningAwaitsTheLatestPositionTaskWithoutRestartingIt()
    {
        var root = GetRepositoryRoot();
        var script = File.ReadAllText(Path.Combine(
            root, "src", "Bluent.UI.Scripts", "src", "Popover", "Popover.ts"));

        var openStart = script.IndexOf("let positioned = await this.updatePosition(settings);", StringComparison.Ordinal);
        var latestTask = script.IndexOf("const latestPosition = this._positionTasks.get(settings.triggerId);", openStart);
        var awaitedLatest = script.IndexOf("positioned = await latestPosition;", latestTask);
        var positionMethod = script.IndexOf("private async updatePosition(settings: PopoverSettings)", StringComparison.Ordinal);
        var taskCreation = script.IndexOf("const positionTask = computePosition(", positionMethod);
        var taskRegistration = script.IndexOf("this._positionTasks.set(settings.triggerId, positionTask);", taskCreation);
        var taskCleanup = script.IndexOf("this._positionTasks.delete(settings.triggerId);", taskRegistration);

        Assert.Multiple(() =>
        {
            Assert.That(openStart, Is.GreaterThanOrEqualTo(0));
            Assert.That(latestTask, Is.GreaterThan(openStart));
            Assert.That(awaitedLatest, Is.GreaterThan(latestTask));
            Assert.That(taskCreation, Is.GreaterThan(positionMethod));
            Assert.That(taskRegistration, Is.GreaterThan(taskCreation));
            Assert.That(taskCleanup, Is.GreaterThan(taskRegistration));
            Assert.That(script, Does.Contain("this._positionedRequests.set(settings.triggerId, requestId);"));
            Assert.That(script, Does.Contain("this._positionedRequests.delete(triggerId);"));
            Assert.That(script.Split("positioned = await this.updatePosition(settings);").Length - 1, Is.EqualTo(1), "Tooltip opening may start one positioning request and must await superseding work instead of recursively starting another.");
            Assert.That(script, Does.Contain("latestRequest !== undefined"));
        });
    }

    [Test]
    public void TooltipUsesPointerAndFocusTriggersWithoutClickActivation()
    {
        var root = GetRepositoryRoot();
        var source = File.ReadAllText(Path.Combine(
            root, "src", "Bluent.UI", "Components", "BluentUiComponentBase.cs"));

        Assert.Multiple(() =>
        {
            Assert.That(source, Does.Contain("TriggerEvents = [\"mouseenter\", \"focus\"]"));
            Assert.That(source, Does.Contain("HideEvents = [\"mouseleave\", \"blur\"]"));
            Assert.That(source, Does.Not.Contain("TriggerEvents = [\"click\"]"));
        });
    }

    private static async Task<string> RenderSurfaceAsync(bool displayArrow)
    {
        await using var services = new ServiceCollection()
            .AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance)
            .AddBluentUI()
            .BuildServiceProvider();

        await using var renderer = new HtmlRenderer(
            services,
            services.GetRequiredService<ILoggerFactory>());

        var configuration = new PopoverConfiguration(
            new PopoverSettings("tooltip-trigger", Placement.Top, 6, 5),
            displayArrow,
            PopoverAppearance.Default,
            keepSurface: true);
        var context = new PopoverContext(
            builder => builder.AddContent(0, "surface content"),
            configuration);

        string html = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var rendered = await renderer.RenderComponentAsync<TooltipSurface>(ParameterView.FromDictionary(
                new Dictionary<string, object?>
                {
                    [nameof(PopoverSurface.Context)] = context
                }));
            await rendered.QuiescenceTask;
            html = rendered.ToHtmlString();
        });

        return html;
    }
    private static string GetRepositoryRoot()
    {
        var directory = new DirectoryInfo(AppContext.BaseDirectory);
        while (directory is not null && !File.Exists(Path.Combine(directory.FullName, "AGENTS.md")))
            directory = directory.Parent;

        Assert.That(directory, Is.Not.Null, "Repository root could not be located.");
        return directory!.FullName;
    }
}
