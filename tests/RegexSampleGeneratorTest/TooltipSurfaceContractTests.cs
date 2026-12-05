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
}
