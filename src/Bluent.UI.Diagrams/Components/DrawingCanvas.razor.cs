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
using System.ComponentModel;
using System.Globalization;

namespace Bluent.UI.Diagrams.Components;

public partial class DrawingCanvas : IDisposable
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

    internal virtual IEnumerable<IDrawingShape> GetShapesAt(DiagramPoint point)
    {
        // Check selected elements first
        foreach (var el in Elements.OrderBy(x => !x.IsSelected))
        {
            if (el.Boundary.Contains(point))
                yield return el;
        }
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

    void IDisposable.Dispose()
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


    public void ResetScale()
    {
        SetScale(1, new DiagramPoint());
    }

    public void ResetPan()
    {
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
