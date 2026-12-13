using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;

namespace Bluent.UI.Components.SplitPanelComponent.Internal;

public class SplitPanel : ComponentBase
{
    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public SplitArea SplitArea { get; set; }
    [Parameter] public bool Floating { get; set; }
    [Parameter] public int? Size { get; set; }
    [CascadingParameter] public SplitPanelContainer Container { get; set; } = default!;

    private string AreaClass => $"{SplitArea}-panel".ToLowerInvariant();

    private string? SizeStyle
    {
        get
        {
            var styles = new List<string>();
            var isBlockAxis = SplitArea is SplitArea.Header or SplitArea.Footer or SplitArea.Top or SplitArea.Bottom;

            if (!Floating && Size.HasValue)
                styles.Add($"{(isBlockAxis ? "height" : "width")}:{Size.Value}px");

            var minSize = Container.GetAreaMin(SplitArea);
            var maxSize = Container.GetAreaMax(SplitArea);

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
        var seq = -1;

        builder.OpenElement(++seq, "div");
        builder.AddAttribute(++seq, "id", Container.GetAreaId(SplitArea));
        builder.AddAttribute(++seq, "class", $"split-panel {AreaClass} {(Container.GetCanResize(SplitArea) ? "resizable" : string.Empty)}");
        builder.AddAttribute(++seq, "style", SizeStyle);
        builder.OpenComponent<CascadingValue<SplitPanel>>(++seq);
        builder.AddAttribute(++seq, nameof(CascadingValue<>.IsFixed), true);
        builder.AddAttribute(++seq, nameof(CascadingValue<>.Value), this);
        builder.AddAttribute(++seq, nameof(CascadingValue<>.ChildContent),
            (RenderFragment)(cascadeBuilder => { cascadeBuilder.AddContent(0, ChildContent); }));
        builder.CloseComponent();
        builder.CloseElement();

        base.BuildRenderTree(builder);
    }

    public void SetAllowResize(bool allow) => Container.SetAllowResize(SplitArea, allow);
    public void ResetSize() => Container.ResetSize(SplitArea);
    internal void SetFloating(bool floating) => Container.SetFloating(SplitArea, floating);
    internal int? GetSize() => Container.GetSize(SplitArea);
    internal void SetSize(int size) => Container.SetSize(SplitArea, size);
}
