using System.Globalization;
using System.Text.RegularExpressions;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Bluent.UI.Icons;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace RegexSampleGeneratorTest;

[NonParallelizable]
public class ProgressBarTests
{
    [Test]
    public async Task DeterminateProgressExposesAccessibleRangeAndVisibleName()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ProgressBar.Value)] = 42.5f,
            [nameof(ProgressBar.Message)] = "Uploading project files"
        });
        var root = Regex.Match(markup, @"<div id=""([^""]+)"" class=""([^""]+)""[^>]*role=""progressbar""");
        Assert.That(root.Success, Is.True);
        var messageId = $"{root.Groups[1].Value}-message";
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain(@"aria-valuemin=""0"""));
            Assert.That(markup, Does.Contain(@"aria-valuemax=""100"""));
            Assert.That(markup, Does.Contain(@"aria-valuenow=""42.5"""));
            Assert.That(markup, Does.Contain($@"aria-labelledby=""{messageId}"""));
            Assert.That(markup, Does.Contain($@"id=""{messageId}"" class=""message"" dir=""auto"">Uploading project files"));
            Assert.That(markup, Does.Contain("width: 42.5%"));
            Assert.That(markup, Does.Not.Contain("tabindex="));
        });
    }

    [Test]
    public async Task IndeterminateOmitsValueAndPreservesConsumerAccessibleName()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ProgressBar.Indeterminate)] = true,
            [nameof(ProgressBar.Value)] = 73f,
            [nameof(ProgressBar.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "Preparing report",
                ["aria-valuenow"] = "73"
            }
        });
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain(@"role=""progressbar"""));
            Assert.That(markup, Does.Contain(@"aria-label=""Preparing report"""));
            Assert.That(GetRootClasses(markup), Does.Contain("indeterminate"));
            Assert.That(markup, Does.Not.Contain("aria-valuenow="));
            Assert.That(markup, Does.Not.Contain("width:"));
            Assert.That(markup, Does.Not.Contain("tabindex="));
        });
    }

    [Test]
    public async Task ConsumerLabelledByIsRetainedWithoutVisibleMessage()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ProgressBar.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-labelledby"] = "upload-heading"
            }
        });
        Assert.That(markup, Does.Contain(@"aria-labelledby=""upload-heading"""));
        Assert.That(markup, Does.Not.Contain("message-bar"));
    }

    [Test]
    public async Task VisibleMessageTakesPrecedenceOverConsumerLabelledBy()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ProgressBar.Message)] = "Downloading archive",
            [nameof(ProgressBar.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-labelledby"] = "external-label"
            }
        });
        var rootId = Regex.Match(markup, @"<div id=""([^""]+)""");
        Assert.That(rootId.Success, Is.True);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain($@"aria-labelledby=""{rootId.Groups[1].Value}-message"""));
            Assert.That(markup, Does.Not.Contain(@"aria-labelledby=""external-label"""));
        });
    }

    [Test]
    public async Task WhitespaceMessageIsOmittedAndConsumerLabelNamesTheBar()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ProgressBar.Message)] = "   ",
            [nameof(ProgressBar.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "Database synchronization"
            }
        });
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain(@"aria-label=""Database synchronization"""));
            Assert.That(markup, Does.Not.Contain("message-bar"));
            Assert.That(markup, Does.Not.Contain("aria-labelledby="));
        });
    }

    [TestCase(-5f, "0", "width: 0%")]
    [TestCase(0f, "0", "width: 0%")]
    [TestCase(42.5f, "42.5", "width: 42.5%")]
    [TestCase(100f, "100", "width: 100%")]
    [TestCase(125f, "100", "width: 100%")]
    [TestCase(float.NaN, "0", "width: 0%")]
    [TestCase(float.PositiveInfinity, "100", "width: 100%")]
    [TestCase(float.NegativeInfinity, "0", "width: 0%")]
    public async Task ValuesAreClampedForVisualAndAccessibleOutput(float value, string expectedValue, string expectedWidth)
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ProgressBar.Value)] = value,
            [nameof(ProgressBar.AdditionalAttributes)] = new Dictionary<string, object> { ["aria-label"] = "Transfer progress" }
        });
        Assert.That(markup, Does.Contain($@"aria-valuenow=""{expectedValue}"""));
        Assert.That(markup, Does.Contain(expectedWidth));
    }

    [Test]
    public async Task IconIsDecorativeWhenMessageNamesProgress()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ProgressBar.Message)] = "Upload complete",
            [nameof(ProgressBar.Icon)] = IconDefinition.FromCss("icon-checkmark-regular")
        });
        Assert.That(markup, Does.Contain(@"aria-hidden=""true"""));
    }

    [Test]
    public async Task ExistingColorsAndSizesRemainAvailable()
    {
        foreach (var (color, expectedClass) in new[]
        {
            (ProgressBarColor.Brand, "bui-progress-bar"),
            (ProgressBarColor.Success, "success"),
            (ProgressBarColor.Warning, "warning"),
            (ProgressBarColor.Error, "error")
        })
        {
            var markup = await RenderAsync(new Dictionary<string, object?> { [nameof(ProgressBar.Color)] = color });
            Assert.That(GetRootClasses(markup), Does.Contain(expectedClass), color.ToString());
        }
        var small = await RenderAsync(new Dictionary<string, object?> { [nameof(ProgressBar.Size)] = ProgressBarSize.Small });
        var large = await RenderAsync(new Dictionary<string, object?> { [nameof(ProgressBar.Size)] = ProgressBarSize.Large });
        Assert.That(GetRootClasses(small), Does.Not.Contain("large"));
        Assert.That(GetRootClasses(large), Does.Contain("large"));
    }

    [Test]
    public async Task InheritedAttributesAndCustomIdRemainOnRoot()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ProgressBar.Message)] = "Processing",
            [nameof(ProgressBar.Class)] = "custom-progress",
            [nameof(ProgressBar.Style)] = "margin-inline: 4px",
            [nameof(ProgressBar.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "order-progress",
                ["data-testid"] = "progressbar-test",
                ["title"] = "Order progress",
                ["aria-label"] = "Order progress"
            }
        });
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain(@"id=""order-progress"""));
            Assert.That(markup, Does.Contain(@"id=""order-progress-message"""));
            Assert.That(markup, Does.Contain("custom-progress"));
            Assert.That(markup, Does.Contain(@"style=""margin-inline: 4px"""));
            Assert.That(markup, Does.Contain(@"data-testid=""progressbar-test"""));
            Assert.That(markup, Does.Contain(@"title=""Order progress"""));
        });
    }

    [Test]
    public async Task ValuesUseInvariantCultureForCssAndAria()
    {
        var originalCulture = CultureInfo.CurrentCulture;
        var originalUiCulture = CultureInfo.CurrentUICulture;
        try
        {
            CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("fa-IR");
            CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo("fa-IR");
            var markup = await RenderAsync(new Dictionary<string, object?>
            {
                [nameof(ProgressBar.Value)] = 83.95448f,
                [nameof(ProgressBar.AdditionalAttributes)] = new Dictionary<string, object> { ["aria-label"] = "Upload progress" }
            });
            Assert.Multiple(() =>
            {
                Assert.That(markup, Does.Contain("width: 83.95448%"));
                Assert.That(markup, Does.Contain(@"aria-valuenow=""83.95448"""));
                Assert.That(markup, Does.Not.Contain("83٫95448"));
            });
        }
        finally
        {
            CultureInfo.CurrentCulture = originalCulture;
            CultureInfo.CurrentUICulture = originalUiCulture;
        }
    }

    private static string[] GetRootClasses(string markup)
    {
        var match = Regex.Match(markup, @"^<div\b[^>]*\bclass=""([^""]+)""");
        Assert.That(match.Success, Is.True);
        return match.Groups[1].Value.Split(' ', StringSplitOptions.RemoveEmptyEntries);
    }

    private static async Task<string> RenderAsync(Dictionary<string, object?> parameters)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddBluentUI();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<ProgressBar>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });
        return markup;
    }
}
