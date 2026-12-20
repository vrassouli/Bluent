using System.Globalization;
using System.Net;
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

public sealed class FileSelectContractTests
{
    [TestCase(0, 0, 1, false)]
    [TestCase(-1, 0, 1, false)]
    [TestCase(1, 0, 1, true)]
    [TestCase(1, 1, 1, true)]
    [TestCase(1, 3, 1, true)]
    [TestCase(1, 0, 2, false)]
    [TestCase(2, 0, 2, true)]
    [TestCase(3, 1, 2, true)]
    [TestCase(3, 2, 1, true)]
    [TestCase(3, 2, 2, false)]
    [TestCase(2, 1, 2, false)]
    [TestCase(2, 0, 3, false)]
    [TestCase(int.MaxValue, int.MaxValue - 1, 1, true)]
    [TestCase(int.MaxValue, int.MaxValue, 1, false)]
    public void Applies_single_and_cumulative_capacity_rules(int maxFiles, int selectedCount, int incomingCount, bool expected)
    {
        Assert.That(FileSelect.CanAcceptBatch(maxFiles, selectedCount, incomingCount), Is.EqualTo(expected));
    }

    [TestCase(3, -1, 1)]
    [TestCase(3, 0, 0)]
    [TestCase(3, 0, -1)]
    public void Rejects_invalid_selection_counts(int maxFiles, int selectedCount, int incomingCount)
    {
        Assert.That(FileSelect.CanAcceptBatch(maxFiles, selectedCount, incomingCount), Is.False);
    }

    [Test]
    public async Task Renders_native_picker_with_chooser_hint_and_single_selection_mode()
    {
        var markup = await RenderAsync(new()
        {
            [nameof(FileSelect.Text)] = "Choose contract",
            [nameof(FileSelect.Accept)] = ".pdf,.docx",
            [nameof(FileSelect.MaxFiles)] = 1
        });
        var input = InputTag(markup);
        var button = Regex.Match(markup, @"<button\b[^>]*>", RegexOptions.IgnoreCase).Value;

        Assert.Multiple(() =>
        {
            Assert.That(input, Is.Not.Empty);
            Assert.That(Attribute(input, "accept"), Is.EqualTo(".pdf,.docx"));
            Assert.That(Attribute(input, "multiple"), Is.Null);
            Assert.That(Attribute(input, "tabindex"), Is.EqualTo("-1"));
            Assert.That(Attribute(input, "aria-hidden"), Is.EqualTo("true"));
            Assert.That(Attribute(button, "aria-label"), Is.EqualTo("Choose contract"));
            Assert.That(markup, Does.Contain("role=\"group\""));
        });
    }

    [Test]
    public async Task Renders_multiple_picker_when_more_than_one_slot_is_available()
    {
        var markup = await RenderAsync(new() { [nameof(FileSelect.MaxFiles)] = 3 });
        var input = InputTag(markup);
        Assert.Multiple(() =>
        {
            Assert.That(input, Is.Not.Empty);
            Assert.That(Attribute(input, "multiple"), Is.Not.Null);
            Assert.That(Attribute(input, "disabled"), Is.Null);
        });
    }

    [Test]
    public async Task Disables_picker_when_capacity_is_zero_or_component_is_disabled()
    {
        var noCapacity = await RenderAsync(new() { [nameof(FileSelect.MaxFiles)] = 0 });
        var disabled = await RenderAsync(new() { [nameof(FileSelect.Disabled)] = true });
        Assert.Multiple(() =>
        {
            Assert.That(Attribute(InputTag(noCapacity), "disabled"), Is.Not.Null);
            Assert.That(Attribute(InputTag(disabled), "disabled"), Is.Not.Null);
        });
    }

    [Test]
    public async Task Keeps_consumer_aria_attributes_on_component_root()
    {
        var markup = await RenderAsync(new()
        {
            [nameof(FileSelect.Class)] = "consumer-file-select",
            [nameof(FileSelect.Style)] = "min-width: 12rem",
            ["id"] = "contract-file-select",
            ["aria-label"] = "Contract attachments",
            ["aria-describedby"] = "attachments-help"
        });
        var root = Regex.Match(markup, @"^<div\b[^>]*>").Value;
        Assert.Multiple(() =>
        {
            Assert.That(Attribute(root, "id"), Is.EqualTo("contract-file-select"));
            Assert.That(Attribute(root, "class"), Does.Contain("consumer-file-select"));
            Assert.That(Attribute(root, "style"), Does.Contain("min-width: 12rem"));
            Assert.That(Attribute(root, "aria-label"), Is.EqualTo("Contract attachments"));
            Assert.That(Attribute(root, "aria-describedby"), Is.EqualTo("attachments-help"));
        });
    }

    [TestCase(".pdf", "pdf.svg")]
    [TestCase(".docx", "docx.svg")]
    [TestCase(".png", "photo.svg")]
    [TestCase(".mp3", "audio.svg")]
    [TestCase(".unknown", "genericfile.svg")]
    public void Resolves_file_type_icon_urls_under_the_application_base_path(string extension, string assetName)
    {
        var navigationManager = new TestNavigationManager();
        var icon = FileSelect.GetIcon(extension);
        var actual = FileSelect.ResolveIconAssetUrl(navigationManager, icon.Regular.Value);

        Assert.That(actual, Is.EqualTo($"https://example.test/Bluent-V3-Demo/_content/Bluent.UI/assets/file-types/{assetName}"));
    }
    [Test]
    public void Retains_inherited_Bluent_component_parameters_and_lifecycle_methods()
    {
        var type = typeof(FileSelect);

        Assert.Multiple(() =>
        {
            foreach (var property in new[]
            {
                "Class",
                "Style",
                "AdditionalAttributes",
                "Id",
                "Tooltip",
                "TooltipContent",
                "TooltipPlacement",
                "TooltipAppearance",
                "DisplayTooltipArrow"
            })
            {
                Assert.That(type.GetProperty(property), Is.Not.Null, $"Missing inherited property: {property}");
            }

            Assert.That(type.GetMethod("SetStateHasChanged"), Is.Not.Null);
            Assert.That(type.GetMethod("DisposeAsync"), Is.Not.Null);
        });
    }

    [Test]
    public async Task Uses_Persian_resources_for_group_and_default_picker_names()
    {
        var originalCulture = CultureInfo.CurrentUICulture;
        try
        {
            CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo("fa-IR");
            var markup = await RenderAsync(new());
            var decodedMarkup = WebUtility.HtmlDecode(markup);
            Assert.That(decodedMarkup, Does.Contain("aria-label=\"انتخاب فایل\""));
            Assert.That(decodedMarkup, Does.Contain("انتخاب فایل‌ها"));
        }
        finally
        {
            CultureInfo.CurrentUICulture = originalCulture;
        }
    }
    private static async Task<string> RenderAsync(Dictionary<string, object?> parameters)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddSingleton<NavigationManager>(new TestNavigationManager());
        services.AddBluentUI();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<FileSelect>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });
        return markup;
    }

    private static string InputTag(string markup) =>
        Regex.Match(markup, @"<input\b[^>]*type=""file""[^>]*>", RegexOptions.IgnoreCase).Value;

    private static string? Attribute(string tag, string name)
    {
        // HTML boolean attributes are serialized without an equals sign by Blazor's HTML renderer.
        var match = Regex.Match(tag, $@"\b{Regex.Escape(name)}(?:=""([^""]*)"")?(?=\s|/?>)", RegexOptions.IgnoreCase);
        return match.Success ? (match.Groups[1].Success ? match.Groups[1].Value : string.Empty) : null;
    }

    private sealed class TestNavigationManager : NavigationManager
    {
        public TestNavigationManager()
        {
            Initialize("https://example.test/Bluent-V3-Demo/", "https://example.test/Bluent-V3-Demo/components/file-selects");
        }

        protected override void NavigateToCore(string uri, bool forceLoad) => Uri = ToAbsoluteUri(uri).ToString();
    }
    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);
    }
}
