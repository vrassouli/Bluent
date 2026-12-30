using Microsoft.AspNetCore.Components;
using System.ComponentModel;
using System.Runtime.CompilerServices;

namespace Bluent.UI.Diagrams.Elements;

public abstract class DrawingElementBase : IDrawingElement
{
    private Distance2D _drag = new();
    private bool _isSelected;
    private string? _fill;
    private string? _stroke;
    private double? _strokeWidth;
    private string? _strokeDashArray;
    private double? _selectionStrokeWidth = 2;
    private string? _selectionStrokeDashArray = "4 3";
    private string? _selectionStroke = "#36a2eb";
    private RenderFragment? _selectionOptions;

    protected Distance2D Drag
    {
        get => _drag;
        private set
        {
            if (_drag != value)
            {
                var old = _drag;
                _drag = value;
                NotifyPropertyChanged();
            }
        }
    }
    public bool IsSelected
    {
        get => _isSelected;
        set
        {
            if (_isSelected != value)
            {
                _isSelected = value;
                NotifyPropertyChanged();
            }
        }
    }
    public string? Fill
    {
        get => _fill;
        set { if (_fill != value) { _fill = value; NotifyPropertyChanged(); } }
    }
    public string? Stroke
    {
        get => _stroke;
        set { if (_stroke != value) { _stroke = value; NotifyPropertyChanged(); } }
    }
    public double? StrokeWidth
    {
        get => _strokeWidth;
        set { if (_strokeWidth != value) { _strokeWidth = value; NotifyPropertyChanged(); } }
    }
    public string? StrokeDashArray
    {
        get => _strokeDashArray;
        set { if (_strokeDashArray != value) { _strokeDashArray = value; NotifyPropertyChanged(); } }
    }
    public virtual double? SelectionStrokeWidth
    {
        get => _selectionStrokeWidth;
        set { if (_selectionStrokeWidth != value) { _selectionStrokeWidth = value; NotifyPropertyChanged(); } }
    }
    public virtual string? SelectionStrokeDashArray
    {
        get => _selectionStrokeDashArray;
        set { if (_selectionStrokeDashArray != value) { _selectionStrokeDashArray = value; NotifyPropertyChanged(); } }
    }
    public virtual string? SelectionStroke
    {
        get => _selectionStroke;
        set { if (_selectionStroke != value) { _selectionStroke = value; NotifyPropertyChanged(); } }
    }
    public abstract Boundary Boundary { get; }
    public virtual bool AllowHorizontalDrag { get; } = true;
    public virtual bool AllowVerticalDrag { get; } = true;
    public RenderFragment? SelectionOptions
    {
        get => _selectionOptions;
        set { if (_selectionOptions != value) { _selectionOptions = value; NotifyPropertyChanged(); } }
    }

    public event PropertyChangedEventHandler? PropertyChanged;


    public virtual void PointerMovingOutside()
    {

    }

    public virtual void PointerMovingInside(DiagramPoint offset, bool direct)
    {

    }

    public abstract RenderFragment Render();
    public void RequestRender()
    {
        // this fires an event, which is captured by ElementHost, and results in Component's state to change!
        NotifyPropertyChanged();
    }
    
    //public virtual RenderFragment? RenderSelectionUptions()
    //{
    //    return builder =>
    //    {
    //        var seq = 0;
    //        builder.OpenElement(seq++, "div");
    //        builder.AddAttribute(seq++, "style", $"left: {Boundary.Right + 10}px; top: {Boundary.Y}px; padding: 5px;");
    //        builder.OpenElement(seq++, "span");
    //        builder.AddContent(seq++, "Options...");
    //        builder.CloseElement();
    //        builder.CloseElement();
    //    };
    //}

    public virtual void ApplyDrag()
    {
        Drag = new();
    }

    public void SetDrag(Distance2D drag)
    {
        Drag = drag;
    }

    public void CancelDrag() => Drag = new();

    protected void NotifyPropertyChanged([CallerMemberName] string? propertyName = null)
    {
        PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(propertyName));
    }
}
