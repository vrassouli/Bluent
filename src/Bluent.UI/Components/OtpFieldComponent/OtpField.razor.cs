using System.Diagnostics.CodeAnalysis;
using System.Globalization;
using Bluent.UI.Components.OtpFieldComponent.Resources;
using Bluent.UI.Extensions;
using Bluent.UI.Interops;
using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.Localization;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public partial class OtpField : IAsyncDisposable
{
    private static readonly HashSet<string> GroupOrInputForwardedAttributes = new(StringComparer.OrdinalIgnoreCase)
    {
        "class",
        "disabled",
        "aria-label",
        "aria-labelledby",
        "aria-describedby",
        "aria-invalid"
    };

    private OptFieldInterop? _interop;
    private bool _disposed;
    private int _syncedLength;
    private bool _syncedAutoSubmit;
    private string? _syncedBindValueEvent;
    private bool _syncedDisabled;

    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;
    [Inject] private IStringLocalizer<OtpFieldResources> Localizer { get; set; } = default!;

    [CascadingParameter(Name = "BluentFieldInvalid")]
    private bool? FieldInvalid { get; set; }

    [Parameter] public int Length { get; set; } = 4;
    [Parameter] public bool Password { get; set; }
    [Parameter] public bool AutoSubmit { get; set; }

    internal int EffectiveLength => Math.Max(1, Length);

    private string HostId => $"otp{Id}";
    private string HiddenInputId => $"hidden{Id}";

    private string EffectiveBindValueEvent =>
        string.Equals(BindValueEvent, "oninput", StringComparison.OrdinalIgnoreCase)
            ? "oninput"
            : "onchange";

    private bool IsOtpDisabled
    {
        get
        {
            if (IsDisabled)
                return true;

            if (AdditionalAttributes is null)
                return false;

            foreach (var attribute in AdditionalAttributes)
            {
                if (!string.Equals(attribute.Key, "disabled", StringComparison.OrdinalIgnoreCase))
                    continue;

                return attribute.Value switch
                {
                    bool b => b,
                    string s => string.IsNullOrEmpty(s) ||
                                string.Equals(s, "disabled", StringComparison.OrdinalIgnoreCase) ||
                                string.Equals(s, "true", StringComparison.OrdinalIgnoreCase),
                    null => false,
                    _ => true
                };
            }

            return false;
        }
    }

    private bool FieldInvalidFromCascade => FieldInvalid is true;

    private bool HasNativeInvalidAttribute()
    {
        if (AdditionalAttributes is null)
            return false;

        foreach (var attribute in AdditionalAttributes)
        {
            if (!string.Equals(attribute.Key, "aria-invalid", StringComparison.OrdinalIgnoreCase))
                continue;

            return attribute.Value switch
            {
                bool value => value,
                string value when string.Equals(value, "false", StringComparison.OrdinalIgnoreCase) => false,
                null => false,
                _ => true
            };
        }

        return false;
    }

    private bool IsFieldInvalid =>
        FieldInvalidFromCascade ||
        EditContext?.GetValidationMessages(FieldIdentifier).Any() == true ||
        HasNativeInvalidAttribute();

    internal static string NormalizeDigits(string? value, int effectiveLength)
    {
        if (string.IsNullOrEmpty(value))
            return string.Empty;

        var normalized = value.ToAsciiDigits().ToDigits();
        var maxLen = Math.Max(1, effectiveLength);
        return normalized.Length > maxLen ? normalized[..maxLen] : normalized;
    }

    private string[] Digits
    {
        get
        {
            var effectiveLength = EffectiveLength;
            var normalized = NormalizeDigits(CurrentValue, effectiveLength);
            var result = new string[effectiveLength];

            for (var i = 0; i < effectiveLength; i++)
            {
                result[i] = i < normalized.Length
                    ? normalized[i].ToString(CultureInfo.InvariantCulture)
                    : string.Empty;
            }

            return result;
        }
    }

    protected override void OnParametersSet()
    {
        if (!string.Equals(BindValueEvent, "oninput", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(BindValueEvent, "onchange", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException($"{nameof(BindValueEvent)} supports only 'oninput' and 'onchange'.");
        }

        base.OnParametersSet();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (_disposed)
            return;

        var effectiveLength = EffectiveLength;
        var bindEvent = EffectiveBindValueEvent;
        var isDisabled = IsOtpDisabled;

        if (firstRender)
        {
            _interop = new OptFieldInterop(JsRuntime);
            await _interop.InitializeAsync(HostId);
            _syncedLength = effectiveLength;
            _syncedAutoSubmit = AutoSubmit;
            _syncedBindValueEvent = bindEvent;
            _syncedDisabled = isDisabled;
        }
        else if (_interop is not null &&
                 (_syncedLength != effectiveLength ||
                  _syncedAutoSubmit != AutoSubmit ||
                  !string.Equals(_syncedBindValueEvent, bindEvent, StringComparison.Ordinal) ||
                  _syncedDisabled != isDisabled))
        {
            _syncedLength = effectiveLength;
            _syncedAutoSubmit = AutoSubmit;
            _syncedBindValueEvent = bindEvent;
            _syncedDisabled = isDisabled;
            await _interop.SyncAsync();
        }

        await base.OnAfterRenderAsync(firstRender);
    }

    public async ValueTask DisposeAsync()
    {
        if (_disposed)
            return;

        _disposed = true;
        if (_interop is not null)
        {
            await _interop.DisposeAsync();
            _interop = null;
        }
    }

    protected override IEnumerable<string> GetClasses()
    {
        foreach (var cls in base.GetClasses())
            yield return cls;

        yield return "bui-otp-field";

        if (IsOtpDisabled && !IsDisabled)
            yield return "disabled";
    }

    private string GetOtpFieldComponentClass()
    {
        var classes = GetComponentClass()
            .Split(' ', StringSplitOptions.RemoveEmptyEntries)
            .Where(value => !IsFieldInvalid ||
                            !string.Equals(value, "valid", StringComparison.OrdinalIgnoreCase))
            .Distinct(StringComparer.Ordinal)
            .ToList();

        if (IsFieldInvalid && !classes.Contains("invalid", StringComparer.Ordinal))
            classes.Add("invalid");

        return string.Join(' ', classes);
    }

    private Dictionary<string, object>? GetWrapperAttributes()
    {
        if (AdditionalAttributes is null)
            return null;

        var filtered = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase);
        foreach (var attribute in AdditionalAttributes)
        {
            if (GroupOrInputForwardedAttributes.Contains(attribute.Key))
                continue;

            filtered[attribute.Key] = attribute.Value;
        }

        return filtered.Count > 0 ? filtered : null;
    }

    private string? GetAdditionalStringAttribute(string name)
    {
        if (AdditionalAttributes is null)
            return null;

        foreach (var attribute in AdditionalAttributes)
        {
            if (!string.Equals(attribute.Key, name, StringComparison.OrdinalIgnoreCase))
                continue;

            var str = attribute.Value?.ToString();
            return string.IsNullOrWhiteSpace(str) ? null : str;
        }

        return null;
    }

    private string? GetGroupAriaLabelledBy() => GetAdditionalStringAttribute("aria-labelledby");

    private string? GetAriaDescribedBy() => GetAdditionalStringAttribute("aria-describedby");

    private string? GetGroupAriaLabel()
    {
        var callerLabel = GetAdditionalStringAttribute("aria-label");
        if (callerLabel is not null)
            return callerLabel;

        if (GetGroupAriaLabelledBy() is not null)
            return null;

        return Localizer["GroupLabel"].Value;
    }

    private string GetDigitAriaLabel(int index, int effectiveLength) =>
        Localizer["DigitLabel", index + 1, effectiveLength].Value;

    protected override bool TryParseValueFromString(
        string? value,
        [MaybeNullWhen(false)] out string? result,
        [NotNullWhen(false)] out string? validationErrorMessage)
    {
        result = value is null ? null : NormalizeDigits(value, EffectiveLength);
        validationErrorMessage = null;
        return true;
    }
}
