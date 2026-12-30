namespace Bluent.UI.Components;

public class ToastConfiguration
{
    public ToastConfiguration(int? duration = 2500,
                              ToastPlacement placement = ToastPlacement.BottomEnd)
    {
        Duration = duration;
        Placement = placement;
        Intend = ToastIntend.None;
    }

    internal ToastConfiguration(int? duration, ToastPlacement placement, ToastIntend intend)
        : this(duration, placement)
    {
        Intend = intend;
    }

    public int? Duration { get; }
    public ToastPlacement Placement { get; }
    internal ToastIntend Intend { get; }
}
