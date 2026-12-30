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

public sealed class ToolbarRenderSemanticsTests
{
    [Test]
    public async Task HorizontalToolbarHasNamedToolbarSemanticsAndVerticalSeparators()
    {
        var markup = await RenderToolbarAsync(Orientation.Horizontal, new Dictionary<string, object?>
        {
            [nameof(Toolbar.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "Document actions",
                ["data-testid"] = "document-toolbar"
            },
            [nameof(Toolbar.ChildContent)] = Items()
        });

        var toolbar = Regex.Match(markup, @"<div[^>]*role=""toolbar""[^>]*>");
        var separator = Regex.Match(markup, @"<div[^>]*role=""separator""[^>]*>");

        Assert.Multiple(() =>
        {
            Assert.That(toolbar.Success, Is.True, "Toolbar root should expose the toolbar role.");
            Assert.That(toolbar.Value, Does.Contain(@"aria-orientation=""horizontal"""));
            Assert.That(toolbar.Value, Does.Contain(@"aria-label=""Document actions"""));
            Assert.That(toolbar.Value, Does.Contain(@"data-testid=""document-toolbar"""));
            Assert.That(separator.Success, Is.True, "Primary toolbar separators should have a semantic separator role.");
            Assert.That(separator.Value, Does.Contain(@"aria-orientation=""vertical"""));
            Assert.That(markup, Does.Contain("Open"));
            Assert.That(markup, Does.Contain("Save"));
        });
    }

    [Test]
    public async Task VerticalToolbarUsesHorizontalSeparatorSemantics()
    {
        var markup = await RenderToolbarAsync(Orientation.Vertical, new Dictionary<string, object?>
        {
            [nameof(Toolbar.ChildContent)] = Items()
        });

        var toolbar = Regex.Match(markup, @"<div[^>]*role=""toolbar""[^>]*>");
        var separator = Regex.Match(markup, @"<div[^>]*role=""separator""[^>]*>");

        Assert.Multiple(() =>
        {
            Assert.That(toolbar.Success, Is.True);
            Assert.That(toolbar.Value, Does.Contain(@"aria-orientation=""vertical"""));
            Assert.That(separator.Success, Is.True);
            Assert.That(separator.Value, Does.Contain(@"aria-orientation=""horizontal"""));
        });
    }

    [Test]
    public async Task ToolbarButtonDefaultsToMediumButtonSize()
    {
        var markup = await RenderToolbarAsync(Orientation.Horizontal, new Dictionary<string, object?>
        {
            [nameof(Toolbar.ChildContent)] = SingleButton(text: "Save", menuLabel: "Save")
        });

        var buttonClass = Regex.Match(markup, @"<button[^>]*class=""([^""]*bui-toolbar-button[^""]*)""");

        Assert.That(buttonClass.Success, Is.True);
        Assert.That(buttonClass.Groups[1].Value, Does.Not.Match(@"\b(?:small|large)\b"));
        Assert.That(new ToolbarButton().Size, Is.EqualTo(ButtonSize.Medium));
    }
    [TestCase(ButtonSize.Small, "small")]
    [TestCase(ButtonSize.Medium, "medium")]
    [TestCase(ButtonSize.Large, "large")]
    public async Task ToolbarButtonForwardsItsSizeToThePrimaryButton(ButtonSize size, string expectedSize)
    {
        var markup = await RenderToolbarAsync(Orientation.Horizontal, new Dictionary<string, object?>
        {
            [nameof(Toolbar.ChildContent)] = SingleButton(text: "Save", menuLabel: "Save", size: size)
        });

        var buttonClass = Regex.Match(markup, @"<button[^>]*class=""([^""]*bui-toolbar-button[^""]*)""");

        Assert.That(buttonClass.Success, Is.True, "ToolbarButton should render its primary shared Button representation.");
        if (size == ButtonSize.Medium)
            Assert.That(buttonClass.Groups[1].Value, Does.Not.Match(@"\b(?:small|large)\b"), "Medium is the default and should not add a size class.");
        else
            Assert.That(buttonClass.Groups[1].Value, Does.Match($@"\b{expectedSize}\b"));
    }

    [TestCase(ToolbarButtonAppearance.Default, "")]
    [TestCase(ToolbarButtonAppearance.Primary, "primary")]
    [TestCase(ToolbarButtonAppearance.Subtle, "subtle")]
    public async Task ToolbarButtonKeepsAppearanceMappingWhenSizeIsExplicit(ToolbarButtonAppearance appearance, string expectedAppearance)
    {
        var markup = await RenderToolbarAsync(Orientation.Horizontal, new Dictionary<string, object?>
        {
            [nameof(Toolbar.ChildContent)] = SingleButton(
                text: "Save",
                menuLabel: "Save",
                appearance: appearance,
                size: ButtonSize.Large)
        });

        var buttonClass = Regex.Match(markup, @"<button[^>]*class=""([^""]*bui-toolbar-button[^""]*)""");

        Assert.That(buttonClass.Success, Is.True);
        Assert.That(buttonClass.Groups[1].Value, Does.Match(@"\blarge\b"));
        if (string.IsNullOrEmpty(expectedAppearance))
            Assert.That(buttonClass.Groups[1].Value, Does.Not.Match(@"\b(?:primary|subtle)\b"));
        else
            Assert.That(buttonClass.Groups[1].Value, Does.Match($@"\b{expectedAppearance}\b"));
    }

    [Test]
    public async Task ToolbarButtonPreservesDisabledAndPressedStateWhenSizeIsForwarded()
    {
        var markup = await RenderToolbarAsync(Orientation.Horizontal, new Dictionary<string, object?>
        {
            [nameof(Toolbar.ChildContent)] = SingleButton(
                text: "Grid",
                menuLabel: "Grid",
                attributes: new Dictionary<string, object> { ["disabled"] = true },
                toggled: true,
                size: ButtonSize.Small)
        });

        var button = Regex.Match(markup, @"<button[^>]*class=""([^""]*bui-toolbar-button[^""]*)""[^>]*>");

        Assert.Multiple(() =>
        {
            Assert.That(button.Success, Is.True);
            Assert.That(button.Value, Does.Contain("disabled"));
            Assert.That(button.Value, Does.Contain(@"aria-pressed=""true"""));
            Assert.That(button.Groups[1].Value, Does.Match(@"\bsmall\b"));
        });
    }

    [Test]
    public async Task MenuLabelNamesIconOnlyPrimaryButtonWhenNoExplicitAccessibleNameExists()
    {
        var markup = await RenderToolbarAsync(Orientation.Horizontal, new Dictionary<string, object?>
        {
            [nameof(Toolbar.ChildContent)] = SingleButton(text: null, menuLabel: "Undo")
        });

        Assert.That(markup, Does.Match(@"<button[^>]*aria-label=""Undo"""));
    }

    [Test]
    public async Task ExplicitToolbarButtonAccessibleNameTakesPrecedenceOverMenuLabel()
    {
        var markup = await RenderToolbarAsync(Orientation.Horizontal, new Dictionary<string, object?>
        {
            [nameof(Toolbar.ChildContent)] = SingleButton(
                text: null,
                menuLabel: "Undo",
                attributes: new Dictionary<string, object> { ["aria-label"] = "Undo document action" })
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain(@"aria-label=""Undo document action"""));
            Assert.That(markup, Does.Not.Contain(@"aria-label=""Undo"""));
        });
    }

    [Test]
    public async Task ExplicitLabelledByIsPreservedWithoutAddingAnotherAccessibleName()
    {
        var markup = await RenderToolbarAsync(Orientation.Horizontal, new Dictionary<string, object?>
        {
            [nameof(Toolbar.ChildContent)] = SingleButton(
                text: null,
                menuLabel: "Undo",
                attributes: new Dictionary<string, object> { ["aria-labelledby"] = "undo-label" })
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain(@"aria-labelledby=""undo-label"""));
            Assert.That(markup, Does.Not.Contain(@"aria-label=""Undo"""));
        });
    }

    private static RenderFragment SingleButton(
        string? text,
        string? menuLabel,
        Dictionary<string, object>? attributes = null,
        ToolbarButtonAppearance appearance = ToolbarButtonAppearance.Default,
        bool? toggled = null,
        ButtonSize? size = null) => builder =>
    {
        builder.OpenComponent<ToolbarButton>(0);
        if (text is not null)
            builder.AddAttribute(1, nameof(ToolbarButton.Text), text);
        builder.AddAttribute(2, nameof(ToolbarButton.MenuLabel), menuLabel);
        if (attributes is not null)
            builder.AddAttribute(3, nameof(ToolbarButton.AdditionalAttributes), attributes);
        builder.AddAttribute(4, nameof(ToolbarButton.Appearance), appearance);
        if (toggled.HasValue)
            builder.AddAttribute(5, nameof(ToolbarButton.Toggled), toggled);
        if (size.HasValue)
            builder.AddAttribute(6, nameof(ToolbarButton.Size), size.Value);
        builder.CloseComponent();
    };
    [Test]
    public void ToolbarFamilyKeepsItsAuditedPublicParameterSurface()
    {
        Assert.Multiple(() =>
        {
            Assert.That(GetDirectParameters(typeof(Toolbar)), Is.Empty);
            Assert.That(GetDirectParameters(typeof(ToolbarDivider)), Is.Empty);
            Assert.That(GetDirectParameters(typeof(ToolbarButton)), Is.EqualTo(new[]
            {
                "Appearance", "Dropdown", "DropdownPlacement", "Href", "Icon", "MenuLabel",
                "OnClick", "ShowDropdownIndicator", "Size", "Text", "TextClass", "Toggled", "ToggledChanged"
            }));
        });
    }

    private static RenderFragment Items() => builder =>
    {
        builder.OpenComponent<ToolbarButton>(0);
        builder.AddAttribute(1, nameof(ToolbarButton.Text), "Open");
        builder.AddAttribute(2, nameof(ToolbarButton.AdditionalAttributes), new Dictionary<string, object>
        {
            ["aria-label"] = "Open document"
        });
        builder.CloseComponent();

        builder.OpenComponent<ToolbarDivider>(3);
        builder.CloseComponent();

        builder.OpenComponent<ToolbarButton>(4);
        builder.AddAttribute(5, nameof(ToolbarButton.Text), "Save");
        builder.CloseComponent();
    };

    private static string[] GetDirectParameters(Type componentType) =>
        componentType.GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == componentType &&
                               property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name)
            .ToArray();

    private static async Task<string> RenderToolbarAsync(
        Orientation orientation,
        Dictionary<string, object?> additionalParameters)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var parameters = new Dictionary<string, object?>(additionalParameters)
        {
            [nameof(Toolbar.Orientation)] = orientation
        };

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Toolbar>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            ValueTask.FromException<TValue>(new NotSupportedException("Static renderer tests do not invoke JavaScript."));

        public ValueTask<TValue> InvokeAsync<TValue>(
            string identifier,
            CancellationToken cancellationToken,
            object?[]? args) =>
            ValueTask.FromException<TValue>(new NotSupportedException("Static renderer tests do not invoke JavaScript."));
    }
}
