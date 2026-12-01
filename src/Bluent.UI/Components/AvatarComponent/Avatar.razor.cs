using Humanizer;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using System.Text;

namespace Bluent.UI.Components;

public partial class Avatar
{
    private string? _imageSourceForState;
    private bool _imageFailed;

    [Parameter] public string? Initials { get; set; }
    [Parameter] public string? Name { get; set; }
    [Parameter] public string? ImageSource { get; set; }
    [Parameter] public IconDefinition? Icon { get; set; }

    /// <summary>
    /// Gets or sets the separator inserted between the displayed initials.
    /// This correctly spelled parameter takes precedence over the legacy alias.
    /// </summary>
    [Parameter] public string? InitialsSeparator { get; set; }

    /// <summary>
    /// Gets or sets the legacy, misspelled initials separator.
    /// Use <see cref="InitialsSeparator"/> for new code.
    /// </summary>
    [Obsolete("Use InitialsSeparator instead.")]
    [Parameter] public string? InitialsSeperator { get; set; }

    [Parameter] public bool AutoColor { get; set; }
    [Parameter] public EventCallback OnClick { get; set; }
    [Parameter] public AvatarSize Size { get; set; } = AvatarSize.Size32;
    [Parameter] public AvatarShape Shape { get; set; } = AvatarShape.Circle;
    [Parameter] public ColorPalette? Color { get; set; }
    [CascadingParameter] public Popover? Popover { get; set; }

    private bool IsInteractive => OnClick.HasDelegate || Popover is not null;
    private bool HasTooltip => TooltipContent is not null || !string.IsNullOrEmpty(Tooltip);
    private bool ShowImage => !string.IsNullOrWhiteSpace(ImageSource) && !_imageFailed;
    private bool ShowInitials => !ShowImage && !string.IsNullOrEmpty(DisplayInitials);
    private bool ShowIcon => !ShowImage && !ShowInitials && Icon.HasValue;
    private bool ShowEmpty => !ShowImage && !ShowInitials && !ShowIcon;

    private string? DisplayInitials
    {
        get
        {
            var initials = GetInitials();

            if (!string.IsNullOrEmpty(initials))
                return GetDisplayInitials(initials);

            return null;
        }
    }

    private RenderFragment AvatarContent => builder =>
    {
        var sequence = 0;

        if (ShowImage)
        {
            builder.OpenElement(sequence++, "img");
            builder.AddAttribute(sequence++, "class", "image");
            builder.AddAttribute(sequence++, "src", ImageSource);
            builder.AddAttribute(sequence++, "alt", string.Empty);
            builder.AddAttribute(sequence++, "aria-hidden", "true");
            builder.AddAttribute(
                sequence++,
                "onerror",
                EventCallback.Factory.Create<EventArgs>(this, HandleImageError));
            builder.CloseElement();
        }
        else if (ShowInitials)
        {
            builder.OpenElement(sequence++, "span");
            builder.AddAttribute(sequence++, "class", "initials");
            builder.AddAttribute(sequence++, "dir", "auto");
            builder.AddContent(sequence++, DisplayInitials);
            builder.CloseElement();
        }
        else if (ShowIcon)
        {
            builder.OpenComponent<Icon>(sequence++);
            builder.AddAttribute(sequence++, "Value", Icon);
            builder.AddAttribute(sequence++, "Class", "icon");
            builder.AddAttribute(sequence++, "aria-hidden", "true");
            builder.CloseComponent();
        }
        else if (ShowEmpty)
        {
            builder.OpenElement(sequence++, "span");
            builder.AddAttribute(sequence++, "class", "empty");
            builder.AddAttribute(sequence++, "aria-hidden", "true");
            builder.CloseElement();
        }
    };

    protected override void OnParametersSet()
    {
        base.OnParametersSet();

        if (IsInteractive && !HasAccessibleName)
        {
            throw new InvalidOperationException(
                "An interactive Avatar requires Name, Initials, aria-label, or aria-labelledby so the button has an accessible name.");
        }

        if (string.Equals(_imageSourceForState, ImageSource, StringComparison.Ordinal))
            return;

        _imageSourceForState = ImageSource;
        _imageFailed = false;
    }
    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-avatar";

        if (Size != AvatarSize.Size32)
            yield return Size.ToString().Kebaberize();

        if (Shape != AvatarShape.Circle)
            yield return Shape.ToString().Kebaberize();

        if (IsInteractive)
            yield return "active";

        if (Color is not null)
        {
            yield return $"color-{Color.Value.ToString().Camelize()}-2";
            yield return $"bg-{Color.Value.ToString().Camelize()}-2";
        }
        else if (AutoColor)
        {
            var color = GetAutomaticColor();
            yield return $"color-{color.ToString().Camelize()}-2";
            yield return $"bg-{color.ToString().Camelize()}-2";
        }
    }

    protected override void OnAfterRender(bool firstRender)
    {
        if (firstRender && Popover is not null)
            Popover.SetTrigger(this);

        base.OnAfterRender(firstRender);
    }

    internal void HandleImageError(EventArgs _)
    {
        _imageFailed = true;
    }

    internal Task HandleClick(MouseEventArgs _)
    {
        if (IsDisabled || !OnClick.HasDelegate)
            return Task.CompletedTask;

        return OnClick.InvokeAsync();
    }

    private IEnumerable<KeyValuePair<string, object>>? GetRootAttributes()
    {
        if (AdditionalAttributes is null)
            return null;

        return AdditionalAttributes.Where(attribute =>
            !IsReservedRootAttribute(attribute.Key) &&
            (IsInteractive || !string.Equals(attribute.Key, "tabindex", StringComparison.OrdinalIgnoreCase)));
    }

    private static bool IsReservedRootAttribute(string name)
        => string.Equals(name, "role", StringComparison.OrdinalIgnoreCase)
        || string.Equals(name, "aria-label", StringComparison.OrdinalIgnoreCase)
        || string.Equals(name, "aria-hidden", StringComparison.OrdinalIgnoreCase)
        || string.Equals(name, "type", StringComparison.OrdinalIgnoreCase);

    private string? GetAccessibleLabel()
    {
        if (!string.IsNullOrWhiteSpace(GetAttributeValue("aria-labelledby")))
            return null;

        if (HasAttribute("aria-label"))
            return GetAttributeValue("aria-label");

        if (!string.IsNullOrWhiteSpace(Name))
            return Name;

        return DisplayInitials;
    }

    private bool HasAccessibleName
        => !string.IsNullOrWhiteSpace(GetAttributeValue("aria-labelledby"))
        || !string.IsNullOrWhiteSpace(GetAccessibleLabel());

    private object? GetStaticTabIndex()
    {
        if (HasAttribute("tabindex"))
            return GetAttributeValue("tabindex");

        return HasTooltip && HasAccessibleName ? "0" : null;
    }

    private bool HasAttribute(string name)
        => AdditionalAttributes?.Keys.Any(key => string.Equals(key, name, StringComparison.OrdinalIgnoreCase)) == true;

    private string? GetAttributeValue(string name)
        => AdditionalAttributes?
            .FirstOrDefault(attribute => string.Equals(attribute.Key, name, StringComparison.OrdinalIgnoreCase))
            .Value?.ToString();

    private string? GetInitials()
    {
        if (!string.IsNullOrEmpty(Initials))
            return Initials;

        if (!string.IsNullOrEmpty(Name))
            return string.Concat(Name.Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(part => part[0]));

        return null;
    }

    private string GetDisplayInitials(string initials)
    {
        var separator = InitialsSeparator;

        if (separator is null)
        {
#pragma warning disable CS0618
            separator = InitialsSeperator;
#pragma warning restore CS0618
        }

        if (separator is null)
            return initials;

        return string.Join(separator, initials.ToArray());
    }

    private ColorPalette GetAutomaticColor()
    {
        var initials = GetInitials();
        if (initials is not null)
        {
            var number = Encoding.Unicode.GetBytes(initials).Sum(value => value);
            var colorCount = Enum.GetValues<ColorPalette>().Length;
            var color = (int)(number % colorCount);

            return (ColorPalette)color;
        }

        return ColorPalette.Brand;
    }
}