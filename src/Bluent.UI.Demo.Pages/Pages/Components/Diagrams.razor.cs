using Bluent.Core;
using Bluent.UI.Diagrams.Commands.Basic;
using Bluent.UI.Diagrams.Commands.Diagram;
using Bluent.UI.Diagrams.Components;
using Bluent.UI.Diagrams.Elements;
using Bluent.UI.Diagrams.Elements.Basic;
using Bluent.UI.Diagrams.Elements.Diagram;
using Bluent.UI.Diagrams.Tools;
using Bluent.UI.Diagrams.Tools.Drawings.Basic;
using Bluent.UI.Diagrams.Tools.Drawings.Diagram;
using Bluent.UI.Diagrams.Tools.Utilities;

namespace Bluent.UI.Demo.Pages.Components;

public partial class Diagrams
{
    private bool _canUndo;
    private bool _canRedo;

    private CommandManager _commandManager;
    private IDiagramTool? _tool;
    private Diagram? _canvas;
    private string _fitStatus = "Loading the sample process diagram...";
    private bool _sampleLoaded;

    private IDiagramTool? Tool
    {
        get => _tool;
        set
        {
            if (_tool != value)
            {
                UnbindToolEvents();

                _tool = value;

                BindToolEvents();
            }
        }
    }

    public Diagrams()
    {
        _commandManager = new();
        _commandManager.CommandExecuted += OnCommandExecuted;
    }

    private string _selectionStatus = "Select a diagram node or connector to observe selection changes.";

    private Task OnDiagramSelectionChanged(IEnumerable<IDrawingShape> selectedElements)
    {
        _selectionStatus = $"OnSelectionChanged reported {selectedElements.Count()} selected element(s).";
        return Task.CompletedTask;
    }

    private void OnCommandExecuted(object? sender, EventArgs e)
    {
        if (_canUndo != _commandManager.CanUndo || _canRedo != _commandManager.CanRedo)
        {
            _canUndo = _commandManager.CanUndo;
            _canRedo = _commandManager.CanRedo;

            StateHasChanged();
        }
    }

    private void Undo()
    {
        _commandManager.Undo();
    }

    private void Redo()
    {
        _commandManager.Redo();
    }

    private void DeselectTool() => Tool = null;
    private void SelectAreaSelectTool() => Tool = new DiagramAreaSelectTool();
    private void SelectRectTool() => Tool = new DrawRectangleNodeTool() { };
    private void SelectRectContainerTool() => Tool = new DrawRectangleContainerNodeTool() { };
    private void SelectCircleTool() => Tool = new DrawCircleNodeTool() { };
    private void SelectBoundaryCircleTool() => Tool = new DrawBoundaryCircleNodeTool() { };
    private void SelectConnectorTool() => Tool = new DrawDiagramConnectorTool() { };
    private void ToolOperationCompleted()
    {
        if (Tool is not InkToShapeTool)
            Tool = null;
    }

    private void UnbindToolEvents()
    {
        if (_tool is InkToShapeTool inkToShapeTool)
            inkToShapeTool.OnShapeDetected -= OnShapeDetected;
    }

    private void BindToolEvents()
    {
        if (_tool is InkToShapeTool inkToShapeTool)
            inkToShapeTool.OnShapeDetected += OnShapeDetected;
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        await base.OnAfterRenderAsync(firstRender);

        if (firstRender && _canvas is not null && !_sampleLoaded)
        {
            _sampleLoaded = true;
            LoadFitSample();
            _fitStatus = await _canvas.FitToViewportAsync(40)
                ? "The full process diagram is fitted to the viewport."
                : "The diagram is ready. Use Fit to viewport when the canvas has a measurable size.";
            StateHasChanged();
        }
    }

    private async Task FitToViewport()
    {
        if (_canvas is null)
            return;

        _fitStatus = await _canvas.FitToViewportAsync(40)
            ? "The full process diagram is fitted to the viewport."
            : "Fit could not run yet. Check that the canvas has a visible size and contains drawable elements.";
    }

    private void LoadFitSample()
    {
        if (_canvas is null || _sampleLoaded == false)
            return;

        var start = new CircleNode { X = -260, Y = 220, Width = 72, Height = 72, Text = "Start" };
        var intake = new RectangleNode { X = -80, Y = 205, Width = 180, Height = 100, Text = "Register request" };
        var review = new RectangleNode { X = 190, Y = 205, Width = 180, Height = 100, Text = "Review" };
        var gateway = new RectangleNode { X = 460, Y = 205, Width = 150, Height = 100, Text = "Decision" };
        var approve = new RectangleNode { X = 735, Y = 70, Width = 185, Height = 100, Text = "Approve" };
        var revise = new RectangleNode { X = 735, Y = 365, Width = 185, Height = 100, Text = "Request changes" };
        var done = new CircleNode { X = 1050, Y = 215, Width = 82, Height = 82, Text = "Done" };

        foreach (var node in new DiagramNodeBase[] { start, intake, review, gateway, approve, revise, done })
            _canvas.AddDiagramElement(node);

        Connect(start, intake);
        Connect(intake, review);
        Connect(review, gateway);
        Connect(gateway, approve, new DiagramPoint(670, 255), new DiagramPoint(670, 120));
        Connect(gateway, revise, new DiagramPoint(670, 255), new DiagramPoint(670, 415));
        // A deliberate review loop exercises cyclic process bounds and routed connector waypoints.
        Connect(revise, review, new DiagramPoint(650, 500), new DiagramPoint(280, 500));
        Connect(approve, done, new DiagramPoint(985, 120), new DiagramPoint(1090, 120), new DiagramPoint(1090, 255));
    }

    private void Connect(
        DiagramNodeBase source,
        DiagramNodeBase target,
        params DiagramPoint[] waypoints)
    {
        var sourceConnector = (IHasOutgoingConnector)source;
        var targetConnector = (IHasIncomingConnector)target;
        var connector = new DemoDiagramConnector(sourceConnector, source.Boundary.Center)
        {
            End = target.Boundary.Center
        };
        connector.SetWayPoints(waypoints);
        _canvas!.ExecuteCommand(new AddDiagramConnectorCommand(_canvas, sourceConnector, targetConnector, connector));
    }

    private sealed class DemoDiagramConnector : DiagramConnectorBase
    {
        public DemoDiagramConnector(IHasOutgoingConnector source, DiagramPoint start)
            : base(source, start)
        {
            Stroke = "var(--colorNeutralStroke1)";
            StrokeWidth = 2;
        }
    }
    private void OnShapeDetected(object? sender, ShapeDetectionResult e)
    {
        // if (_canvas is null)
        //     return;

        //IDrawingElement? element = null;

        //if (e.Shape == CommonShapes.Circle)
        //{
        //    var r = DiagramPoint.GetDistance(e.StartPoint, e.CenterPoint);
        //    element = new CircleElement(e.CenterPoint.X, e.CenterPoint.Y, r);
        //}
        //else if (e.Shape == CommonShapes.Rectangle)
        //{
        //    var width = Math.Abs((e.CenterPoint - e.StartPoint).Dx * 2);
        //    var height = Math.Abs((e.CenterPoint - e.StartPoint).Dy * 2);
        //    element = new RectElement(e.StartPoint.X, e.StartPoint.Y, width, height);
        //}
        //else if (e.Shape == CommonShapes.Diamond)
        //{
        //    var width = Math.Abs((e.CenterPoint - e.StartPoint).Dx * 2);
        //    var height = Math.Abs((e.CenterPoint - e.StartPoint).Dy * 2);
        //    element = new DiamondElement(e.StartPoint.X, e.StartPoint.Y, width, height);
        //}

        //if (element is not null)
        //{
        //    element.Stroke = StrokeColor;
        //    element.StrokeWidth = StrokeWidth;
        //    element.Fill = FillColor;
        //    _canvas.ExecuteCommand(new AddElementCommand(_canvas, element));
        //}
    }
}
