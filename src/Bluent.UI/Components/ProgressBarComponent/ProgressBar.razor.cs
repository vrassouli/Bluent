using System.Globalization;
using Humanizer;
using Microsoft.AspNetCore.Components;
using Bluent.UI.Icons;

namespace Bluent.UI.Components;

public partial class ProgressBar
{
    /// <summary>Progress percentage. Values are clamped to 0–100; NaN is treated as zero.</summary>
    [Parameter] public float Value { get; set; }
    [Parameter] public string? Message { get; set; }
    [Parameter] public IconDefinition? Icon { get; set; }
    [Parameter] public ProgressBarColor Color { get; set; } = ProgressBarColor.Brand;
    [Parameter] public ProgressBarSize Size { get; set; } = ProgressBarSize.Small;
    [Parameter] public bool Indeterminate { get; set; }

    private bool HasMessage => !string.IsNullOrWhiteSpace(Message);
    private string? MessageId => HasMessage ? $"{Id}-message" : null;

    private string? LabelledBy
    {
        get
        {
            if (HasMessage)
                return MessageId;

            if (AdditionalAttributes is null)
                return null;

            foreach (var attribute in AdditionalAttributes)
            {
                if (string.Equals(attribute.Key, "aria-labelledby", StringComparison.OrdinalIgnoreCase))
                    return string.IsNullOrWhiteSpace(attribute.Value?.ToString()) ? null : attribute.Value.ToString();
            }

            return null;
        }
    }

    private float ClampedValue => float.IsNaN(Value) ? 0 : Math.Clamp(Value, 0, 100);
    private string? AriaValueNow => Indeterminate ? null : ClampedValue.ToString(CultureInfo.InvariantCulture);

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-progress-bar";
        if (Indeterminate)
            yield return "indeterminate";
        if (Color != ProgressBarColor.Brand)
            yield return Color.ToString().Kebaberize();
        if (Size != ProgressBarSize.Small)
            yield return Size.ToString().Kebaberize();
    }

    private string? GetBarStyles() => Indeterminate
        ? null
        : $"width: {ClampedValue.ToString(CultureInfo.InvariantCulture)}%";
}
