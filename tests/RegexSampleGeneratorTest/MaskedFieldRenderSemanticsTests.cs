using System.Text.RegularExpressions;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class MaskedFieldRenderSemanticsTests
{
    [Test]
    public async Task Renders_native_text_input_with_formatted_value_and_inherited_field_contract()
    {
        var markup = await RenderMaskedFieldAsync(new Dictionary<string, object?>
        {
            [nameof(MaskedField.Mask)] = @"^09\d{2}-\d{3}-\d{4}$",
            [nameof(MaskedField.Value)] = "09123456789",
            ["id"] = "contact-phone",
            ["aria-label"] = "Contact phone",
            ["aria-describedby"] = "contact-phone-help",
            ["data-qa"] = "masked-phone"
        });

        var input = GetInputTag(markup);
        Assert.Multiple(() =>
        {
            Assert.That(input, Does.Contain("type=\"text\""));
            Assert.That(GetAttribute(input, "id"), Is.EqualTo("contact-phone"));
            Assert.That(GetAttribute(input, "name"), Is.EqualTo("_temp"));
            Assert.That(GetAttribute(input, "value"), Is.EqualTo("0912-345-6789"));
            Assert.That(GetAttribute(input, "aria-label"), Is.EqualTo("Contact phone"));
            Assert.That(GetAttribute(input, "aria-describedby"), Is.EqualTo("contact-phone-help"));
            Assert.That(GetAttribute(input, "data-qa"), Is.EqualTo("masked-phone"));
            Assert.That(markup, Does.Contain("bui-field"));
            Assert.That(markup, Does.Contain("bui-text-field"));
        });
    }

    [Test]
    public async Task Keeps_incomplete_but_valid_prefix_and_inserts_the_next_literal()
    {
        var markup = await RenderMaskedFieldAsync(new Dictionary<string, object?>
        {
            [nameof(MaskedField.Mask)] = @"^\d{3}-\d{2}$",
            [nameof(MaskedField.Value)] = "123"
        });

        Assert.That(GetAttribute(GetInputTag(markup), "value"), Is.EqualTo("123-"));
    }

    [Test]
    public async Task Cascaded_invalid_state_overrides_caller_aria_invalid_false()
    {
        var markup = await RenderWithInvalidCascadeAsync(new Dictionary<string, object?>
        {
            [nameof(MaskedField.Mask)] = @"^\d{3}-\d{2}$",
            ["aria-invalid"] = "false",
            ["aria-label"] = "Account code"
        });

        var input = GetInputTag(markup);
        Assert.Multiple(() =>
        {
            Assert.That(GetAttribute(input, "aria-invalid"), Is.EqualTo("true"));
            Assert.That(Regex.Matches(input, @"\baria-invalid=").Count, Is.EqualTo(1));
            Assert.That(markup, Does.Contain("invalid"));
            Assert.That(markup, Does.Not.Contain(" valid"));
        });
    }

    [Test]
    public async Task Applies_mask_changes_to_the_external_value_without_reusing_old_paths()
    {
        var markup = await RenderMaskedFieldAsync(new Dictionary<string, object?>
        {
            [nameof(MaskedField.Mask)] = @"^\d{2}\.\d{2}$",
            [nameof(MaskedField.Value)] = "1234"
        });

        Assert.That(GetAttribute(GetInputTag(markup), "value"), Is.EqualTo("12.34"));
    }

    private static async Task<string> RenderMaskedFieldAsync(Dictionary<string, object?> parameters) =>
        await RenderAsync<MaskedField>(parameters);

    private static async Task<string> RenderWithInvalidCascadeAsync(Dictionary<string, object?> parameters)
    {
        var child = (RenderFragment)(builder =>
        {
            builder.OpenComponent<MaskedField>(0);
            builder.AddMultipleAttributes(1, parameters.Select(parameter => new KeyValuePair<string, object>(parameter.Key, parameter.Value!)));
            builder.CloseComponent();
        });

        return await RenderAsync<CascadingValue<bool?>>(new Dictionary<string, object?>
        {
            [nameof(CascadingValue<bool?>.Name)] = "BluentFieldInvalid",
            [nameof(CascadingValue<bool?>.Value)] = true,
            [nameof(CascadingValue<bool?>.ChildContent)] = child
        });
    }

    private static async Task<string> RenderAsync<TComponent>(Dictionary<string, object?> parameters)
        where TComponent : IComponent
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<TComponent>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private static string GetInputTag(string markup) =>
        Regex.Match(markup, "<input\\b[^>]*>", RegexOptions.IgnoreCase).Value;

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
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(
            string identifier,
            CancellationToken cancellationToken,
            object?[]? args) => ValueTask.FromResult(default(TValue)!);
    }
}
