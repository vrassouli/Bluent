//#define LOG_POINTER_EVENTS
//#define LOG_POINTER_EVENT_DETAILS
//#define LOG_KEYBOARD_EVENTS
//#define LOG_KEYBOARD_EVENT_DETAILS

using Bluent.Core;
using Bluent.UI.Diagrams.Commands.Basic;
using Bluent.UI.Diagrams.Elements;
using Bluent.UI.Diagrams.Elements.Basic;
using Bluent.UI.Diagrams.Elements.Diagram;
using Bluent.UI.Diagrams.Extensions;
using Bluent.UI.Diagrams.Resources;
using Bluent.UI.Diagrams.Tools;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.Localization;
using Microsoft.JSInterop;
using Bluent.UI.Diagrams.Interop;
using System.ComponentModel;
using System.Globalization;

namespace Bluent.UI.Diagrams.Components;

public partial class DrawingCanvas : IDisposable, IAsyncDisposable
{
    private const double _zoomStep = 0.02;

    private bool _shouldRender = true;
    private bool _disposed;
    private bool _allowDrag;
    private bool _allowPan;
    private bool _allowScale;
    private bool _allowDelete;
    private double _scale = 1;
    private Distance2D _pan = new();
    private Distance2D _activePan = new();
    private ITool? _tool;
    private List<IDrawingShape> _elements = new();
    private List<ITool> _internalTools = new();
    private IDrawingShape? _focusedElement;
    private ElementReference _svgElement;
    private DrawingCanvasViewportInterop? _viewportInterop;
    private readonly SemaphoreSlim _fitSemaphore = new(1, 1);
    private bool _autoFitOnResize;
    private bool _asyncDisposed;
    private double _autoFitPadding = 32;

    [Parameter] public CommandManager? CommandManager { get; set; }
    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public RenderFragment? Defs { get; set; }
    [Parameter] public ITool? Tool { get; set; }
    [Parameter] public SelectionMode Selection { get; set; } = SelectionMode.None;
    [Parameter] public EventCallback OnToolOperationCompleted { get; set; }
    [Parameter] public bool AllowDrag { get; set; }
    [Parameter] public bool AllowPan { get; set; }
    [Parameter] public bool AllowScale { get; set; }
    [Parameter] public bool AllowDelete { get; set; }
    [Parameter] public bool AllowOptions { get; set; }
    [Parameter] public int SnapSize { get; set; }
    [Parameter] public double SelectionPadding { get; set; }
    [Parameter] public EventCallback<IEnumerable<IDrawingShape>> OnSelectionChanged { get; set; }

    [Inject] private IStringLocalizer<DiagramResources> Localizer { get; set; } = default!;
    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;

    public virtual IEnumerable<IDrawingShape> SelectedElements => Elements.Where(x => x.IsSelected);
    public IEnumerable<IDrawingShape> Elements => _elements;

    private string Cursor => Tool?.Cursor ?? "auto";
    public double Scale => _scale;

    public event EventHandler<PointerEventArgs>? PointerCancel;
    public event EventHandler<PointerEventArgs>? PointerDown;
    public event EventHandler<PointerEventArgs>? PointerEnter;
    public event EventHandler<PointerEventArgs>? PointerLeave;
    public event EventHandler<PointerEventArgs>? PointerMove;
    public event EventHandler<PointerEventArgs>? PointerOut;
    public event EventHandler<PointerEventArgs>? PointerOver;
    public event EventHandler<PointerEventArgs>? PointerUp;
    public event EventHandler<WheelEventArgs>? MouseWheel;
    public event EventHandler<KeyboardEventArgs>? KeyDown;
    public event EventHandler<KeyboardEventArgs>? KeyUp;

    protected override void OnParametersSet()
    {
        if (_tool != Tool)
        {
            if (_tool is not null)
            {
                UnregisterTool();
            }

            _tool = Tool;

            if (_tool is not null)
            {
                RegisterTool();
            }
        }

        if (_allowDrag != AllowDrag || _allowPan != AllowPan)
        {
            _allowDrag = AllowDrag;
            _allowPan = AllowPan;

            // Drag and pan share one pointer dispatcher. Recreate it when either
            // capability changes so each tool owns exactly one event subscription.
            DeactivatePanTool();
            if (_allowDrag || _allowPan)
                ActivatePanTool();
        }

        if (_allowScale != AllowScale)
        {
            _allowScale = AllowScale;

            if (_allowScale)
                ActivateScaleTool();
            else
                DeactivateScaleTool();
        }

        if (_allowDelete != AllowDelete)
        {
            _allowDelete = AllowDelete;

            if (_allowDelete)
                ActivateDeleteTool();
            else
                DeactivateDeleteTool();
        }

        base.OnParametersSet();
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-drawing-canvas";
    }

    protected override bool ShouldRender()
    {
        if (!_shouldRender)
        {
            _shouldRender = true;

            return false;
        }

        return base.ShouldRender();
    }

    // A 24px diameter minimum target, plus half the SVG stroke width. Divide the screen-space slop by zoom to keep it stable.
    private const double LineHitTargetRadiusCssPixels = 12d;

    internal virtual IEnumerable<IDrawingShape> GetShapesAt(DiagramPoint point)
    {
        // Check selected elements first
        foreach (var el in Elements.OrderBy(x => !x.IsSelected))
        {
            var hit = el is Bluent.UI.Diagrams.Elements.Basic.LineElement line
                ? IsPointNearLine(line, point, (LineHitTargetRadiusCssPixels / _scale) + (Math.Max(0d, line.StrokeWidth ?? 1d) / 2d))
                : el.Boundary.Contains(point);

            if (hit)
                yield return el;
        }
    }

    private static bool IsPointNearLine(
        Bluent.UI.Diagrams.Elements.Basic.LineElement line,
        DiagramPoint point,
        double tolerance)
    {
        var x1 = line.X1;
        var y1 = line.Y1;
        var x2 = line.X2;
        var y2 = line.Y2;

        if (!double.IsFinite(x1) || !double.IsFinite(y1) ||
            !double.IsFinite(x2) || !double.IsFinite(y2) ||
            !double.IsFinite(point.X) || !double.IsFinite(point.Y) ||
            !double.IsFinite(tolerance) || tolerance < 0)
            return false;

        var dx = x2 - x1;
        var dy = y2 - y1;
        if (!double.IsFinite(dx) || !double.IsFinite(dy))
            return false;

        var lengthSquared = dx * dx + dy * dy;
        var toleranceSquared = tolerance * tolerance;
        if (!double.IsFinite(lengthSquared) || !double.IsFinite(toleranceSquared))
            return false;

        var position = lengthSquared <= double.Epsilon
            ? 0d
            : Math.Clamp(((point.X - x1) * dx + (point.Y - y1) * dy) / lengthSquared, 0d, 1d);

        var nearestX = x1 + position * dx;
        var nearestY = y1 + position * dy;
        var distanceX = point.X - nearestX;
        var distanceY = point.Y - nearestY;
        var distanceSquared = distanceX * distanceX + distanceY * distanceY;

        return double.IsFinite(distanceSquared) && distanceSquared <= toleranceSquared;
    }

    protected virtual void ActivatePanTool()
    {
        var tool = new DragTool();
        ActivateTool(tool);
    }

    protected virtual void DeactivatePanTool() => DeactivateTool<DragTool>();

    protected virtual void ActivateDeleteTool()
    {
        var tool = new DeleteElementsTool();
        ActivateTool(tool);
    }

    protected virtual void DeactivateDeleteTool() => DeactivateTool<DeleteElementsTool>();

    protected virtual void RegisterTool()
    {
        if (_tool is not null)
        {
            _tool.Register(this);
            _tool.PropertyChanged += ToolPropertyChanged;
            _tool.Completed += ToolOperationCompleted;
        }
    }

    protected virtual void UnregisterTool()
    {
        if (_tool is not null)
        {
            _tool.Completed -= ToolOperationCompleted;
            _tool.PropertyChanged -= ToolPropertyChanged;
            _tool.Unregister();
        }
    }

    protected virtual void ToolPropertyChanged(object? sender, PropertyChangedEventArgs e)
    {
        if (e.PropertyName == nameof(Tool.Cursor))
        {
            // re-render to update cursor
            StateHasChanged();
        }
    }

    protected virtual RenderFragment? GetSvgDefinitions()
    {
        return Defs;
    }
    
    protected virtual void Clear()
    {
        var elements = Elements.ToList();

        foreach (var el in elements)
        {
            RemoveElement(el);
        }
    }

    protected void ActivateTool(ITool tool)
    {
        if (_disposed || _internalTools.Any(existing => existing.GetType() == tool.GetType()))
            return;

        tool.Register(this);
        _internalTools.Add(tool);
    }

    protected void DeactivateTool<T>()
    {
        var tools = _internalTools.Where(tool => tool.GetType() == typeof(T)).ToArray();
        foreach (var tool in tools)
        {
            tool.Unregister();
            _internalTools.Remove(tool);
        }
    }

    void IDisposable.Dispose() => DisposeCore();

    async ValueTask IAsyncDisposable.DisposeAsync()
    {
        if (_asyncDisposed)
            return;

        _asyncDisposed = true;
        await _fitSemaphore.WaitAsync();
        try
        {
            DisposeCore();
            var viewportInterop = _viewportInterop;
            _viewportInterop = null;
            if (viewportInterop is not null)
                await viewportInterop.DisposeAsync();
        }
        finally
        {
            _fitSemaphore.Release();
        }
    }

    private void DisposeCore()
    {
        if (_disposed)
            return;

        _disposed = true;
        UnregisterTool();

        foreach (var tool in _internalTools.ToArray())
            tool.Unregister();

        _internalTools.Clear();
    }

    internal void AddElement(IDrawingShape element)
    {
        if (_disposed)
            return;

        _elements.Add(element);
        StateHasChanged();
    }

    internal void RemoveElement(IDrawingShape element)
    {
        if (_elements.Remove(element))
        {
            element.IsSelected = false;
            if (!_disposed)
                StateHasChanged();
        }
    }

    // internal void ToggleElementSelection(IDrawingElement element, bool addToSelections)
    // {
    //     if (IsSelected(element))
    //         DeselectElement(element);
    //     else
    //         SelectElement(element, addToSelections);
    // }

    internal bool IsSelected(IDrawingShape element)
    {
        return SelectedElements.Contains(element);
    }

    internal void FocusElement(IDrawingShape element)
    {
        _focusedElement = element;
    }

    internal void BlurElement(IDrawingShape element)
    {
        if (ReferenceEquals(_focusedElement, element))
            _focusedElement = null;
    }

    internal string GetAccessibleElementLabel(IDrawingShape element)
    {
        var name = element switch
        {
            RectElement => Localizer["RectangleElement"].Value,
            CircleElement => Localizer["CircleElement"].Value,
            LineElement => Localizer["LineElement"].Value,
            DiamondElement => Localizer["DiamondElement"].Value,
            IDiagramConnector => Localizer["DiagramConnectorElement"].Value,
            DiagramNodeBase node when !string.IsNullOrWhiteSpace(node.Text) => Localizer["DiagramNodeWithText", node.Text].Value,
            IDiagramNode => Localizer["DiagramNodeElement"].Value,
            _ => Localizer["DrawingElementWithName", element.GetType().Name.Replace("Element", string.Empty, StringComparison.Ordinal)].Value
        };
        var boundary = element.Boundary;
        static string Number(double value) => value.ToString("0.##", CultureInfo.InvariantCulture);
        var selected = element.IsSelected ? Localizer["SelectedSuffix"].Value : string.Empty;
        return Localizer["ElementBounds", name, Number(boundary.X), Number(boundary.Y), Number(boundary.Width), Number(boundary.Height), selected].Value;
    }

    internal string GetElementKeyboardShortcuts()
    {
        if (Selection == SelectionMode.None || Tool is not null)
            return string.Empty;

        var shortcuts = new List<string> { "Enter", "Escape" };
        if (AllowDrag)
            shortcuts.AddRange(new[] { "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight" });
        if (AllowDelete)
            shortcuts.Add("Delete");
        return string.Join(' ', shortcuts);
    }

    internal string GetKeyboardInstructions()
    {
        var instructions = new List<string>
        {
            Localizer["KeyboardTab"].Value
        };

        if (Selection == SelectionMode.None || Tool is not null)
            return string.Join(' ', instructions);

        instructions.Add(Localizer["KeyboardEnter"].Value);
        instructions.Add(Localizer["KeyboardEscape"].Value);

        if (AllowDrag)
            instructions.Add(Localizer["KeyboardArrowKeys"].Value);
        if (AllowDelete)
            instructions.Add(Localizer["KeyboardDelete"].Value);

        return string.Join(' ', instructions);
    }

    private void HandleFocusedElementKeyDown(KeyboardEventArgs args)
    {
        if (_disposed || Tool is not null || _focusedElement is null || Selection == SelectionMode.None)
            return;

        switch (args.Key)
        {
            case "Enter":
                if (IsSelected(_focusedElement))
                {
                    if (Selection == SelectionMode.Multiple)
                        DeselectElement(_focusedElement);
                }
                else
                {
                    SelectElement(_focusedElement, Selection == SelectionMode.Multiple);
                }
                break;

            case "Escape":
                ClearSelection();
                break;

            case "ArrowUp":
                MoveFocusedSelection(0, -GetKeyboardMoveStep(args));
                break;

            case "ArrowDown":
                MoveFocusedSelection(0, GetKeyboardMoveStep(args));
                break;

            case "ArrowLeft":
                MoveFocusedSelection(-GetKeyboardMoveStep(args), 0);
                break;

            case "ArrowRight":
                MoveFocusedSelection(GetKeyboardMoveStep(args), 0);
                break;
        }
    }

    private double GetKeyboardMoveStep(KeyboardEventArgs args)
    {
        var step = SnapSize > 0 ? SnapSize : 1;
        return args.ShiftKey ? step * 10 : step;
    }

    private void MoveFocusedSelection(double dx, double dy)
    {
        if (!AllowDrag || _focusedElement is null || !IsSelected(_focusedElement))
            return;

        var movable = SelectedElements.OfType<IDrawingElement>().ToList();
        if (movable.Count == 0)
            return;

        ExecuteCommand(new DragElementsCommand(movable, new Distance2D(dx, dy)));
    }

    internal void Pan(double x, double y)
    {
        _autoFitOnResize = false;
        _activePan.Dx = x;
        _activePan.Dy = y;

        StateHasChanged();
    }

    internal void ApplyPan()
    {
        SetPan(_pan.Dx + _activePan.Dx, _pan.Dy + _activePan.Dy);

        if (!_disposed)
            StateHasChanged();
    }

    internal void CancelPan()
    {
        _activePan = new();
        if (!_disposed)
            StateHasChanged();
    }

    internal void SetPan(double x, double y)
    {
        _autoFitOnResize = false;
        _pan.Dx = x;
        _pan.Dy = y;

        _activePan = new();
    }

    internal void ZoomIn(DiagramPoint point)
    {
        SetScale(_scale + _zoomStep, point);
    }

    internal void ZoomOut(DiagramPoint point)
    {
        SetScale(_scale - _zoomStep, point);
    }

    internal void SetScale(double scale, DiagramPoint point)
    {
        _autoFitOnResize = false;
        var s = Math.Max(scale, _zoomStep);

        // Get current screen position of the diagram point before zoom
        var screenBefore = DiagramToScreen(point);

        // Zoom out
        _scale = s;

        // After zoom, that diagram point would appear at a different screen position
        var screenAfter = DiagramToScreen(point);

        // Calculate how much it moved due to zoom
        var dx = screenAfter.X - screenBefore.X;
        var dy = screenAfter.Y - screenBefore.Y;

        // Offset pan to keep the point visually fixed
        SetPan(_pan.Dx - dx, _pan.Dy - dy);

        StateHasChanged();
    }

    // internal DiagramPoint SnapToGrid(DiagramPoint point)
    // {
    //     return SnapToGrid(point, SnapSize);
    // }

    public void ExecuteCommand(ICommand cmd)
    {
        if (CommandManager != null)
            CommandManager.Do(cmd);
        else
            cmd.Do();
    }

    public void DeselectElement(IDrawingShape element)
    {
        DeselectElement(element, true);
    }
    
    public void SelectElement(IDrawingShape element, bool addToSelections)
    {
        if (IsSelected(element))
            return;

        if (Selection == SelectionMode.None)
            return;

        if (Selection == SelectionMode.Single || !addToSelections)
            ClearSelection(false);

        element.IsSelected = true;

        StateHasChanged();
        InvokeAsync(() => OnSelectionChanged.InvokeAsync(SelectedElements));
    }
    
    public void ClearSelection()
    {
        foreach (var el in SelectedElements)
        {
            DeselectElement(el);
        }
    }

    private void ClearSelection(bool notifySelectionChanged)
    {
        foreach (var el in SelectedElements)
        {
            DeselectElement(el, notifySelectionChanged);
        }
    }

    private void DeselectElement(IDrawingShape element, bool notifySelectionChanged)
    {
        element.IsSelected = false;
        if (notifySelectionChanged)
            InvokeAsync(() => OnSelectionChanged.InvokeAsync(SelectedElements));
    }


    /// <summary>
    /// Fits all drawable elements into the SVG viewport and keeps them fitted while the viewport resizes.
    /// A subsequent user pan or zoom exits auto-fit until this method is called again.
    /// </summary>
    /// <param name="padding">Minimum screen-space padding around the fitted content, in CSS pixels.</param>
    /// <returns><see langword="true"/> when valid content was fitted; otherwise <see langword="false"/>.</returns>
    public async Task<bool> FitToViewportAsync(double padding = 32)
    {
        if (!double.IsFinite(padding) || padding < 0)
            throw new ArgumentOutOfRangeException(nameof(padding), "Padding must be a finite, non-negative CSS pixel value.");

        if (_disposed || !_elements.Any())
            return false;

        await _fitSemaphore.WaitAsync();
        try
        {
            if (_disposed)
                return false;

            var viewport = await GetViewportInterop().GetViewportSizeAsync(_svgElement);
            if (!TryCalculateFitTransform(EnumerateFitElements(_elements), viewport.Width, viewport.Height, padding, out var transform))
                return false;

            ApplyFitTransform(transform);
            _autoFitPadding = padding;
            _autoFitOnResize = true;
            await GetViewportInterop().ObserveAsync(_svgElement);
        }
        catch (JSDisconnectedException)
        {
            _autoFitOnResize = false;
            return false;
        }
        catch (ObjectDisposedException)
        {
            _autoFitOnResize = false;
            return false;
        }
        catch (InvalidOperationException)
        {
            // JavaScript interop is unavailable during static rendering/prerender.
            _autoFitOnResize = false;
            return false;
        }
        finally
        {
            _fitSemaphore.Release();
        }

        await InvokeAsync(StateHasChanged);
        return true;
    }

    private DrawingCanvasViewportInterop GetViewportInterop()
        => _viewportInterop ??= new DrawingCanvasViewportInterop(JsRuntime, HandleViewportResizedAsync);

    private async Task HandleViewportResizedAsync(double width, double height)
    {
        await InvokeAsync(async () =>
        {
            if (_disposed || !_autoFitOnResize)
                return;

            await _fitSemaphore.WaitAsync();
            var changed = false;
            try
            {
                if (!_disposed && _autoFitOnResize &&
                    TryCalculateFitTransform(EnumerateFitElements(_elements), width, height, _autoFitPadding, out var transform))
                {
                    ApplyFitTransform(transform);
                    changed = true;
                }
            }
            finally
            {
                _fitSemaphore.Release();
            }

            if (changed && !_disposed)
                StateHasChanged();
        });
    }

    private void ApplyFitTransform(FitTransform transform)
    {
        _scale = transform.Scale;
        _pan.Dx = transform.PanX;
        _pan.Dy = transform.PanY;
        _activePan = new();
    }

    private static IEnumerable<IDrawingShape> EnumerateFitElements(IEnumerable<IDrawingShape> roots)
    {
        var visited = new HashSet<IDrawingShape>(ReferenceEqualityComparer.Instance);
        var pending = new Stack<IDrawingShape>(roots.Reverse());

        while (pending.TryPop(out var element))
        {
            if (!visited.Add(element))
                continue;

            yield return element;

            if (element is IDiagramElementContainer diagramContainer)
            {
                foreach (var child in diagramContainer.DiagramElements.Reverse())
                    pending.Push(child);
            }

            if (element is IDiagramBoundaryContainer boundaryContainer)
            {
                foreach (var child in boundaryContainer.BoundaryNodes.Reverse())
                    pending.Push(child);
            }
        }
    }

    private static bool TryCalculateFitTransform(
        IEnumerable<IDrawingShape> elements,
        double viewportWidth,
        double viewportHeight,
        double padding,
        out FitTransform transform)
    {
        transform = default;
        if (!double.IsFinite(viewportWidth) || !double.IsFinite(viewportHeight) ||
            !double.IsFinite(padding) || viewportWidth <= 0 || viewportHeight <= 0 || padding < 0)
        {
            return false;
        }

        var left = double.PositiveInfinity;
        var top = double.PositiveInfinity;
        var right = double.NegativeInfinity;
        var bottom = double.NegativeInfinity;
        var hasBounds = false;

        foreach (var element in elements)
        {
            var boundary = element.Boundary;
            var x2 = boundary.X + boundary.Width;
            var y2 = boundary.Y + boundary.Height;
            var boundaryIsFinite = double.IsFinite(boundary.X) && double.IsFinite(boundary.Y) &&
                double.IsFinite(x2) && double.IsFinite(y2);

            var strokeWidth = Math.Max(
                double.IsFinite(element.StrokeWidth.GetValueOrDefault()) ? Math.Max(0, element.StrokeWidth.GetValueOrDefault()) : 0,
                element.IsSelected && double.IsFinite(element.SelectionStrokeWidth.GetValueOrDefault())
                    ? Math.Max(0, element.SelectionStrokeWidth.GetValueOrDefault())
                    : 0);
            var outset = strokeWidth / 2;

            if (boundaryIsFinite)
            {
                IncludeFitBounds(boundary.X, boundary.Y, x2, y2, outset,
                    ref left, ref top, ref right, ref bottom, ref hasBounds);
            }

            // Connector waypoints may extend beyond an invalid endpoint boundary or the direct segment.
            if (element is IDiagramConnector connector)
            {
                var markerOutset = element is DiagramConnectorBase concreteConnector &&
                    (!string.IsNullOrWhiteSpace(concreteConnector.MarkerEnd) ||
                     !string.IsNullOrWhiteSpace(concreteConnector.MarkerStart))
                        ? strokeWidth * 10
                        : 0;
                var connectorOutset = outset + markerOutset;

                if (double.IsFinite(connector.Start.X) && double.IsFinite(connector.Start.Y))
                    IncludeFitBounds(connector.Start.X, connector.Start.Y, connector.Start.X, connector.Start.Y, connectorOutset,
                        ref left, ref top, ref right, ref bottom, ref hasBounds);

                if (double.IsFinite(connector.End.X) && double.IsFinite(connector.End.Y))
                    IncludeFitBounds(connector.End.X, connector.End.Y, connector.End.X, connector.End.Y, connectorOutset,
                        ref left, ref top, ref right, ref bottom, ref hasBounds);

                foreach (var point in connector.WayPoints)
                {
                    if (!double.IsFinite(point.X) || !double.IsFinite(point.Y))
                        continue;

                    IncludeFitBounds(point.X, point.Y, point.X, point.Y, outset,
                        ref left, ref top, ref right, ref bottom, ref hasBounds);
                }
            }
        }

        if (!hasBounds)
            return false;

        // A point or horizontal/vertical line still has a useful visual extent.
        var contentWidth = Math.Max(right - left, 1);
        var contentHeight = Math.Max(bottom - top, 1);
        var availableWidth = viewportWidth - (padding * 2);
        var availableHeight = viewportHeight - (padding * 2);
        if (availableWidth <= 0 || availableHeight <= 0)
            return false;

        var fitScale = Math.Min(availableWidth / contentWidth, availableHeight / contentHeight);
        if (!double.IsFinite(fitScale) || fitScale < 0.005)
            return false;

        // Keep tiny/single elements within a predictable maximum zoom.
        var scale = Math.Min(fitScale, 4);
        var panX = ((viewportWidth - (contentWidth * scale)) / 2) - (left * scale);
        var panY = ((viewportHeight - (contentHeight * scale)) / 2) - (top * scale);
        if (!double.IsFinite(panX) || !double.IsFinite(panY))
            return false;

        transform = new FitTransform(scale, panX, panY);
        return true;
    }

    private static void IncludeFitBounds(
        double x1, double y1, double x2, double y2, double outset,
        ref double left, ref double top, ref double right, ref double bottom, ref bool hasBounds)
    {
        left = Math.Min(left, Math.Min(x1, x2) - outset);
        top = Math.Min(top, Math.Min(y1, y2) - outset);
        right = Math.Max(right, Math.Max(x1, x2) + outset);
        bottom = Math.Max(bottom, Math.Max(y1, y2) + outset);
        hasBounds = true;
    }

    private readonly record struct FitTransform(double Scale, double PanX, double PanY);

    public void ResetScale()
    {
        _autoFitOnResize = false;
        SetScale(1, new DiagramPoint());
    }

    public void ResetPan()
    {
        _autoFitOnResize = false;
        _pan = new();
    }

    public DiagramPoint ScreenToDiagram(ScreenPoint point)
    {
        return ScreenToDiagram(point, SnapSize);
    }

    public DiagramPoint ScreenToDiagram(ScreenPoint point, int? snapSize = null)
    {
        var x = (point.X - _pan.Dx) / _scale;
        var y = (point.Y - _pan.Dy) / _scale;

        var newPoint = new DiagramPoint(x, y);

        if (snapSize is null)
            return newPoint;

        return SnapToGrid(newPoint, snapSize.Value);
    }

    public ScreenPoint DiagramToScreen(DiagramPoint point)
    {
        var x = point.X * _scale + _pan.Dx;
        var y = point.Y * _scale + _pan.Dy;

        return new ScreenPoint(x, y);
    }

    #region Event Handlers

    private void HandlePointerCancel(PointerEventArgs args)
    {
        _shouldRender = false;
        PointerCancel?.Invoke(this, args);

#if DEBUG && LOG_POINTER_EVENTS
        LogEvent("Canvas.PointerCancel", args);
#endif
    }

    private void HandlePointerDown(PointerEventArgs args)
    {
        _shouldRender = false;
        UpdateSelection(ScreenToDiagram(args.ToOffsetPoint()), args.CtrlKey);

        PointerDown?.Invoke(this, args);

#if DEBUG && LOG_POINTER_EVENTS
        LogEvent("Canvas.PointerDown", args);
#endif
    }

    private void HandlePointerEnter(PointerEventArgs args)
    {
        _shouldRender = false;
        PointerEnter?.Invoke(this, args);

#if DEBUG && LOG_POINTER_EVENTS
        LogEvent("Canvas.PointerEnter", args);
#endif
    }

    private void HandlePointerLeave(PointerEventArgs args)
    {
        _shouldRender = false;
        PointerLeave?.Invoke(this, args);

#if DEBUG && LOG_POINTER_EVENTS
        LogEvent("Canvas.PointerLeave", args);
#endif
    }

    private void HandlePointerMove(PointerEventArgs args)
    {
        _shouldRender = false;
        PointerMove?.Invoke(this, args);

#if DEBUG && LOG_POINTER_EVENTS
        //LogEvent("Canvas.PointerMove", args);
#endif
    }

    private void HandlePointerOut(PointerEventArgs args)
    {
        _shouldRender = false;
        PointerOut?.Invoke(this, args);

#if DEBUG && LOG_POINTER_EVENTS
        LogEvent("Canvas.PointerOut", args);
#endif
    }

    private void HandlePointerOver(PointerEventArgs args)
    {
        _shouldRender = false;
        PointerOver?.Invoke(this, args);

#if DEBUG && LOG_POINTER_EVENTS
        LogEvent("Canvas.PointerOver", args);
#endif
    }

    private void HandlePointerUp(PointerEventArgs args)
    {
        //if (!ClearSelection())
        //{
        //    // if no selection is cleared, there is no need to re-render.
        //    _shouldRender = false;
        //}
        _shouldRender = false;
        PointerUp?.Invoke(this, args);

#if DEBUG && LOG_POINTER_EVENTS
        LogEvent("Canvas.PointerUp", args);
#endif
    }

    private void HandleMouseWheel(WheelEventArgs args)
    {
        _shouldRender = false;
        MouseWheel?.Invoke(this, args);

#if DEBUG && LOG_POINTER_EVENTS
        LogEvent("Canvas.MouseWheel", args);
#endif
    }

    private void HandleKeyDown(KeyboardEventArgs args)
    {
        _shouldRender = false;
        HandleFocusedElementKeyDown(args);
        KeyDown?.Invoke(this, args);

#if DEBUG && LOG_KEYBOARD_EVENTS
        LogEvent("Canvas.KeyDown", args);
#endif
    }

    private void HandleKeyUp(KeyboardEventArgs args)
    {
        _shouldRender = false;
        KeyUp?.Invoke(this, args);

#if DEBUG && LOG_KEYBOARD_EVENTS
        LogEvent("Canvas.KeyUp", args);
#endif
    }

#if DEBUG

    private static void LogEvent(string eventName, PointerEventArgs args)
    {
#if LOG_POINTER_EVENT_DETAILS
        Console.WriteLine($"{eventName}:");
        Console.WriteLine($"PointerId: {args.PointerId}");
        Console.WriteLine($"PointerType: {args.PointerType}");
        Console.WriteLine($"ClientX: {args.ClientX}");
        Console.WriteLine($"ClientY: {args.ClientY}");
        Console.WriteLine($"OffsetX: {args.OffsetX}");
        Console.WriteLine($"OffsetY: {args.OffsetY}");
        Console.WriteLine($"Shift: {args.ShiftKey}, Control: {args.CtrlKey}, Alt: {args.AltKey}");
#else
        Console.WriteLine($"{eventName}");
#endif
    }

    private static void LogEvent(string eventName, WheelEventArgs args)
    {
#if LOG_POINTER_EVENT_DETAILS
        Console.WriteLine($"{eventName}:");
        Console.WriteLine($"DeltaX: {args.DeltaX}");
        Console.WriteLine($"DeltaY: {args.DeltaY}");
        Console.WriteLine($"DeltaMode: {args.DeltaMode}");
        Console.WriteLine($"ClientX: {args.ClientX}");
        Console.WriteLine($"ClientY: {args.ClientY}");
        Console.WriteLine($"OffsetX: {args.OffsetX}");
        Console.WriteLine($"OffsetY: {args.OffsetY}");
        Console.WriteLine($"Shift: {args.ShiftKey}, Control: {args.CtrlKey}, Alt: {args.AltKey}");
#else
        Console.WriteLine($"{eventName}");
#endif
    }

    private static void LogEvent(string eventName, KeyboardEventArgs args)
    {
#if LOG_KEYBOARD_EVENT_DETAILS
        Console.WriteLine($"{eventName}:");
        Console.WriteLine($"Code: {args.Code}");
        Console.WriteLine($"Repeat: {args.Repeat}");
        Console.WriteLine($"Key: {args.Key}");
#else
        Console.WriteLine($"{eventName}");
#endif
    }

#endif

    #endregion

    //private void ActivateDragTool()
    //{
    //    var tool = new DragTool();
    //    tool.Register(this);

    //    _internalTools.Add(tool);
    //}

    //private void DeactivateDragTool() => DeactivateTool<DragTool>();

    private void ActivateScaleTool()
    {
        var tool = new ScaleTool();
        ActivateTool(tool);
    }

    private void DeactivateScaleTool() => DeactivateTool<ScaleTool>();

    private DiagramPoint SnapToGrid(DiagramPoint point, int snapSize)
    {
        if (snapSize <= 0)
            return point;

        return new DiagramPoint(Math.Round((double)point.X / snapSize) * snapSize, Math.Round((double)point.Y / snapSize) * snapSize);
    }

    private void ToolOperationCompleted(object? sender, EventArgs e)
    {
        InvokeAsync(OnToolOperationCompleted.InvokeAsync);
    }

    private void UpdateSelection(DiagramPoint point, bool addToSelections)
    {
        if (Tool is not null)
        {
            ClearSelection();
            return;
        }

        var elements = GetShapesAt(point);
        var topMostElement = elements.FirstOrDefault();
        
        if (topMostElement is null)
            ClearSelection();
        else
            SelectElement(topMostElement, addToSelections);
    }

}
