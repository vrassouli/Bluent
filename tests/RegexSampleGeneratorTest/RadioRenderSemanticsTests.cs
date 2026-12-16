using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;
using System.Globalization;
using System.Text.RegularExpressions;

namespace RegexSampleGeneratorTest;

public class RadioRenderSemanticsTests
{
    [Test]
    public void RadioExposesOnlyTypedOptionParametersAndInheritsCommonBluentCapabilities()
    {
        var radioType = typeof(Radio<string>);
        var directParameters = radioType.GetProperties()
            .Where(property => property.DeclaringType == radioType &&
                               property.IsDefined(typeof(ParameterAttribute), inherit: true))
            .Select(property => property.Name)
            .OrderBy(name => name)
            .ToArray();

        var inheritedParameterNames = new[]
        {
            "Class", "Style", "AdditionalAttributes", "Tooltip", "TooltipContent",
            "TooltipPlacement", "TooltipAppearance", "DisplayTooltipArrow"
        };
        var inheritedParametersPresent = inheritedParameterNames.All(name =>
        {
            var property = radioType.GetProperty(name);
            return property is not null && property.IsDefined(typeof(ParameterAttribute), inherit: true);
        });

        Assert.Multiple(() =>
        {
            Assert.That(directParameters, Is.EqualTo(new[] { "Label", "Value" }));
            Assert.That(inheritedParametersPresent, Is.True);
            Assert.That(radioType.GetProperty("Id"), Is.Not.Null);
            Assert.That(radioType.GetProperty("Size"), Is.Null);
            Assert.That(radioType.GetProperty("Appearance"), Is.Null);
        });
    }

    [Test]
    public async Task RadioAppliesInheritedWrapperStylingAndPreservesNativeInputAttributes()
    {
        var markup = await RenderRadioAsync(
            value: "Selected",
            label: "Selected option",
            radioAttributes: new Dictionary<string, object>
            {
                ["id"] = "selected-radio",
                ["type"] = "checkbox",
                ["name"] = "attacker-name",
                ["value"] = "attacker-value",
                ["checked"] = false,
                ["tabindex"] = "0",
                ["title"] = "Native input title",
                ["data-testid"] = "radio-option",
                ["aria-describedby"] = "radio-help"
            },
            groupAttributes: new Dictionary<string, object> { ["name"] = "delivery" },
            cssClass: "radio-option-custom",
            style: "margin-inline-start: 8px");

        var input = GetInputTags(markup).Single();
        var inputId = GetAttribute(input, "id");

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"bui-radio-box radio-option-custom\""));
            Assert.That(markup, Does.Contain("style=\"margin-inline-start: 8px\""));
            Assert.That(GetAttribute(input, "id"), Is.EqualTo("selected-radio"));
            Assert.That(GetAttribute(input, "type"), Is.EqualTo("radio"));
            Assert.That(GetAttribute(input, "name"), Is.EqualTo("delivery"));
            Assert.That(GetAttribute(input, "value"), Is.EqualTo("Selected"));
            Assert.That(input, Does.Contain(" checked"));
            Assert.That(GetAttribute(input, "tabindex"), Is.Null);
            Assert.That(GetAttribute(input, "title"), Is.EqualTo("Native input title"));
            Assert.That(GetAttribute(input, "data-testid"), Is.EqualTo("radio-option"));
            Assert.That(GetAttribute(input, "aria-describedby"), Is.EqualTo("radio-help"));
            Assert.That(markup, Does.Contain($"label class=\"indicator\" for=\"{inputId}\""));
            Assert.That(markup, Does.Contain($"label class=\"option-label\" for=\"{inputId}\""));
            Assert.That(markup, Does.Not.Contain("attacker-name"));
            Assert.That(markup, Does.Not.Contain("attacker-value"));
        });
    }

    [Test]
    public async Task RadioSerializesTypedValuesWithInvariantCulture()
    {
        var originalCulture = CultureInfo.CurrentCulture;
        try
        {
            CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("de-DE");
            var markup = await RenderRadioAsync(
                value: 1234.5m,
                label: "One thousand two hundred thirty-four point five");

            Assert.That(GetAttribute(GetInputTags(markup).Single(), "value"), Is.EqualTo("1234.5"));
        }
        finally
        {
            CultureInfo.CurrentCulture = originalCulture;
        }
    }

    private static async Task<string> RenderRadioAsync<TValue>(
        TValue value,
        string label,
        Dictionary<string, object>? radioAttributes = null,
        Dictionary<string, object>? groupAttributes = null,
        string? cssClass = null,
        string? style = null)
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());

        RenderFragment options = builder =>
        {
            builder.OpenComponent<Radio<TValue>>(0);
            builder.AddAttribute(1, nameof(Radio<TValue>.Value), value);
            builder.AddAttribute(2, nameof(Radio<TValue>.Label), label);
            if (cssClass is not null)
                builder.AddAttribute(3, nameof(Radio<TValue>.Class), cssClass);
            if (style is not null)
                builder.AddAttribute(4, nameof(Radio<TValue>.Style), style);
            if (radioAttributes is not null)
                builder.AddAttribute(5, nameof(Radio<TValue>.AdditionalAttributes), radioAttributes);
            builder.CloseComponent();
        };

        var groupParameters = new Dictionary<string, object?>
        {
            [nameof(RadioGroup<TValue>.Value)] = value,
            [nameof(RadioGroup<TValue>.Label)] = "Radio test group",
            [nameof(RadioGroup<TValue>.ChildContent)] = options
        };
        if (groupAttributes is not null)
            groupParameters[nameof(RadioGroup<TValue>.AdditionalAttributes)] = groupAttributes;

        string markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<RadioGroup<TValue>>(
                ParameterView.FromDictionary(groupParameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private static string[] GetInputTags(string markup) =>
        Regex.Matches(markup, "<input\\b[^>]*>", RegexOptions.IgnoreCase)
            .Select(match => match.Value)
            .ToArray();

    private static string? GetAttribute(string tag, string name)
    {
        var match = Regex.Match(tag, $@"\b{Regex.Escape(name)}=""([^""]*)""", RegexOptions.IgnoreCase);
        return match.Success ? match.Groups[1].Value : null;
    }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        return services.BuildServiceProvider();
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
