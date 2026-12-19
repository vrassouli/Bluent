namespace Bluent.UI.Charts.Components;

/// <summary>Configures the vertical value axis of a parent <see cref="Chart"/>.</summary>
/// <remarks>Inherits <see cref="Scale.Display"/> and <see cref="Scale.Text"/>. The chart owns axis rendering, accessible canvas behavior, keyboard interaction, direction and responsive layout.</remarks>
public class YScale : Scale
{
    public YScale() : base("y")
    {
    }
}
