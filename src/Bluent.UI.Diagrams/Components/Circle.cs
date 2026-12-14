using Bluent.UI.Diagrams.Elements.Basic;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Diagrams.Components;

public class Circle : ComponentBase, IDisposable
{
    private CircleElement _element = default!;
    [CascadingParameter] public DrawingCanvas Canvas { get; set; } = default!;
    [Parameter, EditorRequired] public double Cx { get; set; }
    [Parameter, EditorRequired] public double Cy { get; set; }
    [Parameter, EditorRequired] public double R { get; set; } 
    [Parameter] public double? StrokeWidth { get; set; }
    [Parameter] public string? Fill { get; set; }
    [Parameter] public string? Stroke { get; set; }

    public void Dispose()
    {
        if (Canvas is not null && _element is not null)
            Canvas.RemoveElement(_element);
    }

    protected override void OnParametersSet()
    {
        if (_element is not null)
            UpdateElement();

        base.OnParametersSet();
    }

    private void UpdateElement()
    {
        _element.CX = Cx;
        _element.CY = Cy;
        _element.R = R;
        _element.Fill = Fill;
        _element.Stroke = Stroke;
        _element.StrokeWidth = StrokeWidth;
    }

    protected override void OnInitialized()
    {
        if (Canvas is null)
            throw new InvalidOperationException($"{nameof(Circle)} should be nested inside a {nameof(DrawingCanvas)} component.");

        _element = new CircleElement(Cx, Cy, R)
        {
            Fill = Fill,
            Stroke = Stroke,
            StrokeWidth = StrokeWidth,
        };
        Canvas.AddElement(_element);
        UpdateElement();

        base.OnInitialized();
    }
}
