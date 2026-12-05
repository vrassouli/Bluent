using System.Globalization;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using NUnit.Framework;

namespace RegexSampleGeneratorTest;

public sealed class StackRenderSemanticsTests
{
    [Test]
    public async Task RendersHorizontalLayoutAndMapsPhysicalAlignmentToFlexAxes()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Stack.Orientation)] = Orientation.Horizontal,
            [nameof(Stack.HorizontalAlignment)] = StackAlignment.Center,
            [nameof(Stack.VerticalAlignment)] = StackAlignment.End,
            [nameof(Stack.ChildContent)] = Content("First", "Second")
        });

        Assert.That(markup, Does.Contain("bui-stack d-flex flex-row justify-content-center align-items-end"));
        Assert.That(markup, Does.Contain("First"));
        Assert.That(markup, Does.Contain("Second"));
    }

    [Test]
    public async Task RendersVerticalLayoutAndSwapsPhysicalAlignmentMapping()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Stack.Orientation)] = Orientation.Vertical,
            [nameof(Stack.HorizontalAlignment)] = StackAlignment.Start,
            [nameof(Stack.VerticalAlignment)] = StackAlignment.Center
        });

        Assert.That(markup, Does.Contain("bui-stack d-flex flex-column justify-content-center align-items-start"));
    }

    [Test]
    public async Task PreservesWrapReverseFillOverflowAndConsumerClasses()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Stack.Orientation)] = Orientation.Vertical,
            [nameof(Stack.Reverse)] = true,
            [nameof(Stack.Wrap)] = true,
            [nameof(Stack.Fill)] = true,
            [nameof(Stack.Overflow)] = StackOverflow.Hidden,
            [nameof(Stack.Class)] = "consumer-stack"
        });

        Assert.That(markup, Does.Contain("flex-column-reverse"));
        Assert.That(markup, Does.Contain("flex-wrap"));
        Assert.That(markup, Does.Contain("flex-fill"));
        Assert.That(markup, Does.Contain("overflow-hidden"));
        Assert.That(markup, Does.Contain("consumer-stack"));
    }

    [Test]
    public async Task AddsOptionalAxisGapsWithoutOverwritingConsumerStyle()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Stack.HorizontalGap)] = "var(--spacingHorizontalM)",
            [nameof(Stack.VerticalGap)] = "8px",
            [nameof(Stack.Style)] = "margin-inline-start: 4px"
        });

        Assert.That(markup, Does.Contain("column-gap:var(--spacingHorizontalM)"));
        Assert.That(markup, Does.Contain("row-gap:8px"));
        Assert.That(markup, Does.Contain("margin-inline-start: 4px"));
    }

    [Test]
    public async Task GapParametersOverrideOnlyTheirMatchingConsumerStyleDeclaration()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Stack.HorizontalGap)] = "var(--spacingHorizontalM)",
            [nameof(Stack.Style)] = "column-gap: 4px; color: red; row-gap: 2px"
        });

        Assert.That(markup, Does.Contain("column-gap:var(--spacingHorizontalM)"));
        Assert.That(markup, Does.Not.Contain("column-gap: 4px"));
        Assert.That(markup, Does.Contain("color: red"));
        Assert.That(markup, Does.Contain("row-gap: 2px"));
    }

    [Test]
    public async Task NullGapsDoNotOverrideClassDrivenGapAndAttributesPassThrough()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Stack.Class)] = "gap-3 consumer-stack",
            [nameof(Stack.AdditionalAttributes)] = new Dictionary<string, object?>
            {
                ["id"] = "toolbar-layout",
                ["dir"] = "rtl",
                ["data-testid"] = "stack-root"
            },
            [nameof(Stack.ChildContent)] = Content("Save")
        });

        Assert.That(markup, Does.Contain("id=\"toolbar-layout\""));
        Assert.That(markup, Does.Contain("dir=\"rtl\""));
        Assert.That(markup, Does.Contain("data-testid=\"stack-root\""));
        Assert.That(markup, Does.Contain("gap-3 consumer-stack"));
        Assert.That(markup, Does.Not.Contain("flex-row-reverse"));
        Assert.That(markup, Does.Not.Contain("column-gap:"));
        Assert.That(markup, Does.Not.Contain("row-gap:"));
        Assert.That(markup, Does.Not.Contain("role="));
        Assert.That(markup, Does.Not.Contain("tabindex="));
    }

    [Test]
    public async Task AlignmentValuesMapToPhysicalAxesForBothOrientations()
    {
        foreach (var alignment in Enum.GetValues<StackAlignment>())
        {
            var suffix = alignment.ToString().ToLowerInvariant();
            var horizontal = await RenderAsync(new Dictionary<string, object?>
            {
                [nameof(Stack.Orientation)] = Orientation.Horizontal,
                [nameof(Stack.HorizontalAlignment)] = alignment,
                [nameof(Stack.VerticalAlignment)] = alignment
            });
            var vertical = await RenderAsync(new Dictionary<string, object?>
            {
                [nameof(Stack.Orientation)] = Orientation.Vertical,
                [nameof(Stack.HorizontalAlignment)] = alignment,
                [nameof(Stack.VerticalAlignment)] = alignment
            });

            Assert.That(horizontal, Does.Contain("flex-row"));
            Assert.That(vertical, Does.Contain("flex-column"));
            if (alignment == StackAlignment.Stretch)
            {
                Assert.That(horizontal, Does.Not.Contain("justify-content-"));
                Assert.That(horizontal, Does.Not.Contain("align-items-"));
                Assert.That(vertical, Does.Not.Contain("justify-content-"));
                Assert.That(vertical, Does.Not.Contain("align-items-"));
            }
            else
            {
                Assert.That(horizontal, Does.Contain($"justify-content-{suffix}"));
                Assert.That(horizontal, Does.Contain($"align-items-{suffix}"));
                Assert.That(vertical, Does.Contain($"justify-content-{suffix}"));
                Assert.That(vertical, Does.Contain($"align-items-{suffix}"));
            }
        }
    }

    [Test]
    public async Task DefaultParametersRemainHorizontalNonWrappingAndUnclipped()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>());

        Assert.That(markup, Does.Contain("bui-stack d-flex flex-row"));
        Assert.That(markup, Does.Not.Contain("flex-row-reverse"));
        Assert.That(markup, Does.Not.Contain("flex-wrap"));
        Assert.That(markup, Does.Not.Contain("flex-fill"));
        Assert.That(markup, Does.Not.Contain("overflow-auto"));
        Assert.That(markup, Does.Not.Contain("overflow-hidden"));
        Assert.That(markup, Does.Not.Contain("tabindex="));
    }

    [Test]
    public async Task OverflowAddsOnlyExplicitAutoOrHiddenClass()
    {
        var auto = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Stack.Overflow)] = StackOverflow.Auto
        });
        var hidden = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Stack.Overflow)] = StackOverflow.Hidden
        });

        Assert.That(auto, Does.Contain("overflow-auto"));
        Assert.That(hidden, Does.Contain("overflow-hidden"));
    }

    [Test]
    public async Task CssGapValuesRemainCultureInvariant()
    {
        var originalCulture = CultureInfo.CurrentCulture;
        var originalUiCulture = CultureInfo.CurrentUICulture;
        try
        {
            foreach (var cultureName in new[] { "de-DE", "fa-IR" })
            {
                CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo(cultureName);
                CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo(cultureName);
                var markup = await RenderAsync(new Dictionary<string, object?>
                {
                    [nameof(Stack.HorizontalGap)] = "12.5px",
                    [nameof(Stack.VerticalGap)] = "var(--spacingVerticalM)"
                });

                Assert.That(markup, Does.Contain("column-gap:12.5px"), cultureName);
                Assert.That(markup, Does.Contain("row-gap:var(--spacingVerticalM)"), cultureName);
            }
        }
        finally
        {
            CultureInfo.CurrentCulture = originalCulture;
            CultureInfo.CurrentUICulture = originalUiCulture;
        }
    }

    [Test]
    public async Task TooltipAddsKeyboardTriggerTabStopAndHonorsConsumerOverride()
    {
        var tooltipMarkup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Stack.Tooltip)] = "Actions in this group"
        });

        Assert.That(tooltipMarkup, Does.Contain("tabindex=\"0\""));

        var tooltipContentMarkup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Stack.TooltipContent)] = Content("Rich tooltip")
        });
        Assert.That(tooltipContentMarkup, Does.Contain("tabindex=\"0\""));

        var overriddenMarkup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Stack.Tooltip)] = "Actions in this group",
            [nameof(Stack.AdditionalAttributes)] = new Dictionary<string, object?>
            {
                ["tabindex"] = "-1"
            }
        });

        Assert.That(overriddenMarkup, Does.Contain("tabindex=\"-1\""));
        Assert.That(overriddenMarkup, Does.Not.Contain("tabindex=\"0\""));

        var caseInsensitiveOverride = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Stack.Tooltip)] = "Actions in this group",
            [nameof(Stack.AdditionalAttributes)] = new Dictionary<string, object?>
            {
                ["TABINDEX"] = "-1"
            }
        });
        Assert.That(caseInsensitiveOverride, Does.Contain("TABINDEX=\"-1\""));
        Assert.That(caseInsensitiveOverride, Does.Not.Contain("tabindex=\"0\""));
    }

    private static RenderFragment Content(params string[] labels) => builder =>
    {
        var sequence = 0;
        foreach (var label in labels)
        {
            builder.OpenElement(sequence++, "span");
            builder.AddContent(sequence++, label);
            builder.CloseElement();
        }
    };

    private static async Task<string> RenderAsync(Dictionary<string, object?> parameters)
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Stack>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddBluentUI();
        return services.BuildServiceProvider();
    }
}
