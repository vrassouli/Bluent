using Bluent.UI.Diagrams.Commands.Diagram;
using Bluent.UI.Diagrams.Elements;
using Bluent.UI.Diagrams.Elements.Diagram;
using Bluent.UI.Diagrams.Extensions;
using Microsoft.AspNetCore.Components.Web;
using System.Xml.Linq;

namespace Bluent.UI.Diagrams.Tools.Drawings.Diagram;

public abstract class DrawDiagramNodeTool<TNode> : DiagramSinglePointerToolBase
    where TNode : DiagramNodeBase, new()
{
    private const string _defaultCursor = "crosshair";
    private TNode? _node;
    private IDiagramContainer? _container;
    private DiagramPoint? _startPoint;

    public string Text { get; }

    public DrawDiagramNodeTool(string text)
    {
        Text = text;
        Cursor = _defaultCursor;
    }

    protected override void OnTargetPointerAvailable(PointerEventArgs e) { }
    protected override void OnTargetPointerUp(PointerEventArgs e)
    {
        if (_node is null || _container is null)
            return;

        var node = _node;
        var container = _container;

        container.RemoveDiagramElement(node);
        Canvas.ExecuteCommand(new AddDiagramElementCommand(container, node));
    }

    protected override void OnPointerMove(PointerEventArgs e)
    {
        if (_node is null)
        {
            var point = Canvas.ScreenToDiagram(e.ToOffsetPoint());

            var elements = Diagram.GetElementsAt(point);
            var container = elements.FirstOrDefault() as IDiagramContainer;

            if (container is null || !container.CanContain<TNode>())
                Cursor = "not-allowed";
            else
                Cursor = _defaultCursor;
        }

        base.OnPointerMove(e);
    }

    protected override void OnTargetPointerMove(PointerEventArgs e)
    {

        if (_node is null)
        {
            var startPoint = Canvas.ScreenToDiagram(Pointers.First().ToOffsetPoint());

            var elements = Diagram.GetElementsAt(startPoint);
            var container = elements.FirstOrDefault() as IDiagramContainer;

            if (container is null || !container.CanContain<TNode>())
            {
                return;
            }

            _startPoint = startPoint;
            _node = new TNode
            {
                X = startPoint.X,
                Y = startPoint.Y,
                Text = Text
            };
            _container = container;
            _container.AddDiagramElement(_node);
        }

        var endPoint = Canvas.ScreenToDiagram(e.ToOffsetPoint());
        var start = _startPoint ?? new DiagramPoint(_node.X, _node.Y);
        var width = endPoint.X - start.X;
        var height = endPoint.Y - start.Y;

        _node.X = Math.Min(start.X, endPoint.X);
        _node.Y = Math.Min(start.Y, endPoint.Y);
        _node.Width = Math.Abs(width);
        _node.Height = Math.Abs(height);
    }

    protected override void OnTargetPointerUnavailable()
    {
        _node = null;
        _container = null;
        _startPoint = null;
    }

    protected override void OnTargetPointerCancelled()
    {
        if (_node is not null && _container is not null)
            _container.RemoveDiagramElement(_node);

        _node = null;
        _container = null;
        _startPoint = null;
    }
}
