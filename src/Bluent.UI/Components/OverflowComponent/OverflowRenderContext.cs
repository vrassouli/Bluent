namespace Bluent.UI.Components.OverflowComponent;

public class OverflowRenderContext
{
    private int _nextItemIndex;

    public bool RenderOverflowMenuItem { get; set; }

    internal int NextItemIndex() => _nextItemIndex++;

    public OverflowRenderContext(bool renderOverflowItem)
    {
        RenderOverflowMenuItem = renderOverflowItem;
    }
}
