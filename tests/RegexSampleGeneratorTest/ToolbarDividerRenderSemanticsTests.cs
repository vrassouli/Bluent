using System.Text.RegularExpressions;
using Bluent.UI.Components;
using Bluent.UI.Components.OverflowComponent;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;
using Bluent.UI.Services.Abstractions;
using Bluent.UI.Components.PopoverComponent;
using System.Reflection;

namespace RegexSampleGeneratorTest;

public sealed class ToolbarDividerRenderSemanticsTests
{
    [Test]
    public async Task PrimaryRepresentationForwardsInheritedAttributesAndKeepsSeparatorSemantics()
    {
        var markup = await RenderToolbarAsync(Orientation.Horizontal, Divider(
            id: "primary-toolbar-divider",
            @class: "consumer-divider",
            style: "margin-inline: 4px",
            attributes: new Dictionary<string, object>
            {
                ["title"] = "Formatting commands",
                ["data-testid"] = "formatting-divider",
                ["aria-label"] = "Formatting section",
                ["role"] = "presentation",
                ["aria-orientation"] = "horizontal",
                ["aria-hidden"] = "true",
                ["tabindex"] = "0"
            }));

        var primary = Regex.Match(markup, @"<div[^>]*role=""separator""[^>]*>");
        Assert.Multiple(() =>
        {
            Assert.That(primary.Success, Is.True, markup);
            Assert.That(primary.Value, Does.Contain("id=\"primary-toolbar-divider\""));
            Assert.That(primary.Value, Does.Contain("class=\"toolbar-divider consumer-divider horizontal\""));
            Assert.That(primary.Value, Does.Contain("style=\"margin-inline: 4px\""));
            Assert.That(primary.Value, Does.Contain("title=\"Formatting commands\""));
            Assert.That(primary.Value, Does.Contain("data-testid=\"formatting-divider\""));
            Assert.That(primary.Value, Does.Contain("aria-label=\"Formatting section\""));
            Assert.That(primary.Value, Does.Contain("role=\"separator\""));
            Assert.That(primary.Value, Does.Contain("aria-orientation=\"vertical\""));
            Assert.That(primary.Value, Does.Not.Contain("aria-hidden"));
            Assert.That(primary.Value, Does.Not.Contain("tabindex"));
        });
    }

    [Test]
    public async Task VerticalToolbarRendersHorizontalSeparatorAndVerticalCssClass()
    {
        var markup = await RenderToolbarAsync(Orientation.Vertical, Divider());
        var primary = Regex.Match(markup, @"<div[^>]*role=""separator""[^>]*>");
        Assert.Multiple(() =>
        {
            Assert.That(primary.Success, Is.True, markup);
            Assert.That(primary.Value, Does.Contain("class=\"toolbar-divider vertical\""));
            Assert.That(primary.Value, Does.Contain("role=\"separator\""));
            Assert.That(primary.Value, Does.Contain("aria-orientation=\"horizontal\""));
        });
    }

    [Test]
    public async Task StructuralAndInteractiveAttributesCannotOverridePrimaryOrOverflowSemantics()
    {
        var divider = Divider(attributes: new Dictionary<string, object>
        {
            ["role"] = "button", ["aria-orientation"] = "horizontal", ["aria-hidden"] = "true",
            ["tabindex"] = "0", ["contenteditable"] = "true", ["accesskey"] = "d",
            ["onclick"] = "alert('no')", ["onkeydown"] = "alert('no')"
        });
        var primaryMarkup = await RenderToolbarAsync(Orientation.Horizontal, divider);
        var overflowMarkup = await RenderOverflowDividerAsync(Orientation.Horizontal, divider);
        var primary = Regex.Match(primaryMarkup, @"<div[^>]*role=""separator""[^>]*>");
        var overflow = Regex.Match(overflowMarkup, @"<div[^>]*class=""menu-divider[^""]*""[^>]*>");
        Assert.Multiple(() =>
        {
            Assert.That(primary.Value, Does.Contain("role=\"separator\""));
            Assert.That(primary.Value, Does.Contain("aria-orientation=\"vertical\""));
            Assert.That(primary.Value, Does.Not.Contain("aria-hidden"));
            Assert.That(primary.Value, Does.Not.Contain("tabindex"));
            Assert.That(primary.Value, Does.Not.Contain("contenteditable"));
            Assert.That(primary.Value, Does.Not.Contain("accesskey"));
            Assert.That(primary.Value, Does.Not.Contain("onclick"));
            Assert.That(primary.Value, Does.Not.Contain("onkeydown"));
            Assert.That(overflow.Success, Is.True, overflowMarkup);
            Assert.That(overflow.Value, Does.Contain("aria-hidden=\"true\""));
            Assert.That(overflow.Value, Does.Not.Contain("role="));
            Assert.That(overflow.Value, Does.Not.Contain("tabindex="));
            Assert.That(overflow.Value, Does.Not.Contain("contenteditable"));
            Assert.That(overflow.Value, Does.Not.Contain("accesskey"));
            Assert.That(overflow.Value, Does.Not.Contain("onclick"));
            Assert.That(overflow.Value, Does.Not.Contain("onkeydown"));
        });
    }

    [Test]
    public void InheritedTooltipRegistersOnlyForThePrimaryToolbarRepresentation()
    {
        var tooltipService = new TestTooltipService();
        var component = new ToolbarDivider
        {
            RenderContext = new OverflowRenderContext(true)
        };
        typeof(BluentUiComponentBase).GetProperty(
            nameof(BluentUiComponentBase.Tooltip), BindingFlags.Instance | BindingFlags.Public)!
            .SetValue(component, "Formatting commands");
        var serviceProperty = typeof(BluentUiComponentBase).GetProperty(
            "TooltipService", BindingFlags.Instance | BindingFlags.NonPublic)!;
        var onAfterRender = typeof(ToolbarDivider).GetMethod(
            "OnAfterRender", BindingFlags.Instance | BindingFlags.NonPublic)!;

        serviceProperty.SetValue(component, tooltipService);
        onAfterRender.Invoke(component, [true]);

        Assert.That(tooltipService.SetTriggerCount, Is.Zero,
            "The decorative MenuDivider overflow representation must not register a tooltip trigger.");

        component.RenderContext = new OverflowRenderContext(false);
        onAfterRender.Invoke(component, [false]);

        Assert.That(tooltipService.SetTriggerCount, Is.EqualTo(1),
            "The primary Toolbar separator retains the inherited tooltip capability.");
    }

    [Test]
    public async Task OverflowAdapterForwardsSafeAttributesWithoutReusingPrimaryId()
    {
        var markup = await RenderOverflowDividerAsync(Orientation.Horizontal, Divider(
            id: "toolbar-divider-id", @class: "consumer-divider", style: "margin-block: 6px",
            attributes: new Dictionary<string, object>
            {
                ["title"] = "Document section boundary", ["data-testid"] = "toolbar-divider-overflow"
            }));
        var overflow = Regex.Match(markup, @"<div[^>]*class=""menu-divider[^""]*""[^>]*>");
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Not.Contain("id=\"toolbar-divider-id\""));
            Assert.That(overflow.Success, Is.True, markup);
            Assert.That(overflow.Value, Does.Contain("consumer-divider"));
            Assert.That(overflow.Value, Does.Contain("style=\"margin-block: 6px\""));
            Assert.That(overflow.Value, Does.Contain("title=\"Document section boundary\""));
            Assert.That(overflow.Value, Does.Contain("data-testid=\"toolbar-divider-overflow\""));
            Assert.That(overflow.Value, Does.Contain("aria-hidden=\"true\""));
            Assert.That(overflow.Value, Does.Not.Contain("role="));
        });
    }

    private static RenderFragment Divider(string? id = null, string? @class = null,
        string? style = null, Dictionary<string, object>? attributes = null) => builder =>
    {
        builder.OpenComponent<ToolbarDivider>(0);
        if (@class is not null) builder.AddAttribute(1, nameof(ToolbarDivider.Class), @class);
        if (style is not null) builder.AddAttribute(2, nameof(ToolbarDivider.Style), style);
        var unmatched = new Dictionary<string, object>(attributes ?? new Dictionary<string, object>());
        if (id is not null) unmatched["id"] = id;
        if (unmatched.Count > 0) builder.AddAttribute(3, nameof(ToolbarDivider.AdditionalAttributes), unmatched);
        builder.CloseComponent();
    };

    private static async Task<string> RenderToolbarAsync(Orientation orientation, RenderFragment childContent)
    {
        await using var provider = CreateServices().BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Toolbar>(ParameterView.FromDictionary(
                new Dictionary<string, object?>
                {
                    [nameof(Toolbar.Orientation)] = orientation,
                    [nameof(Toolbar.ChildContent)] = childContent
                }));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });
        return markup;
    }

    private static async Task<string> RenderOverflowDividerAsync(Orientation orientation, RenderFragment divider)
    {
        await using var provider = CreateServices().BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var overflow = new Toolbar();
        RenderFragment cascadedDivider = builder =>
        {
            builder.OpenComponent<CascadingValue<OverflowRenderContext>>(0);
            builder.AddAttribute(1, nameof(CascadingValue<OverflowRenderContext>.Value), new OverflowRenderContext(true));
            builder.AddAttribute(2, nameof(CascadingValue<OverflowRenderContext>.ChildContent), divider);
            builder.CloseComponent();
        };
        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<CascadingValue<Overflow>>(ParameterView.FromDictionary(
                new Dictionary<string, object?>
                {
                    [nameof(CascadingValue<Overflow>.Value)] = overflow,
                    [nameof(CascadingValue<Overflow>.ChildContent)] = cascadedDivider
                }));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });
        return markup;
    }

    private static ServiceCollection CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();
        return services;
    }

    private sealed class TestTooltipService : ITooltipService
    {
        public int SetTriggerCount { get; private set; }

        public void Destroy(string triggerId) { }
        public void Close(string triggerId) { }
        public void SetTrigger(RenderFragment content, PopoverConfiguration config) => SetTriggerCount++;
        public void Show(string triggerId) { }
        public void RefreshSurface(string triggerId) { }
    }

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            ValueTask.FromException<TValue>(new NotSupportedException("Static renderer tests do not invoke JavaScript."));
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) =>
            ValueTask.FromException<TValue>(new NotSupportedException("Static renderer tests do not invoke JavaScript."));
    }
}
