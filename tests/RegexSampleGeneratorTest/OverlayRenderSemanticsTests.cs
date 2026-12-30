using System.Reflection;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class OverlayRenderSemanticsTests
{
    [Test]
    public async Task OverlayRendersGenericRootAndPreservesConsumerAttributesAndChildContent()
    {
        RenderFragment childContent = builder =>
        {
            builder.OpenElement(0, "section");
            builder.AddAttribute(1, "data-overlay-child", "true");
            builder.AddContent(2, "Inside surface");
            builder.CloseElement();
        };

        var markup = await RenderOverlayAsync(new Dictionary<string, object?>
        {
            [nameof(Overlay.Class)] = "custom-overlay",
            [nameof(Overlay.Style)] = "display: grid; place-items: center;",
            [nameof(Overlay.ChildContent)] = childContent,
            [nameof(Overlay.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "overlay-contract-root",
                ["data-testid"] = "overlay-root",
                ["aria-hidden"] = "true"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<div"));
            Assert.That(markup, Does.Contain("id=\"overlay-contract-root\""));
            Assert.That(markup, Does.Contain("class=\"bui-overlay custom-overlay\""));
            Assert.That(markup, Does.Contain("style=\"display: grid; place-items: center;\""));
            Assert.That(markup, Does.Contain("data-testid=\"overlay-root\""));
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
            Assert.That(markup, Does.Contain("data-overlay-child=\"true\""));
            Assert.That(markup, Does.Contain("Inside surface"));
            Assert.That(markup, Does.Not.Contain("role="));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("aria-modal="));
        });
    }

    [Test]
    public void DirectPublicParametersRemainChildContentAndOnClickOnly()
    {
        var parameters = typeof(Overlay)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .ToArray();

        Assert.That(parameters, Is.EquivalentTo(new[] { "ChildContent", "OnClick" }));
    }

    [Test]
    public void OverlayInheritsCommonAndTooltipParametersWithoutAddingModalSemantics()
    {
        var commonParameters = typeof(Bluent.Core.BluentComponentBase)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .ToArray();
        var tooltipParameters = typeof(BluentUiComponentBase)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(commonParameters, Is.EquivalentTo(new[] { "AdditionalAttributes", "Class", "Style" }));
            Assert.That(tooltipParameters, Does.Contain("Tooltip"));
            Assert.That(tooltipParameters, Does.Contain("TooltipContent"));
            Assert.That(tooltipParameters, Does.Contain("TooltipPlacement"));
            Assert.That(tooltipParameters, Does.Contain("TooltipAppearance"));
            Assert.That(tooltipParameters, Does.Contain("DisplayTooltipArrow"));
            Assert.That(typeof(Overlay).GetProperty(nameof(Bluent.Core.BluentComponentBase.Id)), Is.Not.Null);
        });
    }

    private static async Task<string> RenderOverlayAsync(Dictionary<string, object?> parameters)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Overlay>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);
    }
}
