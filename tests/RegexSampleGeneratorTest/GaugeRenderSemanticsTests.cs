using Bluent.UI.Charts.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class GaugeRenderSemanticsTests
{
    [Test]
    public async Task RendersNamedMeterWithFiniteRangeAndClampedCurrentValue()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Gauge.Min)] = 10d,
            [nameof(Gauge.Max)] = 80d,
            [nameof(Gauge.Value)] = 95d,
            [nameof(Gauge.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "CPU utilization",
                ["data-testid"] = "cpu-gauge",
                ["dir"] = "rtl"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"meter\""));
            Assert.That(markup, Does.Contain("aria-valuemin=\"10\""));
            Assert.That(markup, Does.Contain("aria-valuemax=\"80\""));
            Assert.That(markup, Does.Contain("aria-valuenow=\"80\""));
            Assert.That(markup, Does.Contain("aria-label=\"CPU utilization\""));
            Assert.That(markup, Does.Contain("data-testid=\"cpu-gauge\""));
            Assert.That(markup, Does.Contain("dir=\"rtl\""));
        });
    }

    [Test]
    public async Task ComponentOwnedMeterSemanticsCannotBeOverriddenByUnmatchedAttributes()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Gauge.Min)] = 0d,
            [nameof(Gauge.Max)] = 100d,
            [nameof(Gauge.Value)] = 42d,
            [nameof(Gauge.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["role"] = "img",
                ["aria-valuemin"] = "999",
                ["aria-valuemax"] = "1000",
                ["aria-valuenow"] = "999",
                ["aria-valuetext"] = "stale value",
                ["aria-labelledby"] = "cpu-label"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"meter\""));
            Assert.That(markup, Does.Contain("aria-valuemin=\"0\""));
            Assert.That(markup, Does.Contain("aria-valuemax=\"100\""));
            Assert.That(markup, Does.Contain("aria-valuenow=\"42\""));
            Assert.That(markup, Does.Contain("aria-labelledby=\"cpu-label\""));
            Assert.That(markup, Does.Not.Contain("role=\"img\""));
            Assert.That(markup, Does.Not.Contain("aria-valuemin=\"999\""));
            Assert.That(markup, Does.Not.Contain("aria-valuetext=\"stale value\""));
        });
    }

    [Test]
    public void RejectsNonFiniteMinimum()
    {
        Assert.ThrowsAsync<ArgumentOutOfRangeException>(async () => await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Gauge.Min)] = double.NaN,
            [nameof(Gauge.Max)] = 100d,
            [nameof(Gauge.Value)] = 42d
        }));
    }

    [Test]
    public void RejectsMaximumThatDoesNotExceedMinimum()
    {
        Assert.ThrowsAsync<ArgumentOutOfRangeException>(async () => await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Gauge.Min)] = 10d,
            [nameof(Gauge.Max)] = 10d,
            [nameof(Gauge.Value)] = 42d
        }));
    }

    [Test]
    public void RejectsNonFiniteValue()
    {
        Assert.ThrowsAsync<ArgumentOutOfRangeException>(async () => await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Gauge.Min)] = 0d,
            [nameof(Gauge.Max)] = 100d,
            [nameof(Gauge.Value)] = double.PositiveInfinity
        }));
    }

    [Test]
    public void RejectsNonPositiveRadius()
    {
        Assert.ThrowsAsync<ArgumentOutOfRangeException>(async () => await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Gauge.Min)] = 0d,
            [nameof(Gauge.Max)] = 100d,
            [nameof(Gauge.Value)] = 42d,
            [nameof(Gauge.Radius)] = 0
        }));
    }

    [Test]
    public void RejectsNonFiniteColorThresholdsAndEmptyColors()
    {
        Assert.ThrowsAsync<ArgumentException>(async () => await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Gauge.Colors)] = new Dictionary<double, string>
            {
                [double.NaN] = "#107C10"
            }
        }));

        Assert.ThrowsAsync<ArgumentException>(async () => await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Gauge.Colors)] = new Dictionary<double, string>
            {
                [50] = " "
            }
        }));
    }
    [Test]
    public void RejectsStartAngleThatDoesNotExceedEndAngle()
    {
        Assert.ThrowsAsync<ArgumentOutOfRangeException>(async () => await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Gauge.StartAngle)] = 45,
            [nameof(Gauge.EndAngle)] = 135
        }));
    }

    [Test]
    public void GaugeDoesNotAddConsumerEventsOrNestedPublicTypes()
    {
        var events = typeof(Gauge).GetEvents(System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.Static | System.Reflection.BindingFlags.DeclaredOnly);
        var nestedTypes = typeof(Gauge).GetNestedTypes(System.Reflection.BindingFlags.Public);
        var methods = typeof(Gauge)
            .GetMethods(System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.DeclaredOnly)
            .Where(method => method.DeclaringType == typeof(Gauge) && !method.IsSpecialName)
            .Select(method => method.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(events, Is.Empty);
            Assert.That(nestedTypes, Is.Empty);
            Assert.That(methods, Is.EquivalentTo(new[] { nameof(Gauge.DisposeAsync), nameof(Gauge.GetLabelAsync) }));
            Assert.That(typeof(Gauge).GetMethod(nameof(Gauge.GetLabelAsync))?.GetCustomAttributes(typeof(JSInvokableAttribute), inherit: true), Is.Not.Empty);
        });
    }

    [Test]
    public void RetainsTheExistingDirectPublicParameterContract()
    {
        var parameters = typeof(Gauge)
            .GetProperties(System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttributes(typeof(ParameterAttribute), inherit: true).Length != 0)
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

        Assert.That(parameters, Is.EquivalentTo(new[]
        {
            nameof(Gauge.Colors),
            nameof(Gauge.DisableAnimation),
            nameof(Gauge.DialClass),
            nameof(Gauge.EndAngle),
            nameof(Gauge.FormatValue),
            nameof(Gauge.GaugeClass),
            nameof(Gauge.HideValue),
            nameof(Gauge.Max),
            nameof(Gauge.Min),
            nameof(Gauge.Radius),
            nameof(Gauge.StartAngle),
            nameof(Gauge.Value),
            nameof(Gauge.ValueClass),
            nameof(Gauge.ValueDialClass),
            nameof(Gauge.ViewBox)
        }));
    }

    [Test]
    public void RebuildsTheOwnedSvgForConfigurationChangesAndCleansThemeSubscriptions()
    {
        var root = GetRepositoryRoot();
        var script = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Charts.Scripts", "src", "SvgGauge.ts"));
        var interop = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Charts", "Interops", "GaugeInterop.cs"));
        var component = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Charts", "Components", "Gauge.cs"));

        Assert.Multiple(() =>
        {
            Assert.That(script, Does.Contain("public update(config: GaugeConfig): void"));
            Assert.That(script, Does.Contain("this.clearSvg();"));
            Assert.That(script, Does.Contain("this._container?.replaceChildren();"));
            Assert.That(script, Does.Contain("container?.setAttribute(\"aria-valuetext\", label)"));
            Assert.That(script, Does.Contain("svg.setAttribute(\"aria-hidden\", \"true\")"));
            Assert.That(script, Does.Contain(@"track?.setAttribute(""stroke-width"", ""9"")"));
            Assert.That(script, Does.Contain(@"valueDial?.setAttribute(""stroke-linecap"", ""round"")"));
            Assert.That(script, Does.Contain("this._themeObserver?.disconnect();"));
            Assert.That(script, Does.Contain("mediaQuery.removeEventListener(\"change\", this.refreshTheme)"));
            Assert.That(script, Does.Contain("--colorNeutralStroke2"));
            Assert.That(script, Does.Contain("--colorNeutralForeground1"));
            Assert.That(script, Does.Contain("forced-colors: active"));
            Assert.That(script, Does.Contain("prefers-reduced-motion: reduce"));
            Assert.That(script, Does.Contain("this._showValue = config.showValue ?? true;"));
            Assert.That(script, Does.Contain("if (this._showValue)"));
            Assert.That(script, Does.Contain("if (this.prefersReducedMotion())"));
            Assert.That(script, Does.Contain("private normalizeValue(value: number): number"));
            Assert.That(script, Does.Contain("return Math.min(this._max, Math.max(this._min, value));"));
            Assert.That(script, Does.Contain("CSS.supports(\"stroke\", color)"));
            Assert.That(script, Does.Contain("valueDial.style.stroke = \"Highlight\";"));
            Assert.That(script, Does.Contain("this._gauge?.setValue(this._currentValue);"));
            Assert.That(interop, Does.Contain("UpdateConfigurationAsync"));
            Assert.That(interop, Does.Contain("InvokeVoidAsync(\"update\", config)"));
            Assert.That(component, Does.Contain("ConfigurationsEqual"));
            Assert.That(component, Does.Contain("builder.AddAttribute(sequence++, \"role\", \"meter\")"));
            Assert.That(component, Does.Contain("Math.Clamp(Value, Min, Max)"));
        });
    }

    private static async Task<string> RenderAsync(Dictionary<string, object?> parameters)
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Gauge>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();
        return services.BuildServiceProvider();
    }

    private static string GetRepositoryRoot() =>
        Path.GetFullPath(Path.Combine(TestContext.CurrentContext.TestDirectory, "..", "..", "..", "..", ".."));

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromException<TValue>(new NotSupportedException("Static renderer must not invoke browser interop."));

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromException<TValue>(new NotSupportedException("Static renderer must not invoke browser interop."));
    }
}
