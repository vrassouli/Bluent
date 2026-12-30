using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

/// <summary>
/// Arranges child content in a horizontal or vertical flex layout.
/// </summary>
public partial class Stack
{
    /// <summary>Gets or sets the content arranged by this stack.</summary>
    [Parameter] public RenderFragment? ChildContent { get; set; }

    /// <summary>Gets or sets the layout direction. Defaults to horizontal.</summary>
    [Parameter] public Orientation Orientation { get; set; } = Orientation.Horizontal;

    /// <summary>Gets or sets alignment along the physical horizontal axis.</summary>
    [Parameter] public StackAlignment HorizontalAlignment { get; set; } = StackAlignment.Stretch;

    /// <summary>Gets or sets alignment along the physical vertical axis.</summary>
    [Parameter] public StackAlignment VerticalAlignment { get; set; } = StackAlignment.Stretch;

    /// <summary>Gets or sets whether the stack grows to fill available space.</summary>
    [Parameter] public bool Fill { get; set; }

    /// <summary>Gets or sets whether items wrap when they exceed the main-axis space.</summary>
    [Parameter] public bool Wrap { get; set; }

    /// <summary>Gets or sets whether item order is explicitly reversed.</summary>
    [Parameter] public bool Reverse { get; set; }

    /// <summary>Gets or sets the overflow behavior of the stack container.</summary>
    [Parameter] public StackOverflow Overflow { get; set; } = StackOverflow.Default;

    /// <summary>
    /// Gets or sets the horizontal space between columns. Accepts a CSS length or a CSS variable,
    /// such as <c>var(--spacingHorizontalM)</c>. When null, existing class/style gap rules apply.
    /// </summary>
    [Parameter] public string? HorizontalGap { get; set; }

    /// <summary>
    /// Gets or sets the vertical space between rows. Accepts a CSS length or a CSS variable,
    /// such as <c>var(--spacingVerticalM)</c>. When null, existing class/style gap rules apply.
    /// </summary>
    [Parameter] public string? VerticalGap { get; set; }

    private Dictionary<string, object>? GetRootAttributes()
    {
        var hasTooltip = TooltipContent is not null || !string.IsNullOrEmpty(Tooltip);
        var hasExplicitTabIndex = AdditionalAttributes?.Keys.Any(
            key => string.Equals(key, "tabindex", StringComparison.OrdinalIgnoreCase)) == true;

        if (!hasTooltip || hasExplicitTabIndex)
            return AdditionalAttributes;

        // The inherited tooltip service listens for focus as well as pointer entry.
        // A generic layout root needs a sequential tab stop only when it owns a tooltip.
        var attributes = AdditionalAttributes is null
            ? new Dictionary<string, object>()
            : new Dictionary<string, object>(AdditionalAttributes);

        attributes["tabindex"] = 0;
        return attributes;
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-stack";
        yield return "d-flex";

        if (Orientation == Orientation.Horizontal)
        {
            yield return Reverse ? "flex-row-reverse" : "flex-row";

            if (HorizontalAlignment != StackAlignment.Stretch)
                yield return $"justify-content-{HorizontalAlignment.ToString().ToLowerInvariant()}";

            if (VerticalAlignment != StackAlignment.Stretch)
                yield return $"align-items-{VerticalAlignment.ToString().ToLowerInvariant()}";
        }
        else
        {
            yield return Reverse ? "flex-column-reverse" : "flex-column";

            if (VerticalAlignment != StackAlignment.Stretch)
                yield return $"justify-content-{VerticalAlignment.ToString().ToLowerInvariant()}";

            if (HorizontalAlignment != StackAlignment.Stretch)
                yield return $"align-items-{HorizontalAlignment.ToString().ToLowerInvariant()}";
        }

        if (Fill)
            yield return "flex-fill";

        if (Wrap)
            yield return "flex-wrap";

        if (Overflow != StackOverflow.Default)
            yield return $"overflow-{Overflow.ToString().ToLowerInvariant()}";
    }

    protected override IEnumerable<(string key, string value)> GetStyles()
    {
        foreach (var style in base.GetStyles())
            yield return style;

        if (!string.IsNullOrWhiteSpace(HorizontalGap))
            yield return ("column-gap", HorizontalGap.Trim());

        if (!string.IsNullOrWhiteSpace(VerticalGap))
            yield return ("row-gap", VerticalGap.Trim());
    }
}
