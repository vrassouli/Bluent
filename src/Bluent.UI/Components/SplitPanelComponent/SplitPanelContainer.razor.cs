using Bluent.UI.Components.SplitPanelComponent.Internal;
using Bluent.UI.Interops.Abstractions;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public partial class SplitPanelContainer : IPointerUpEventHandler, IPointerMoveEventHandler
{
    private SplitArea _resizeArea;
    private double _resizeStartX;
    private double _resizeStartY;
    private long? _resizePointerId;
    private double _resizeDeltaX;
    private double _resizeDeltaY;
    private int? _resizeTargetSize;
    private bool _resizeIsRtl;
    private bool _pointerUpHandlerRegistered;
    private bool _pointerMoveHandlerRegistered;
    private readonly Dictionary<SplitArea, bool?> _allowResizes = new();
    private readonly Dictionary<SplitArea, bool?> _floatings = new();
    private readonly Dictionary<SplitArea, bool> _collapsed = new();
    private readonly Dictionary<SplitArea, int?> _sizes = new();
    private readonly Dictionary<SplitArea, int?> _measuredSizes = new();
    private readonly Dictionary<SplitArea, bool> _directions = new();

    private static readonly SplitArea[] ResizableAreas =
    [
        SplitArea.Header, SplitArea.Footer, SplitArea.StartSide, SplitArea.EndSide,
        SplitArea.Top, SplitArea.Bottom, SplitArea.Start, SplitArea.End
    ];

    [Parameter] public RenderFragment? Header { get; set; }
    [Parameter] public RenderFragment? Footer { get; set; }
    [Parameter] public RenderFragment? StartSide { get; set; }
    [Parameter] public RenderFragment? EndSide { get; set; }
    [Parameter] public RenderFragment? Top { get; set; }
    [Parameter] public RenderFragment? Bottom { get; set; }
    [Parameter] public RenderFragment? Start { get; set; }
    [Parameter] public RenderFragment? End { get; set; }
    [Parameter] public RenderFragment? Center { get; set; }

    [Parameter] public ResizeMode HeaderResizeMode { get; set; } = ResizeMode.Auto;
    [Parameter] public ResizeMode FooterResizeMode { get; set; } = ResizeMode.Auto;
    [Parameter] public ResizeMode StartSideResizeMode { get; set; } = ResizeMode.Auto;
    [Parameter] public ResizeMode EndSideResizeMode { get; set; } = ResizeMode.Auto;
    [Parameter] public ResizeMode TopResizeMode { get; set; } = ResizeMode.Auto;
    [Parameter] public ResizeMode BottomResizeMode { get; set; } = ResizeMode.Auto;
    [Parameter] public ResizeMode StartResizeMode { get; set; } = ResizeMode.Auto;
    [Parameter] public ResizeMode EndResizeMode { get; set; } = ResizeMode.Auto;

    [Parameter] public int? HeaderMinSize { get; set; }
    [Parameter] public int? TopMinSize { get; set; }
    [Parameter] public int? BottomMinSize { get; set; }
    [Parameter] public int? FooterMinSize { get; set; }
    [Parameter] public int? StartMinSize { get; set; }
    [Parameter] public int? StartSideMinSize { get; set; }
    [Parameter] public int? EndMinSize { get; set; }
    [Parameter] public int? EndSideMinSize { get; set; }

    [Parameter] public int? HeaderMaxSize { get; set; }
    [Parameter] public int? TopMaxSize { get; set; }
    [Parameter] public int? BottomMaxSize { get; set; }
    [Parameter] public int? FooterMaxSize { get; set; }
    [Parameter] public int? StartMaxSize { get; set; }
    [Parameter] public int? StartSideMaxSize { get; set; }
    [Parameter] public int? EndMaxSize { get; set; }
    [Parameter] public int? EndSideMaxSize { get; set; }

    [Inject] private IDomHelper DomHelper { get; set; } = default!;

    private bool CanResizeHeader => HeaderResizeMode == ResizeMode.Resizable ||
                                    (HeaderResizeMode == ResizeMode.Auto && GetAllowResize(SplitArea.Header) != false);
    private bool CanResizeFooter => FooterResizeMode == ResizeMode.Resizable ||
                                    (FooterResizeMode == ResizeMode.Auto && GetAllowResize(SplitArea.Footer) != false);
    private bool CanResizeStartSide => StartSideResizeMode == ResizeMode.Resizable ||
                                       (StartSideResizeMode == ResizeMode.Auto && GetAllowResize(SplitArea.StartSide) != false);
    private bool CanResizeEndSide => EndSideResizeMode == ResizeMode.Resizable ||
                                     (EndSideResizeMode == ResizeMode.Auto && GetAllowResize(SplitArea.EndSide) != false);
    private bool CanResizeTop => TopResizeMode == ResizeMode.Resizable ||
                                 (TopResizeMode == ResizeMode.Auto && GetAllowResize(SplitArea.Top) != false);
    private bool CanResizeBottom => BottomResizeMode == ResizeMode.Resizable ||
                                    (BottomResizeMode == ResizeMode.Auto && GetAllowResize(SplitArea.Bottom) != false);
    private bool CanResizeStart => StartResizeMode == ResizeMode.Resizable ||
                                   (StartResizeMode == ResizeMode.Auto && GetAllowResize(SplitArea.Start) != false);
    private bool CanResizeEnd => EndResizeMode == ResizeMode.Resizable ||
                                 (EndResizeMode == ResizeMode.Auto && GetAllowResize(SplitArea.End) != false);

    public override IEnumerable<string> GetClasses()
    {
        foreach (var c in base.GetClasses())
            yield return c;
        yield return "bui-split-panel";
    }

    protected override void OnParametersSet()
    {
        base.OnParametersSet();
        ValidateAllBounds();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender && RendererInfo.IsInteractive)
        {
            await DomHelper.RegisterPointerUpHandler(this);
            _pointerUpHandlerRegistered = true;
            await DomHelper.RegisterPointerMoveHandler(this);
            _pointerMoveHandlerRegistered = true;
            await InitializeMeasuredSizesAsync();
            StateHasChanged();
        }

        await base.OnAfterRenderAsync(firstRender);
    }

    public override async ValueTask DisposeAsync()
    {
        _resizePointerId = null;
        if (RendererInfo.IsInteractive && _pointerUpHandlerRegistered)
        {
            try
            {
                await DomHelper.UnregisterPointerUpHandler(this);
            }
            catch (JSDisconnectedException)
            {
                // The interactive server circuit may already be disconnected.
            }
            _pointerUpHandlerRegistered = false;
        }

        if (RendererInfo.IsInteractive && _pointerMoveHandlerRegistered)
        {
            try
            {
                await DomHelper.UnregisterPointerMoveHandler(this);
            }
            catch (JSDisconnectedException)
            {
                // The interactive server circuit may already be disconnected.
            }
            _pointerMoveHandlerRegistered = false;
        }

        await base.DisposeAsync();
    }

    [JSInvokable]
    public Task OnPointerUp(PointerEventArgs args)
    {
        if (_resizePointerId == args.PointerId)
            _resizePointerId = null;
        return Task.CompletedTask;
    }

    [JSInvokable]
    public Task OnPointerMove(PointerEventArgs args)
    {
        if (_resizePointerId != args.PointerId)
            return Task.CompletedTask;

        _resizeDeltaX = args.ClientX - _resizeStartX;
        _resizeDeltaY = args.ClientY - _resizeStartY;
        if (ResizeArea())
            StateHasChanged();

        return Task.CompletedTask;
    }

    internal async Task StartResize(SplitArea area, PointerEventArgs startEventArgs)
    {
        if (!GetCanResize(area))
            return;

        _resizePointerId = startEventArgs.PointerId;
        _resizeArea = area;
        _resizeStartX = startEventArgs.ClientX;
        _resizeStartY = startEventArgs.ClientY;
        _resizeDeltaX = 0;
        _resizeDeltaY = 0;
        _resizeIsRtl = false;

        _resizeTargetSize = GetSize(area);
        var rect = await DomHelper.GetBoundingClientRectAsync($"#{Id}>#{GetAreaId(area)}");
        if (rect is not null)
        {
            _resizeTargetSize ??= GetMeasuredDimension(area, rect);
            _measuredSizes[area] = GetMeasuredDimension(area, rect);
            _resizeIsRtl = string.Equals(rect.Direction, "rtl", StringComparison.OrdinalIgnoreCase);
            _directions[area] = _resizeIsRtl;
        }
    }

    internal bool ResizeArea()
    {
        if (_resizeTargetSize is null)
            return false;

        var requested = _resizeArea switch
        {
            SplitArea.Header or SplitArea.Top => _resizeTargetSize.Value + _resizeDeltaY,
            SplitArea.Bottom or SplitArea.Footer => _resizeTargetSize.Value - _resizeDeltaY,
            SplitArea.StartSide or SplitArea.Start =>
                _resizeTargetSize.Value + (_resizeIsRtl ? -_resizeDeltaX : _resizeDeltaX),
            SplitArea.EndSide or SplitArea.End =>
                _resizeTargetSize.Value + (_resizeIsRtl ? _resizeDeltaX : -_resizeDeltaX),
            _ => (double?)null
        };

        if (requested is null)
            return false;

        var size = ClampSize(_resizeArea, requested.Value);
        if (_sizes.GetValueOrDefault(_resizeArea) == size)
            return false;

        _sizes[_resizeArea] = size;
        return true;
    }

    internal int? GetSize(SplitArea area) => _sizes.GetValueOrDefault(area);
    internal void SetMeasuredSize(SplitArea area, DomRect rect)
    {
        _measuredSizes[area] = GetMeasuredDimension(area, rect);
        _directions[area] = string.Equals(rect.Direction, "rtl", StringComparison.OrdinalIgnoreCase);
    }

    internal int? GetCurrentSize(SplitArea area)
    {
        var size = GetSize(area) ?? _measuredSizes.GetValueOrDefault(area);
        return size.HasValue ? ClampSize(area, size.Value) : null;
    }

    public void SetSize(SplitArea area, int size)
    {
        EnsureResizableArea(area);
        _sizes[area] = ClampSize(area, size);
        StateHasChanged();
    }

    internal void SetAllowResize(SplitArea area, bool allow)
    {
        EnsureResizableArea(area);
        _allowResizes[area] = allow;
        StateHasChanged();
    }

    internal void ResetSize(SplitArea area)
    {
        EnsureResizableArea(area);
        _sizes[area] = null;
        StateHasChanged();
    }

    internal bool? GetAllowResize(SplitArea area) => _allowResizes.GetValueOrDefault(area);

    internal void SetFloating(SplitArea area, bool floating)
    {
        EnsureResizableArea(area);
        _floatings[area] = floating;
        StateHasChanged();
    }

    internal bool GetFloating(SplitArea area) => _floatings.GetValueOrDefault(area) ?? false;

    internal void SetCollapsed(SplitArea area, bool collapsed)
    {
        EnsureResizableArea(area);
        if (_collapsed.GetValueOrDefault(area) == collapsed)
            return;

        _collapsed[area] = collapsed;
        StateHasChanged();
    }

    internal bool GetCollapsed(SplitArea area) => _collapsed.GetValueOrDefault(area);

    internal int? GetAreaMin(SplitArea area) => area switch
    {
        SplitArea.Top => TopMinSize,
        SplitArea.Header => HeaderMinSize,
        SplitArea.Bottom => BottomMinSize,
        SplitArea.Footer => FooterMinSize,
        SplitArea.Start => StartMinSize,
        SplitArea.End => EndMinSize,
        SplitArea.StartSide => StartSideMinSize,
        SplitArea.EndSide => EndSideMinSize,
        _ => null
    };

    internal int? GetAreaMax(SplitArea area) => area switch
    {
        SplitArea.Top => TopMaxSize,
        SplitArea.Header => HeaderMaxSize,
        SplitArea.Bottom => BottomMaxSize,
        SplitArea.Footer => FooterMaxSize,
        SplitArea.Start => StartMaxSize,
        SplitArea.End => EndMaxSize,
        SplitArea.StartSide => StartSideMaxSize,
        SplitArea.EndSide => EndSideMaxSize,
        _ => null
    };

    internal string GetAreaId(SplitArea area) => $"{Id}-{area.ToString().ToLowerInvariant()}-panel";

    internal string GetSeparatorOrientation(SplitArea area) =>
        area is SplitArea.Header or SplitArea.Top or SplitArea.Bottom or SplitArea.Footer ? "horizontal" : "vertical";

    internal async Task<bool> HandleKeyboardResizeAsync(SplitArea area, KeyboardEventArgs args)
    {
        if (!GetCanResize(area) || args.AltKey || args.CtrlKey || args.MetaKey || args.IsComposing)
            return false;

        var current = GetCurrentSize(area);
        if (current is null || !_directions.ContainsKey(area))
        {
            var rect = await DomHelper.GetBoundingClientRectAsync($"#{Id}>#{GetAreaId(area)}");
            if (rect is null)
                return false;

            if (current is null)
            {
                current = GetMeasuredDimension(area, rect);
                _measuredSizes[area] = current;
            }

            _directions[area] = string.Equals(rect.Direction, "rtl", StringComparison.OrdinalIgnoreCase);
        }

        var step = args.ShiftKey ? 10 : 1;
        var isBlockAxis = area is SplitArea.Header or SplitArea.Top or SplitArea.Bottom or SplitArea.Footer;
        var isLogicalStart = area is SplitArea.Start or SplitArea.StartSide;
        var isRtl = _directions.GetValueOrDefault(area);

        double? requested = args.Key switch
        {
            "ArrowLeft" when !isBlockAxis => current!.Value + (isLogicalStart == !isRtl ? -step : step),
            "ArrowRight" when !isBlockAxis => current!.Value + (isLogicalStart == !isRtl ? step : -step),
            "ArrowUp" when isBlockAxis => current!.Value + (area is SplitArea.Bottom or SplitArea.Footer ? step : -step),
            "ArrowDown" when isBlockAxis => current!.Value + (area is SplitArea.Bottom or SplitArea.Footer ? -step : step),
            "Home" => GetAreaMin(area) ?? 0,
            "End" when GetAreaMax(area).HasValue => GetAreaMax(area)!.Value,
            _ => null
        };

        if (requested is null)
            return false;

        var next = ClampSize(area, requested.Value);
        if (_sizes.GetValueOrDefault(area) == next)
            return false;

        _sizes[area] = next;
        StateHasChanged();
        return true;
    }
    private async Task InitializeMeasuredSizesAsync()
    {
        foreach (var area in ResizableAreas)
        {
            if (!HasContent(area))
                continue;

            var rect = await DomHelper.GetBoundingClientRectAsync($"#{Id}>#{GetAreaId(area)}");
            if (rect is not null)
                _measuredSizes[area] = GetMeasuredDimension(area, rect);
        }
    }

    private static int GetMeasuredDimension(SplitArea area, DomRect rect) =>
        (int)Math.Round(
            area is SplitArea.Header or SplitArea.Top or SplitArea.Bottom or SplitArea.Footer ? rect.Height : rect.Width,
            MidpointRounding.AwayFromZero);

    private int ClampSize(SplitArea area, double requested)
    {
        var minimum = GetAreaMin(area) ?? 0;
        var maximum = GetAreaMax(area) ?? int.MaxValue;
        return (int)Math.Round(Math.Clamp(requested, minimum, maximum), MidpointRounding.AwayFromZero);
    }

    private void ValidateAllBounds()
    {
        foreach (var area in ResizableAreas)
        {
            var min = GetAreaMin(area);
            var max = GetAreaMax(area);

            if (min < 0)
                throw new InvalidOperationException($"{area}MinSize must be greater than or equal to zero.");
            if (max < 0)
                throw new InvalidOperationException($"{area}MaxSize must be greater than or equal to zero.");
            if (min.HasValue && max.HasValue && min.Value > max.Value)
                throw new InvalidOperationException($"{area}MinSize cannot be greater than {area}MaxSize.");
        }
    }

    private static void EnsureResizableArea(SplitArea area)
    {
        if (area == SplitArea.Center || !ResizableAreas.Contains(area))
            throw new ArgumentOutOfRangeException(nameof(area), area, "Center is not a resizable SplitPanel area.");
    }

    private bool HasContent(SplitArea area) => area switch
    {
        SplitArea.Header => Header is not null,
        SplitArea.Footer => Footer is not null,
        SplitArea.StartSide => StartSide is not null,
        SplitArea.EndSide => EndSide is not null,
        SplitArea.Top => Top is not null,
        SplitArea.Bottom => Bottom is not null,
        SplitArea.Start => Start is not null,
        SplitArea.End => End is not null,
        _ => false
    };

    internal bool GetCanResize(SplitArea area) => !GetCollapsed(area) && area switch
    {
        SplitArea.Header => CanResizeHeader,
        SplitArea.Top => CanResizeTop,
        SplitArea.Bottom => CanResizeBottom,
        SplitArea.Footer => CanResizeFooter,
        SplitArea.Start => CanResizeStart,
        SplitArea.StartSide => CanResizeStartSide,
        SplitArea.End => CanResizeEnd,
        SplitArea.EndSide => CanResizeEndSide,
        SplitArea.Center => false,
        _ => throw new ArgumentOutOfRangeException(nameof(area), area, "Unsupported SplitPanel area.")
    };
}
