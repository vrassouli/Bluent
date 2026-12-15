using System.Reflection;
using System.Text.RegularExpressions;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class AccordionRenderSemanticsTests
{
    [Test]
    public async Task HeaderIsANativeDisclosureButtonInsideAnAccessibleHeading()
    {
        var markup = await RenderAccordionAsync();

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"heading\" aria-level=\"3\""));
            Assert.That(markup, Does.Contain("class=\"header-button\""));
            Assert.That(markup, Does.Contain("type=\"button\""));
            Assert.That(markup, Does.Contain("aria-expanded=\"false\""));
            Assert.That(markup, Does.Contain("aria-controls="));
            Assert.That(markup, Does.Not.Contain("tabindex=\"-1\""));
        });
    }

    [Test]
    public async Task DisclosureAndPanelKeepAStableTwoWayAriaRelationship()
    {
        var markup = await RenderAccordionAsync();
        var trigger = Regex.Match(markup, "<button(?<attrs>[^>]*)>", RegexOptions.Singleline);
        Assert.That(trigger.Success, Is.True, markup);

        var headerId = Regex.Match(trigger.Groups["attrs"].Value, "id=\"([^\"]+)\"");
        var panelId = Regex.Match(trigger.Groups["attrs"].Value, "aria-controls=\"([^\"]+)\"");
        Assert.That(headerId.Success, Is.True, markup);
        Assert.That(panelId.Success, Is.True, markup);

        var panel = Regex.Match(markup, $"<div(?=[^>]*id=\"{Regex.Escape(panelId.Groups[1].Value)}\")(?<attrs>[^>]*)>", RegexOptions.Singleline);

        Assert.Multiple(() =>
        {
            Assert.That(panel.Success, Is.True, markup);
            Assert.That(panel.Groups["attrs"].Value, Does.Contain("aria-labelledby=\"" + headerId.Groups[1].Value + "\""));
            Assert.That(panel.Groups["attrs"].Value, Does.Contain("role=\"region\""));
            Assert.That(headerId.Groups[1].Value, Does.StartWith("f"));
            Assert.That(panelId.Groups[1].Value, Does.StartWith(headerId.Groups[1].Value[..^7]));
        });
    }

    [Test]
    public async Task ConsumerProvidedPanelIdIsUsedAsTheBaseForTheHeaderAndPanelIds()
    {
        var markup = await RenderAccordionAsync(panelParameters: new Dictionary<string, object?>
        {
            [nameof(AccordionPanel.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "billing-details"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"billing-details\""));
            Assert.That(markup, Does.Contain("id=\"billing-details-header\""));
            Assert.That(markup, Does.Contain("id=\"billing-details-panel\""));
            Assert.That(markup, Does.Contain("aria-controls=\"billing-details-panel\""));
        });
    }

    [Test]
    public async Task DeferredLoadingKeepsTheControlledPanelShellInTheDom()
    {
        var markup = await RenderAccordionAsync(panelParameters: new Dictionary<string, object?>
        {
            [nameof(AccordionPanel.DeferredLoading)] = true,
            [nameof(AccordionPanel.ChildContent)] = TextContent("Deferred payload")
        });

        var panel = Regex.Match(markup, "<div(?=[^>]*class=\"panel)[^>]*>", RegexOptions.Singleline);

        Assert.Multiple(() =>
        {
            Assert.That(panel.Success, Is.True, markup);
            Assert.That(panel.Value, Does.Contain("hidden"));
            Assert.That(markup, Does.Not.Contain("Deferred payload"));
            Assert.That(markup, Does.Contain("aria-controls="));
        });
    }

    [Test]
    public async Task HeaderActionIsRenderedOutsideTheDisclosureButton()
    {
        var markup = await RenderAccordionAsync(panelParameters: new Dictionary<string, object?>
        {
            [nameof(AccordionPanel.HeaderAction)] = ButtonContent("Remove")
        });

        var trigger = Regex.Match(markup, "<button(?<attrs>[^>]*)>(?<content>.*?)</button>", RegexOptions.Singleline);

        Assert.Multiple(() =>
        {
            Assert.That(trigger.Success, Is.True, markup);
            Assert.That(trigger.Groups["attrs"].Value, Does.Contain("class=\"header-button\""));
            Assert.That(trigger.Groups["content"].Value, Does.Not.Contain("Remove"));
            Assert.That(markup, Does.Contain("class=\"action\""));
            Assert.That(markup, Does.Contain("Remove"));
            Assert.That(markup.IndexOf("class=\"action\"", StringComparison.Ordinal), Is.GreaterThan(markup.IndexOf("</button>", StringComparison.Ordinal)));
        });
    }

    [Test]
    public async Task ExpandedDefaultExpandModeAnnouncesNonCollapsibleState()
    {
        var markup = await RenderAccordionAsync(panelParameters: new Dictionary<string, object?>
        {
            [nameof(AccordionPanel.Expanded)] = true
        });

        var trigger = Regex.Match(markup, "<button(?<attrs>[^>]*)>");
        var panel = Regex.Match(markup, "<div(?=[^>]*class=\"panel)[^>]*>", RegexOptions.Singleline);

        Assert.Multiple(() =>
        {
            Assert.That(trigger.Success, Is.True, markup);
            Assert.That(trigger.Groups["attrs"].Value, Does.Contain("aria-expanded=\"true\""));
            Assert.That(trigger.Groups["attrs"].Value, Does.Contain("aria-disabled=\"true\""));
            Assert.That(panel.Success, Is.True, markup);
            Assert.That(panel.Value, Does.Not.Contain("hidden"));
        });
    }

    [Test]
    public async Task DisabledPanelUsesNativeDisabledTriggerWithoutChangingExpandedState()
    {
        var collapsedMarkup = await RenderAccordionAsync(panelParameters: new Dictionary<string, object?>
        {
            [nameof(AccordionPanel.Disabled)] = true
        });
        var expandedMarkup = await RenderAccordionAsync(
            accordionParameters: new Dictionary<string, object?>
            {
                [nameof(Accordion.HeaderAction)] = AccordionHeaderAction.Toggle
            },
            panelParameters: new Dictionary<string, object?>
            {
                [nameof(AccordionPanel.Disabled)] = true,
                [nameof(AccordionPanel.Expanded)] = true
            });

        var collapsedTrigger = Regex.Match(collapsedMarkup, "<button(?<attrs>[^>]*)>", RegexOptions.Singleline);
        var expandedTrigger = Regex.Match(expandedMarkup, "<button(?<attrs>[^>]*)>", RegexOptions.Singleline);
        var expandedPanel = Regex.Match(expandedMarkup, "<div(?=[^>]*class=\"panel)[^>]*>", RegexOptions.Singleline);

        Assert.Multiple(() =>
        {
            Assert.That(collapsedTrigger.Success, Is.True, collapsedMarkup);
            Assert.That(collapsedTrigger.Groups["attrs"].Value, Does.Contain("disabled"));
            Assert.That(collapsedTrigger.Groups["attrs"].Value, Does.Contain("aria-expanded=\"false\""));
            Assert.That(expandedTrigger.Success, Is.True, expandedMarkup);
            Assert.That(expandedTrigger.Groups["attrs"].Value, Does.Contain("disabled"));
            Assert.That(expandedTrigger.Groups["attrs"].Value, Does.Contain("aria-expanded=\"true\""));
            Assert.That(expandedPanel.Success, Is.True, expandedMarkup);
            Assert.That(expandedPanel.Value, Does.Not.Contain("hidden"));
        });
    }

    [Test]
    public async Task DisabledTriggerBlocksUserHandlerButProgrammaticMethodsRemainAvailable()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        AccordionPanel? panel = null;
        var childContent = new RenderFragment(builder =>
        {
            builder.OpenComponent<AccordionPanel>(0);
            builder.AddAttribute(1, nameof(AccordionPanel.Header), "Disabled actions");
            builder.AddAttribute(2, nameof(AccordionPanel.Disabled), true);
            builder.AddComponentReferenceCapture(3, instance => panel = (AccordionPanel)instance);
            builder.CloseComponent();
        });
        var rootParameters = ParameterView.FromDictionary(new Dictionary<string, object?>
        {
            [nameof(Accordion.ChildContent)] = childContent,
            [nameof(Accordion.HeaderAction)] = AccordionHeaderAction.Toggle
        });

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<Accordion>(rootParameters);
            await root.QuiescenceTask;
        });

        Assert.That(panel, Is.Not.Null);
        var clickHandler = typeof(AccordionPanel).GetMethod("ClickHandler", BindingFlags.Instance | BindingFlags.NonPublic);
        Assert.That(clickHandler, Is.Not.Null);

        await renderer.Dispatcher.InvokeAsync(() => clickHandler!.Invoke(panel, null));
        Assert.That(panel!.Expanded, Is.False);

        await renderer.Dispatcher.InvokeAsync(() => panel.Expand());
        Assert.That(panel.Expanded, Is.True);
        await renderer.Dispatcher.InvokeAsync(() => panel.Collapse());
        Assert.That(panel.Expanded, Is.False);
    }

    [Test]
    public async Task DisabledDisclosureDoesNotDisableIndependentHeaderAction()
    {
        var markup = await RenderAccordionAsync(panelParameters: new Dictionary<string, object?>
        {
            [nameof(AccordionPanel.Disabled)] = true,
            [nameof(AccordionPanel.HeaderAction)] = ButtonContent("Edit")
        });

        var trigger = Regex.Match(markup, "<button(?<attrs>[^>]*)>", RegexOptions.Singleline);
        var action = Regex.Match(markup, "<div class=\"action\">(?<content>.*?)</div>", RegexOptions.Singleline);

        Assert.Multiple(() =>
        {
            Assert.That(trigger.Success, Is.True, markup);
            Assert.That(trigger.Groups["attrs"].Value, Does.Contain("disabled"));
            Assert.That(action.Success, Is.True, markup);
            Assert.That(action.Groups["content"].Value, Does.Contain("<button"));
            Assert.That(action.Groups["content"].Value, Does.Not.Contain("disabled"));
        });
    }

    [Test]
    public async Task ExpandedToggleModeRemainsCollapsible()
    {
        var markup = await RenderAccordionAsync(
            accordionParameters: new Dictionary<string, object?>
            {
                [nameof(Accordion.HeaderAction)] = AccordionHeaderAction.Toggle
            },
            panelParameters: new Dictionary<string, object?>
            {
                [nameof(AccordionPanel.Expanded)] = true
            });

        var trigger = Regex.Match(markup, "<button(?<attrs>[^>]*)>");
        Assert.That(trigger.Success, Is.True, markup);
        Assert.Multiple(() =>
        {
            Assert.That(trigger.Groups["attrs"].Value, Does.Contain("aria-expanded=\"true\""));
            Assert.That(trigger.Groups["attrs"].Value, Does.Not.Contain("aria-disabled"));
        });
    }

    [Test]
    public async Task MultipleModeAvoidsCreatingPanelLandmarks()
    {
        var markup = await RenderAccordionAsync(
            accordionParameters: new Dictionary<string, object?>
            {
                [nameof(Accordion.Multiple)] = true
            },
            panelCount: 7);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"panel"));
            Assert.That(markup, Does.Not.Contain("role=\"region\""));
        });
    }

    [Test]
    public async Task SingleOpenModeNormalizesInitiallyExpandedPanels()
    {
        var markup = await RenderAccordionAsync(
            accordionParameters: new Dictionary<string, object?>
            {
                [nameof(Accordion.Multiple)] = false
            },
            panelParameters: new Dictionary<string, object?>
            {
                [nameof(AccordionPanel.Expanded)] = true
            },
            panelCount: 2);

        Assert.That(Regex.Matches(markup, "aria-expanded=\"true\"").Count, Is.EqualTo(1), markup);
        Assert.That(Regex.Matches(markup, "aria-expanded=\"false\"").Count, Is.EqualTo(1), markup);
    }

    [Test]
    public async Task PanelMethodsAreIdempotentAndNotifyOnlyForRealTransitions()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        AccordionPanel? panel = null;
        var transitions = new List<bool>();
        var childContent = new RenderFragment(builder =>
        {
            builder.OpenComponent<AccordionPanel>(0);
            builder.AddAttribute(1, nameof(AccordionPanel.Header), "Actions");
            builder.AddAttribute(2, nameof(AccordionPanel.ExpandedChanged), EventCallback.Factory.Create<bool>(this, transitions.Add));
            builder.AddComponentReferenceCapture(3, instance => panel = (AccordionPanel)instance);
            builder.CloseComponent();
        });

        var rootParameters = ParameterView.FromDictionary(new Dictionary<string, object?>
        {
            [nameof(Accordion.ChildContent)] = childContent,
            [nameof(Accordion.HeaderAction)] = AccordionHeaderAction.Toggle
        });

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<Accordion>(rootParameters);
            await root.QuiescenceTask;
        });

        Assert.That(panel, Is.Not.Null);

        await renderer.Dispatcher.InvokeAsync(() =>
        {
            panel.Expand();
            panel.Expand();
            panel.Collapse();
            panel.Collapse();
            panel.Toggle();
        });

        Assert.That(transitions, Is.EqualTo(new[] { true, false, true }));
    }

    [Test]
    public async Task ExpandingAnotherPanelCollapsesThePreviouslyExpandedPanel()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        AccordionPanel? first = null;
        AccordionPanel? second = null;
        var firstTransitions = new List<bool>();
        var secondTransitions = new List<bool>();
        var childContent = new RenderFragment(builder =>
        {
            builder.OpenComponent<AccordionPanel>(0);
            builder.AddAttribute(1, nameof(AccordionPanel.Header), "First");
            builder.AddAttribute(2, nameof(AccordionPanel.ExpandedChanged), EventCallback.Factory.Create<bool>(this, firstTransitions.Add));
            builder.AddComponentReferenceCapture(3, instance => first = (AccordionPanel)instance);
            builder.CloseComponent();

            builder.OpenComponent<AccordionPanel>(4);
            builder.AddAttribute(5, nameof(AccordionPanel.Header), "Second");
            builder.AddAttribute(6, nameof(AccordionPanel.ExpandedChanged), EventCallback.Factory.Create<bool>(this, secondTransitions.Add));
            builder.AddComponentReferenceCapture(7, instance => second = (AccordionPanel)instance);
            builder.CloseComponent();
        });

        var rootParameters = ParameterView.FromDictionary(new Dictionary<string, object?>
        {
            [nameof(Accordion.ChildContent)] = childContent,
            [nameof(Accordion.Multiple)] = false
        });

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<Accordion>(rootParameters);
            await root.QuiescenceTask;
        });

        Assert.That(first, Is.Not.Null);
        Assert.That(second, Is.Not.Null);

        await renderer.Dispatcher.InvokeAsync(() =>
        {
            first.Expand();
            second.Expand();
        });

        Assert.Multiple(() =>
        {
            Assert.That(first!.Expanded, Is.False);
            Assert.That(second!.Expanded, Is.True);
            Assert.That(firstTransitions, Is.EqualTo(new[] { true, false }));
            Assert.That(secondTransitions, Is.EqualTo(new[] { true }));
        });
    }

    [Test]
    public async Task HeadingLevelIsConsumerConfigurableAndClampedToNativeHeadingRange()
    {
        var levelTwo = await RenderAccordionAsync(panelParameters: new Dictionary<string, object?>
        {
            [nameof(AccordionPanel.HeadingLevel)] = 2
        });
        var invalidLevel = await RenderAccordionAsync(panelParameters: new Dictionary<string, object?>
        {
            [nameof(AccordionPanel.HeadingLevel)] = 8
        });

        Assert.Multiple(() =>
        {
            Assert.That(levelTwo, Does.Contain("role=\"heading\" aria-level=\"2\""));
            Assert.That(invalidLevel, Does.Contain("role=\"heading\" aria-level=\"6\""));
        });
    }

    [Test]
    public void DisabledIsAnAdditiveBooleanParameterWithFalseDefault()
    {
        var property = typeof(AccordionPanel).GetProperty(nameof(AccordionPanel.Disabled));
        var panel = new AccordionPanel();

        Assert.Multiple(() =>
        {
            Assert.That(property, Is.Not.Null);
            Assert.That(property!.PropertyType, Is.EqualTo(typeof(bool)));
            Assert.That(property.GetCustomAttribute<ParameterAttribute>(), Is.Not.Null);
            Assert.That(panel.Disabled, Is.False);
        });
    }

    [Test]
    public void AccordionAndPanelExposeOnlyTheAuditedParametersPlusHeadingLevel()
    {
        var accordionParameters = GetOwnParameters(typeof(Accordion));
        var panelParameters = GetOwnParameters(typeof(AccordionPanel));

        Assert.Multiple(() =>
        {
            Assert.That(accordionParameters, Is.EqualTo(new[] { "ChildContent", "HeaderAction", "Multiple" }));
            Assert.That(panelParameters, Is.EqualTo(new[]
            {
                "ChildContent", "CollapsedClasses", "CollapsedHeaderClasses", "DeferredLoading", "Disabled",
                "Expanded", "ExpandedChanged", "ExpandedClasses", "ExpandedHeaderClasses",
                "Header", "HeaderAction", "HeaderIcon", "HeadingLevel", "PanelClasses"
            }));
        });
    }

    private static string[] GetOwnParameters(Type componentType)
    {
        return componentType.GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == componentType &&
                               property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name)
            .ToArray();
    }

    private static RenderFragment TextContent(string text) => builder => builder.AddContent(0, text);

    private static RenderFragment ButtonContent(string text) => builder =>
    {
        builder.OpenElement(0, "button");
        builder.AddAttribute(1, "type", "button");
        builder.AddContent(2, text);
        builder.CloseElement();
    };

    private static RenderFragment Panels(int count, Dictionary<string, object?>? panelParameters)
        => builder =>
        {
            for (var index = 0; index < count; index++)
            {
                builder.OpenComponent<AccordionPanel>(index * 10);
                builder.AddAttribute(index * 10 + 1, nameof(AccordionPanel.Header), $"Section {index + 1}");

                if (panelParameters is not null)
                {
                    foreach (var parameter in panelParameters)
                        builder.AddAttribute(index * 10 + 2, parameter.Key, parameter.Value);
                }

                builder.CloseComponent();
            }
        };

    private static async Task<string> RenderAccordionAsync(
        Dictionary<string, object?>? accordionParameters = null,
        Dictionary<string, object?>? panelParameters = null,
        int panelCount = 1)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var parameters = accordionParameters is null
            ? new Dictionary<string, object?>()
            : new Dictionary<string, object?>(accordionParameters);
        parameters[nameof(Accordion.ChildContent)] = Panels(panelCount, panelParameters);

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Accordion>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromException<TValue>(new NotSupportedException("JavaScript interop is not available in static renderer tests."));

        public ValueTask<TValue> InvokeAsync<TValue>(
            string identifier,
            CancellationToken cancellationToken,
            object?[]? args)
            => ValueTask.FromException<TValue>(new NotSupportedException("JavaScript interop is not available in static renderer tests."));
    }
}
