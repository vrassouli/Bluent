using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;

namespace Bluent.UI.Components.SplitPanelComponent.Internal;

public class SplitPanel : ComponentBase
{
    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public SplitArea SplitArea { get; set; }
    [Parameter] public bool Floating { get; set; }
    [Parameter] public int? Size { get; set; }
    [CascadingParameter] public SplitPanelContainer Container { get; set; } = default!;

    private string AreaClass => $"{SplitArea}-panel".ToLowerInvariant();
    private bool IsCollapsed => SplitArea != SplitArea.Center && Container.GetCollapsed(SplitArea);
    private bool IsFloatingOverlay => SplitArea != SplitArea.Center && Floating && !IsCollapsed;

    private string PanelClass
    {
        get
        {
            var canResize = Container.GetCanResize(SplitArea);
            if (IsFloatingOverlay)
                return $"split-panel {AreaClass} floating{(canResize ? " resizable" : string.Empty)}";

            return $"split-panel {AreaClass} {(canResize ? "resizable" : string.Empty)}";
        }
    }

    private string? SizeStyle
    {
        get
        {
            var styles = new List<string>();
            var isBlockAxis = SplitArea is SplitArea.Header or SplitArea.Footer or SplitArea.Top or SplitArea.Bottom;
            var isCollapsed = IsCollapsed;

            if (!isCollapsed && Size.HasValue)
                styles.Add($"{(isBlockAxis ? "height" : "width")}:{Size.Value}px");

            var minSize = isCollapsed ? 0 : Container.GetAreaMin(SplitArea);
            var maxSize = isCollapsed ? null : Container.GetAreaMax(SplitArea);

            if (SplitArea == SplitArea.Center)
            {
                styles.Add("min-width:0px");
                styles.Add("min-height:0px");
            }
            else
            {
                styles.Add($"{(isBlockAxis ? "min-height" : "min-width")}:{minSize ?? 0}px");
            }
            if (maxSize.HasValue)
                styles.Add($"{(isBlockAxis ? "max-height" : "max-width")}:{maxSize.Value}px");

            if (IsFloatingOverlay)
                styles.Add($"--bui-floating-z-offset:{Container.GetFloatingStackOrder(SplitArea)}");

            return styles.Count == 0 ? null : string.Join(";", styles);
        }
    }

    protected override void OnInitialized()
    {
        if (Container == null!)
            throw new InvalidOperationException($"{nameof(SplitPanel)} must be nested inside a {nameof(SplitPanelContainer)}.");

        base.OnInitialized();
    }

    protected override void BuildRenderTree(RenderTreeBuilder builder)
    {
        builder.OpenElement(0, "div");
        builder.AddAttribute(1, "id", Container.GetAreaId(SplitArea));
        builder.AddAttribute(2, "class", PanelClass);
        builder.AddAttribute(3, "style", SizeStyle);

        if (IsFloatingOverlay)
        {
            builder.AddAttribute(4, "onpointerdown",
                EventCallback.Factory.Create<PointerEventArgs>(this, OnFloatingInteraction));
            builder.AddAttribute(5, "onfocusin",
                EventCallback.Factory.Create<FocusEventArgs>(this, OnFloatingFocus));
        }

        builder.OpenComponent<CascadingValue<SplitPanel>>(6);
        builder.AddAttribute(7, nameof(CascadingValue<>.IsFixed), true);
        builder.AddAttribute(8, nameof(CascadingValue<>.Value), this);
        builder.AddAttribute(9, nameof(CascadingValue<>.ChildContent),
            (RenderFragment)(cascadeBuilder => { cascadeBuilder.AddContent(0, ChildContent); }));
        builder.CloseComponent();
        builder.CloseElement();

        base.BuildRenderTree(builder);
    }

    private void OnFloatingInteraction(PointerEventArgs _) => Container.BringFloatingToFront(SplitArea);
    private void OnFloatingFocus(FocusEventArgs _) => Container.BringFloatingToFront(SplitArea);

    public void SetAllowResize(bool allow) => Container.SetAllowResize(SplitArea, allow);
    public void ResetSize() => Container.ResetSize(SplitArea);
    internal void SetFloating(bool floating) => Container.SetFloating(SplitArea, floating);
    internal void SetCollapsed(bool collapsed) => Container.SetCollapsed(SplitArea, collapsed);
    internal int? GetSize() => Container.GetSize(SplitArea);
    internal void SetSize(int size) => Container.SetSize(SplitArea, size);
}
