using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;
using System.Text.RegularExpressions;

namespace RegexSampleGeneratorTest;

public class SpinnerRenderSemanticsTests
{
    [Test]
    public async Task LabelledSpinnerUsesStatusRoleAndNamesItWithVisibleLabel()
    {
        const string label = "Saving changes";
        var markup = await RenderSpinnerAsync(new Dictionary<string, object?>
        {
            [nameof(Spinner.Label)] = label
        });

        var labelledBy = Regex.Match(markup, @"aria-labelledby=""([^""]+)""");
        var labelId = Regex.Match(markup, @"<span id=""([^""]+)"" class=""label""");

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain(@"role=""status"""));
            Assert.That(labelledBy.Success, Is.True);
            Assert.That(labelId.Success, Is.True);
            Assert.That(labelledBy.Groups[1].Value, Is.EqualTo(labelId.Groups[1].Value));
            Assert.That(markup, Does.Contain(@"dir=""auto"""));
            Assert.That(System.Net.WebUtility.HtmlDecode(markup), Does.Contain(label));
            Assert.That(markup, Does.Not.Contain("<label"));
            Assert.That(markup, Does.Not.Contain("aria-live="));
        });
    }

    [Test]
    public async Task UnlabelledSpinnerIsDecorativeAndDoesNotClaimStatus()
    {
        var markup = await RenderSpinnerAsync(new Dictionary<string, object?>());

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain(@"class=""spinner"" aria-hidden=""true"""));
            Assert.That(markup, Does.Not.Contain(@"role=""status"""));
            Assert.That(markup, Does.Not.Contain("aria-labelledby="));
            Assert.That(markup, Does.Not.Contain("<span id="));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("aria-busy="));
        });
    }

    [Test]
    public async Task EmptyOrWhitespaceLabelDoesNotCreateAnEmptyLiveStatus()
    {
        var empty = await RenderSpinnerAsync(new Dictionary<string, object?>
        {
            [nameof(Spinner.Label)] = string.Empty
        });
        var whitespace = await RenderSpinnerAsync(new Dictionary<string, object?>
        {
            [nameof(Spinner.Label)] = "   "
        });

        Assert.Multiple(() =>
        {
            Assert.That(empty, Does.Not.Contain(@"role=""status"""));
            Assert.That(whitespace, Does.Not.Contain(@"role=""status"""));
            Assert.That(empty, Does.Not.Contain("aria-labelledby="));
            Assert.That(whitespace, Does.Not.Contain("aria-labelledby="));
        });
    }

    [Test]
    public async Task AllExistingLabelPositionsArePreserved()
    {
        var cases = new[]
        {
            (SpinnerLabelPosition.Before, "before"),
            (SpinnerLabelPosition.After, "after"),
            (SpinnerLabelPosition.Above, "above"),
            (SpinnerLabelPosition.Below, (string?)null)
        };

        foreach (var (position, expectedClass) in cases)
        {
            var markup = await RenderSpinnerAsync(new Dictionary<string, object?>
            {
                [nameof(Spinner.Label)] = "Loading",
                [nameof(Spinner.LabelPosition)] = position
            });

            var classes = GetRootClasses(markup);
            Assert.That(classes, Does.Contain("bui-spinner"), position.ToString());
            if (expectedClass is not null)
                Assert.That(classes, Does.Contain(expectedClass), position.ToString());
        }
    }

    [Test]
    public async Task AllExistingSizesAndAppearancesArePreserved()
    {
        var expectedSizes = new Dictionary<SpinnerSize, string?>
        {
            [SpinnerSize.ExtraTiny] = "extra-tiny",
            [SpinnerSize.Tiny] = "tiny",
            [SpinnerSize.ExtraSmall] = "extra-small",
            [SpinnerSize.Small] = "small",
            [SpinnerSize.Medium] = null,
            [SpinnerSize.Large] = "large",
            [SpinnerSize.ExtraLarge] = "extra-large",
            [SpinnerSize.Huge] = "huge"
        };

        foreach (var (size, expectedClass) in expectedSizes)
        {
            var markup = await RenderSpinnerAsync(new Dictionary<string, object?>
            {
                [nameof(Spinner.Size)] = size
            });

            var classes = GetRootClasses(markup);
            Assert.That(classes, Does.Contain("bui-spinner"), size.ToString());
            if (expectedClass is not null)
                Assert.That(classes, Does.Contain(expectedClass), size.ToString());
        }

        var primary = await RenderSpinnerAsync(new Dictionary<string, object?>());
        var inverted = await RenderSpinnerAsync(new Dictionary<string, object?>
        {
            [nameof(Spinner.Appearance)] = SpinnerAppearance.Inverted
        });

        Assert.Multiple(() =>
        {
            Assert.That(GetRootClasses(primary), Does.Contain("bui-spinner"));
            Assert.That(GetRootClasses(primary), Does.Not.Contain("inverted"));
            Assert.That(GetRootClasses(inverted), Does.Contain("inverted"));
        });
    }

    [Test]
    public async Task InheritedAttributesRemainOnTheRoot()
    {
        var markup = await RenderSpinnerAsync(new Dictionary<string, object?>
        {
            [nameof(Spinner.Label)] = "Loading",
            [nameof(Spinner.Class)] = "custom-spinner",
            [nameof(Spinner.Style)] = "margin-inline: 4px",
            [nameof(Spinner.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["data-testid"] = "spinner-test",
                ["title"] = "Loading data"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("custom-spinner"));
            Assert.That(markup, Does.Contain(@"style=""margin-inline: 4px"""));
            Assert.That(markup, Does.Contain(@"data-testid=""spinner-test"""));
            Assert.That(markup, Does.Contain(@"title=""Loading data"""));
        });
    }

    private static string[] GetRootClasses(string markup)
    {
        var match = Regex.Match(markup, @"<div id=""[^""]+"" class=""([^""]+)""");
        Assert.That(match.Success, Is.True, "Spinner root was not rendered.");
        return match.Groups[1].Value.Split(' ', StringSplitOptions.RemoveEmptyEntries);
    }
    private static async Task<string> RenderSpinnerAsync(Dictionary<string, object?> parameters)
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
            var component = await renderer.RenderComponentAsync<Spinner>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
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
