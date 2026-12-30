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

public sealed class OtpFieldRenderSemanticsTests
{
    [TestCase(0, 1)]
    [TestCase(-3, 1)]
    [TestCase(4, 4)]
    [TestCase(6, 6)]
    [TestCase(8, 8)]
    public async Task Normalizes_effective_length_consistently_across_cells_data_and_aria(int length, int expected)
    {
        var markup = await RenderOtpFieldAsync(new Dictionary<string, object?>
        {
            [nameof(OtpField.Length)] = length
        }, CultureInfo.InvariantCulture);

        var cellInputs = GetCellInputs(markup);
        Assert.Multiple(() =>
        {
            Assert.That(cellInputs, Has.Count.EqualTo(expected));
            Assert.That(markup, Does.Contain($"data-otp-length=\"{expected}\""));
            Assert.That(markup, Does.Contain("data-otp-managed=\"blazor\""));
            Assert.That(GetAttribute(cellInputs[0], "aria-label"), Is.EqualTo($"Digit 1 of {expected}"));
            Assert.That(GetAttribute(cellInputs[^1], "aria-label"), Is.EqualTo($"Digit {expected} of {expected}"));
        });
    }

    [Test]
    public async Task Preserves_leading_zeros_and_normalizes_persian_and_arabic_indic_digits()
    {
        var markup = await RenderOtpFieldAsync(new Dictionary<string, object?>
        {
            [nameof(OtpField.Length)] = 6,
            [nameof(OtpField.Value)] = "۰9-٤a٢ 1"
        }, CultureInfo.InvariantCulture);

        var cellInputs = GetCellInputs(markup);
        var renderedDigits = cellInputs.Select(i => GetAttribute(i, "value")).ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(OtpField.NormalizeDigits("۰9-٤a٢ 1", 6), Is.EqualTo("09421"));
            Assert.That(OtpField.NormalizeDigits("0042", 4), Is.EqualTo("0042"));
            Assert.That(renderedDigits, Is.EqualTo(new[] { "0", "9", "4", "2", "1", "" }));
        });
    }

    [Test]
    public async Task Localizes_group_and_digit_aria_labels_for_persian_culture()
    {
        var markup = await RenderOtpFieldAsync(new Dictionary<string, object?>
        {
            [nameof(OtpField.Length)] = 4
        }, new CultureInfo("fa-IR"));

        var groupTag = GetGroupTag(markup);
        var cellInputs = GetCellInputs(markup);

        Assert.Multiple(() =>
        {
            Assert.That(GetAttribute(groupTag, "aria-label"), Is.EqualTo("کد تأیید"));
            Assert.That(GetAttribute(cellInputs[0], "aria-label"), Is.EqualTo("رقم 1 از 4"));
            Assert.That(GetAttribute(cellInputs[3], "aria-label"), Is.EqualTo("رقم 4 از 4"));
        });
    }

    [Test]
    public async Task Respects_caller_provided_aria_label_and_aria_labelledby()
    {
        var withLabel = await RenderOtpFieldAsync(new Dictionary<string, object?>
        {
            ["aria-label"] = "Two-factor code",
            ["aria-describedby"] = "otp-help"
        }, CultureInfo.InvariantCulture);

        var withLabelledBy = await RenderOtpFieldAsync(new Dictionary<string, object?>
        {
            ["aria-labelledby"] = "otp-heading"
        }, CultureInfo.InvariantCulture);

        var group1 = GetGroupTag(withLabel);
        var group2 = GetGroupTag(withLabelledBy);

        Assert.Multiple(() =>
        {
            Assert.That(GetAttribute(group1, "aria-label"), Is.EqualTo("Two-factor code"));
            Assert.That(GetAttribute(group1, "aria-describedby"), Is.EqualTo("otp-help"));
            Assert.That(GetAttribute(group2, "aria-labelledby"), Is.EqualTo("otp-heading"));
            Assert.That(GetAttribute(group2, "aria-label"), Is.Null);
        });
    }

    [Test]
    public async Task Emits_class_once_inherits_field_size_and_forwards_disabled_to_cell_inputs()
    {
        var markup = await RenderOtpFieldAsync(new Dictionary<string, object?>
        {
            [nameof(OtpField.Class)] = "custom-otp",
            [nameof(OtpField.Style)] = "margin-block: 0.75rem;",
            [nameof(OtpField.Size)] = FieldSize.Small,
            [nameof(OtpField.Password)] = true,
            [nameof(OtpField.AutoSubmit)] = true,
            ["disabled"] = true
        }, CultureInfo.InvariantCulture);

        var outerTag = Regex.Match(markup, @"^<div\b[^>]*>", RegexOptions.IgnoreCase).Value;
        var groupTag = GetGroupTag(markup);
        var cellInputs = GetCellInputs(markup);

        Assert.Multiple(() =>
        {
            Assert.That(Regex.Matches(markup, @"\bcustom-otp\b").Count, Is.EqualTo(1));
            Assert.That(GetAttribute(outerTag, "class"), Does.Contain("bui-field"));
            Assert.That(GetAttribute(outerTag, "class"), Does.Contain("bui-otp-field"));
            Assert.That(GetAttribute(outerTag, "class"), Does.Contain("small"));
            Assert.That(GetAttribute(outerTag, "class"), Does.Contain("disabled"));
            Assert.That(GetAttribute(outerTag, "style"), Does.Contain("margin-block: 0.75rem"));
            Assert.That(outerTag, Does.Not.Contain("disabled="));
            Assert.That(GetAttribute(groupTag, "data-otp-auto-submit"), Is.EqualTo("true"));
            Assert.That(cellInputs.All(i => i.Contains("type=\"password\"", StringComparison.Ordinal)), Is.True);
            Assert.That(cellInputs.All(i => Regex.IsMatch(i, @"\bdisabled\b")), Is.True);
        });
    }

    [Test]
    public async Task Cascaded_invalid_state_marks_wrapper_group_and_cell_inputs_invalid()
    {
        var markup = await RenderWithInvalidCascadeAsync(new Dictionary<string, object?>
        {
            [nameof(OtpField.Length)] = 4
        });

        var outerTag = Regex.Match(markup, @"^<div\b[^>]*>", RegexOptions.IgnoreCase).Value;
        var groupTag = GetGroupTag(markup);
        var cellInputs = GetCellInputs(markup);

        Assert.Multiple(() =>
        {
            Assert.That(GetAttribute(outerTag, "class"), Does.Contain("invalid"));
            Assert.That(GetAttribute(outerTag, "class"), Does.Not.Contain(" valid"));
            Assert.That(GetAttribute(groupTag, "aria-invalid"), Is.EqualTo("true"));
            Assert.That(cellInputs.All(i => GetAttribute(i, "aria-invalid") == "true"), Is.True);
        });
    }

    [Test]
    public void Rejects_unsupported_bind_value_event()
    {
        Assert.ThrowsAsync<InvalidOperationException>(async () =>
            await RenderOtpFieldAsync(new Dictionary<string, object?>
            {
                [nameof(OtpField.BindValueEvent)] = "onblur"
            }, CultureInfo.InvariantCulture));
    }

    private static async Task<string> RenderOtpFieldAsync(Dictionary<string, object?> parameters, CultureInfo culture)
    {
        var prevCulture = CultureInfo.CurrentCulture;
        var prevUiCulture = CultureInfo.CurrentUICulture;
        try
        {
            CultureInfo.CurrentCulture = culture;
            CultureInfo.CurrentUICulture = culture;
            return await RenderAsync<OtpField>(parameters);
        }
        finally
        {
            CultureInfo.CurrentCulture = prevCulture;
            CultureInfo.CurrentUICulture = prevUiCulture;
        }
    }

    private static async Task<string> RenderWithInvalidCascadeAsync(Dictionary<string, object?> parameters)
    {
        var child = (RenderFragment)(builder =>
        {
            builder.OpenComponent<OtpField>(0);
            builder.AddMultipleAttributes(1, parameters.Select(p => new KeyValuePair<string, object>(p.Key, p.Value!)));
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

    private static string GetGroupTag(string markup) =>
        Regex.Match(markup, "<div\\b[^>]*role=\"group\"[^>]*>", RegexOptions.IgnoreCase).Value;

    private static List<string> GetCellInputs(string markup) =>
        Regex.Matches(markup, "<input\\b[^>]*class=\"otp-cell-input\"[^>]*>", RegexOptions.IgnoreCase)
            .Select(m => m.Value)
            .ToList();

    private static string? GetAttribute(string tag, string name)
    {
        var match = Regex.Match(tag, $@"\b{Regex.Escape(name)}=""([^""]*)""", RegexOptions.IgnoreCase);
        return match.Success ? WebUtility.HtmlDecode(match.Groups[1].Value) : null;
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
