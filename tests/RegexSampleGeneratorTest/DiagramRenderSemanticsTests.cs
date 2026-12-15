using System.Globalization;
using System.Resources;
using System.Reflection;
using Bluent.UI.Diagrams.Components;
using Bluent.UI.Extensions;
using Bluent.UI.Diagrams.Elements;
using Bluent.UI.Diagrams.Elements.Basic;
using Bluent.UI.Diagrams.Tools;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.HtmlRendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class DiagramRenderSemanticsTests
{
    [Test]
    public void DrawingElementVisualPropertiesNotifyTheElementHost()
    {
        var element = new CircleElement(10, 20, 5);
        var changed = new List<string?>();
        element.PropertyChanged += (_, args) => changed.Add(args.PropertyName);
        element.Fill = "#123456"; element.Stroke = "#654321"; element.StrokeWidth = 3;
        element.StrokeDashArray = "2 4"; element.SelectionStroke = "#abcdef";
        element.SelectionStrokeWidth = 4; element.SelectionStrokeDashArray = "1 2";
        element.SelectionOptions = _ => { };
        Assert.That(changed, Is.EqualTo(new[]
        {
            nameof(element.Fill), nameof(element.Stroke), nameof(element.StrokeWidth),
            nameof(element.StrokeDashArray), nameof(element.SelectionStroke),
            nameof(element.SelectionStrokeWidth), nameof(element.SelectionStrokeDashArray),
            nameof(element.SelectionOptions)
        }));
    }

    [Test]
    public void CircleGeometryChangesUpdateItsBoundaryAndNotify()
    {
        var element = new CircleElement(10, 20, 5);
        var changes = new List<string?>();
        element.PropertyChanged += (_, args) => changes.Add(args.PropertyName);
        element.CX = 25; element.CY = 35; element.R = 10;
        Assert.Multiple(() =>
        {
            Assert.That(element.Boundary, Is.EqualTo(new Boundary(15, 25, 20, 20)));
            Assert.That(changes, Is.EqualTo(new[] { nameof(element.CX), nameof(element.CY), nameof(element.R) }));
        });
    }

    [Test]
    public void LineGeometryChangesUpdateItsBoundaryAndNotify()
    {
        var element = new LineElement(10, 20, 40, 60);
        var changes = new List<string?>();
        element.PropertyChanged += (_, args) => changes.Add(args.PropertyName);
        element.X1 = 15; element.Y1 = 25; element.X2 = 90; element.Y2 = 5;
        Assert.Multiple(() =>
        {
            Assert.That(element.Boundary, Is.EqualTo(new Boundary(15, 5, 75, 20)));
            Assert.That(changes, Is.EqualTo(new[] { nameof(element.X1), nameof(element.Y1), nameof(element.X2), nameof(element.Y2) }));
        });
    }

    [Test]
    public void RectangleGeometryChangesUpdateItsBoundaryAndNotify()
    {
        var element = new RectElement(10, 20, 80, 40, 4, 6);
        var changes = new List<string?>();
        element.PropertyChanged += (_, args) => changes.Add(args.PropertyName);
        element.X = 15; element.Y = 25; element.Width = 100; element.Height = 50; element.Rx = 8; element.Ry = 10;
        Assert.Multiple(() =>
        {
            Assert.That(element.Boundary, Is.EqualTo(new Boundary(15, 25, 100, 50)));
            Assert.That(changes, Is.EqualTo(new[]
            {
                nameof(element.X), nameof(element.Y), nameof(element.Width),
                nameof(element.Height), nameof(element.Rx), nameof(element.Ry)
            }));
        });
    }

    [Test]
    public void DrawingCanvasAndPrimitiveComponentParametersRemainBackwardCompatible()
    {
        Assert.Multiple(() =>
        {
            Assert.That(GetParameterNames(typeof(DrawingCanvas)), Is.EquivalentTo(new[]
            {
                "CommandManager", "ChildContent", "Defs", "Tool", "Selection", "OnToolOperationCompleted",
                "AllowDrag", "AllowPan", "AllowScale", "AllowDelete", "AllowOptions", "SnapSize",
                "SelectionPadding", "OnSelectionChanged"
            }));
            Assert.That(GetParameterNames(typeof(Circle)), Is.EquivalentTo(new[] { "Cx", "Cy", "R", "StrokeWidth", "Fill", "Stroke" }));
            Assert.That(GetParameterNames(typeof(Line)), Is.EquivalentTo(new[] { "X1", "Y1", "X2", "Y2", "StrokeWidth", "Fill", "Stroke" }));
            Assert.That(GetParameterNames(typeof(Rect)), Is.EquivalentTo(new[] { "X", "Y", "Width", "Height", "Rx", "Ry", "StrokeWidth", "Fill", "Stroke" }));
            Assert.That(typeof(IDisposable).IsAssignableFrom(typeof(DrawingCanvas)), Is.True);
        });
    }

    [Test]
    public void PointerCancellationAndToolLifecycleHaveSingleRegistrationOwnership()
    {
        var root = RepositoryRoot();
        var canvas = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Components", "DrawingCanvas.razor.cs"));
        var pointer = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Tools", "PointerToolBase.cs"));
        var diagramPointer = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Tools", "Drawings", "Diagram", "PointerToolBase.cs"));
        Assert.Multiple(() =>
        {
            Assert.That(canvas, Does.Contain("if (_allowDrag != AllowDrag || _allowPan != AllowPan)"));
            Assert.That(canvas, Does.Contain("if (_allowDrag || _allowPan)"));
            Assert.That(canvas, Does.Contain("tool.Register(this);"));
            Assert.That(canvas, Does.Contain("tool.Register(this);"+Environment.NewLine+"        _internalTools.Add(tool);"));
            Assert.That(canvas, Does.Contain("tool.Unregister();"));
            Assert.That(canvas, Does.Contain("void IDisposable.Dispose()"));
            Assert.That(pointer, Does.Contain("Canvas.PointerCancel += Canvas_OnPointerCancel;"));
            Assert.That(pointer, Does.Contain("protected virtual void OnPointerCancel(PointerEventArgs e)"));
            Assert.That(diagramPointer, Does.Contain("Canvas.PointerCancel += Canvas_OnPointerCancel;"));
            Assert.That(diagramPointer, Does.Contain("protected virtual void OnPointerCancel(PointerEventArgs e)"));
        });
    }

    [Test]
    public void PointerUpCommitsWhileLeaveAndCancelRollback()
    {
        var root = RepositoryRoot();
        var drawingBase = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Tools", "SinglePointerToolBase.cs"));
        var diagramBase = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Tools", "Drawings", "Diagram", "DiagramSinglePointerToolBase.cs"));
        Assert.Multiple(() =>
        {
            Assert.That(drawingBase, Does.Contain("protected override void OnPointerUp(PointerEventArgs e)"));
            Assert.That(drawingBase, Does.Contain("_pointerId = null;"+Environment.NewLine+"            OnTargetPointerUnavailable();"));
            Assert.That(drawingBase, Does.Contain("protected override void OnPointerLeave(PointerEventArgs e)"));
            Assert.That(drawingBase, Does.Contain("_pointerId = null;"+Environment.NewLine+"            OnTargetPointerCancelled();"));
            Assert.That(diagramBase, Does.Contain("OnTargetPointerUp(e);"+Environment.NewLine+"            NotifyCompleted();"+Environment.NewLine+"            OnTargetPointerUnavailable();"));
            Assert.That(diagramBase, Does.Contain("_pointerId = null;"+Environment.NewLine+"            OnTargetPointerCancelled();"));
        });
    }

    [Test]
    public void CanvasAccessibilityAndCancellationCleanupRemainExplicit()
    {
        var root = RepositoryRoot();
        var markup = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Components", "DrawingCanvas.razor"));
        var styles = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Styles", "_canvas.scss"));
        var cursor = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Components", "CursorLocation.razor.cs"));
        var selection = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Components", "Internals", "ElementSelection.razor.cs"));
        var nodeTool = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Tools", "Drawings", "Diagram", "DrawDiagramNodeTool.cs"));
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"group\""));
            Assert.That(styles, Does.Contain("&:focus-visible"));
            Assert.That(styles, Does.Contain("outline: 2px solid var(--colorStrokeFocus2, Highlight)"));
            Assert.That(styles, Does.Contain("@media (forced-colors: active)"));
            Assert.That(styles, Does.Contain("outline-color: Highlight"));
            Assert.That(cursor, Does.Contain("Canvas.PointerMove -= OnPointerMove;"));
            Assert.That(cursor, Does.Contain("Canvas.PointerOut -= OnPointerOut;"));
            Assert.That(cursor, Does.Not.Contain("Canvas.PointerMove -= OnPointerMove;"+Environment.NewLine+"        Canvas.PointerMove -= OnPointerMove;"));
            Assert.That(selection, Does.Contain("updatable.UpdatePoint(_point, _point.Point);"));
            Assert.That(selection, Does.Contain("Cancel();"+Environment.NewLine+Environment.NewLine+"        if (Canvas is null)"));
            Assert.That(nodeTool, Does.Contain("_container.AddDiagramElement(_node);"));
            Assert.That(nodeTool, Does.Contain("Canvas.ExecuteCommand(new AddDiagramElementCommand(container, node));"));
            Assert.That(nodeTool, Does.Contain("_container.RemoveDiagramElement(_node);"));
        });
    }

    [Test]
    public void DrawingElementsExposeKeyboardTargetsAndAccessibleInstructions()
    {
        var root = RepositoryRoot();
        var canvas = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Components", "DrawingCanvas.razor.cs"));
        var canvasMarkup = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Components", "DrawingCanvas.razor"));
        var elementHost = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Components", "Internals", "ElementHost.razor"));
        var elementHostCode = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Components", "Internals", "ElementHost.razor.cs"));
        var demoMarkup = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "Diagrams.razor"));
        var styles = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Styles", "_canvas.scss"));

        Assert.Multiple(() =>
        {
            Assert.That(canvasMarkup, Does.Contain("aria-label=\"@Localizer[\"DrawingSurface\"]\""));
            Assert.That(canvasMarkup, Does.Contain("aria-description=\"@GetKeyboardInstructions()\""));
            Assert.That(elementHost, Does.Contain("role=\"group\""));
            Assert.That(elementHost, Does.Contain("tabindex=\"0\""));
            Assert.That(elementHost, Does.Contain("aria-label=\"@Canvas.GetAccessibleElementLabel(Element)\""));
            Assert.That(elementHost, Does.Contain("aria-keyshortcuts=\"@Canvas.GetElementKeyboardShortcuts()\""));
            Assert.That(elementHostCode, Does.Contain("Canvas.FocusElement(Element);"));
            Assert.That(elementHostCode, Does.Contain("Canvas.BlurElement(Element);"));
            Assert.That(elementHostCode, Does.Contain("Canvas?.BlurElement(_element);"));
            Assert.That(demoMarkup, Does.Contain("OnToolOperationCompleted=\"ToolOperationCompleted\""));
            Assert.That(canvas, Does.Contain("using Microsoft.Extensions.Localization;"));
            Assert.That(canvas, Does.Contain("IStringLocalizer<DiagramResources> Localizer"));
            Assert.That(canvas, Does.Contain("Localizer[\"KeyboardTab\"]"));
            Assert.That(canvas, Does.Contain("case \"Enter\":"));
            Assert.That(canvas, Does.Contain("case \"Escape\":"));
            Assert.That(canvas, Does.Contain("case \"ArrowUp\":"));
            Assert.That(canvas, Does.Contain("case \"ArrowRight\":"));
            Assert.That(canvas, Does.Contain("new DragElementsCommand(movable, new Distance2D(dx, dy))"));
            Assert.That(canvas, Does.Contain("Selection == SelectionMode.None"));
            Assert.That(canvas.Split("if (Selection == SelectionMode.None || Tool is not null)").Length - 1, Is.EqualTo(2));
            Assert.That(styles, Does.Contain(".bui-drawing-element:focus-visible .bui-drawing-element-focus-ring"));
            Assert.That(styles, Does.Contain("stroke: Highlight"));
        });
    }

    [Test]
    public void DiagramAccessibleResourcesAreLocalizedForEnglishAndPersian()
    {
        var resources = new ResourceManager(
            "Bluent.UI.Diagrams.Resources.DiagramResources",
            typeof(DrawingCanvas).Assembly);
        var english = CultureInfo.GetCultureInfo("en");
        var persian = CultureInfo.GetCultureInfo("fa-IR");
        var keys = new[]
        {
            "DrawingSurface",
            "RectangleElement",
            "CircleElement",
            "LineElement",
            "DiamondElement",
            "DiagramConnectorElement",
            "DiagramNodeElement",
            "DiagramNodeWithText",
            "DrawingElementWithName",
            "ElementBounds",
            "SelectedSuffix",
            "KeyboardTab",
            "KeyboardEnter",
            "KeyboardEscape",
            "KeyboardArrowKeys",
            "KeyboardDelete"
        };

        foreach (var key in keys)
        {
            var englishValue = resources.GetString(key, english);
            var persianValue = resources.GetString(key, persian);
            Assert.That(englishValue, Is.Not.Null.And.Not.Empty, $"Missing English resource: {key}");
            Assert.That(persianValue, Is.Not.Null.And.Not.Empty, $"Missing fa-IR resource: {key}");
            Assert.That(persianValue, Is.Not.EqualTo(englishValue), $"Untranslated fa-IR resource: {key}");
            Assert.That(persianValue!.Any(character => character is >= '\u0600' and <= '\u06FF'), Is.True, $"fa-IR resource is not Persian-script text: {key}");
        }

}

    [Test]
    public void DrawingDemosUseUniqueLabelTargetsAndNamedCanvasGroups()
    {
        var root = RepositoryRoot();
        var drawings = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "DrawingCanvases.razor"));
        var diagrams = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "Diagrams.razor"));
        Assert.Multiple(() =>
        {
            Assert.That(drawings, Does.Contain("id=\"fill-color\""));
            Assert.That(drawings, Does.Contain("for=\"fill-color\""));
            Assert.That(drawings, Does.Contain("id=\"stroke-color\""));
            Assert.That(drawings, Does.Contain("for=\"stroke-color\""));
            Assert.That(drawings, Does.Contain("aria-label=\"Freeform drawing canvas\""));
            Assert.That(drawings, Does.Contain("Fill color"));
            Assert.That(drawings, Does.Contain("Stroke color"));
            Assert.That(drawings, Does.Contain("Pointer tool"));
            Assert.That(drawings, Does.Contain("Area selection tool"));
            Assert.That(drawings, Does.Contain("Line tool"));
            Assert.That(drawings, Does.Contain("Rectangle tool"));
            Assert.That(drawings, Does.Contain("Circle tool"));
            Assert.That(drawings, Does.Contain("Diamond tool"));
            Assert.That(drawings, Does.Contain("Undo"));
            Assert.That(drawings, Does.Contain("Redo"));
            Assert.That(drawings, Does.Contain("Ink to shape tool"));
            Assert.That(drawings, Does.Contain("Stroke thickness"));
            Assert.That(diagrams, Does.Contain("aria-label=\"Interactive diagram editor\""));
        });
    }
    [Test]
    public void DrawingToolUnregisterRollsBackPreviewsAndSelectionLeaveDoesNotCommit()
    {
        var root = RepositoryRoot();
        var drawingBase = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Tools", "Drawings", "ElementDrawingToolBase.cs"));
        var circle = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Tools", "Drawings", "Basic", "DrawCircleTool.cs"));
        var line = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Tools", "Drawings", "Basic", "DrawLineTool.cs"));
        var rectangle = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Tools", "Drawings", "Basic", "DrawRectTool.cs"));
        var diamond = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Tools", "Drawings", "Basic", "DrawDiamondTool.cs"));
        var area = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Tools", "AreaSelectTool.cs"));
        var node = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Diagrams", "Tools", "Drawings", "Diagram", "DrawDiagramNodeTool.cs"));

        Assert.Multiple(() =>
        {
            Assert.That(drawingBase, Does.Contain("protected virtual void OnUnregister()"));
            Assert.That(drawingBase, Does.Contain("finally"));
            Assert.That(drawingBase, Does.Contain("Canvas = null;"));
            Assert.That(circle, Does.Contain("protected override void OnUnregister() => Cancel();"));
            Assert.That(line, Does.Contain("protected override void OnUnregister() => Cancel();"));
            Assert.That(rectangle, Does.Contain("protected override void OnUnregister() => Cancel();"));
            Assert.That(diamond, Does.Contain("protected override void OnUnregister() => Cancel();"));
            Assert.That(area, Does.Contain("private void OnPointerUp"));
            Assert.That(area, Does.Contain("private void OnPointerLeave"));
            Assert.That(area, Does.Contain("if (e.PointerId == _pointerId)"+Environment.NewLine+"            Cancel();"));
            Assert.That(node, Does.Contain("_startPoint = startPoint;"));
            Assert.That(node, Does.Contain("_node.X = Math.Min(start.X, endPoint.X);"));
            Assert.That(node, Does.Contain("_node.Y = Math.Min(start.Y, endPoint.Y);"));
            Assert.That(node, Does.Contain("_node.Width = Math.Abs(width);"));
            Assert.That(node, Does.Contain("_node.Height = Math.Abs(height);"));
        });
    }
    [Test]
    public async Task CircleRerendersWhenItsParametersChangeAfterInitialization()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        DrawingCanvasTestHost? host = null;
        HtmlRootComponent root = default;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            root = await renderer.RenderComponentAsync<DrawingCanvasTestHost>(ParameterView.FromDictionary(new Dictionary<string, object?>
            {
                [nameof(DrawingCanvasTestHost.OnReference)] = (Action<DrawingCanvasTestHost>)(instance => host = instance)
            }));
            await root.QuiescenceTask;
        });
        Assert.That(host, Is.Not.Null);
        var initial = await renderer.Dispatcher.InvokeAsync(root.ToHtmlString);
        Assert.That(initial, Does.Contain("cx=\"10\""));
        Assert.That(initial, Does.Contain("r=\"5\""));
        Assert.That(initial, Does.Contain("role=\"group\""));
        Assert.That(initial, Does.Contain("aria-label=\"Test drawing canvas\""));
        await renderer.Dispatcher.InvokeAsync(() => host!.UpdateCircleAsync(42, 35, 9, "#123456"));
        var updated = await renderer.Dispatcher.InvokeAsync(root.ToHtmlString);
        Assert.Multiple(() =>
        {
            Assert.That(updated, Does.Contain("cx=\"42\""));
            Assert.That(updated, Does.Contain("cy=\"35\""));
            Assert.That(updated, Does.Contain("r=\"9\""));
            Assert.That(updated, Does.Contain("fill=\"#123456\""));
            Assert.That(updated, Does.Not.Contain("cx=\"10\""));
        });
    }

    [Test]
    public async Task LineAndRectRerenderWhenTheirParametersChangeAfterInitialization()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        BasicShapesTestHost? host = null;
        HtmlRootComponent root = default;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            root = await renderer.RenderComponentAsync<BasicShapesTestHost>(ParameterView.FromDictionary(new Dictionary<string, object?>
            {
                [nameof(BasicShapesTestHost.OnReference)] = (Action<BasicShapesTestHost>)(instance => host = instance)
            }));
            await root.QuiescenceTask;
        });

        var initial = await renderer.Dispatcher.InvokeAsync(root.ToHtmlString);
        Assert.Multiple(() =>
        {
            Assert.That(initial, Does.Contain(@"x1=""30"""));
            Assert.That(initial, Does.Contain(@"y1=""40"""));
            Assert.That(initial, Does.Contain(@"x2=""80"""));
            Assert.That(initial, Does.Contain(@"y2=""90"""));
            Assert.That(initial, Does.Contain(@"x=""100"""));
            Assert.That(initial, Does.Contain(@"y=""110"""));
            Assert.That(initial, Does.Contain(@"width=""120"""));
            Assert.That(initial, Does.Contain(@"height=""60"""));
            Assert.That(initial, Does.Contain(@"rx=""4"""));
            Assert.That(initial, Does.Contain(@"ry=""6"""));
        });

        await renderer.Dispatcher.InvokeAsync(host!.UpdateShapesAsync);
        var updated = await renderer.Dispatcher.InvokeAsync(root.ToHtmlString);
        Assert.Multiple(() =>
        {
            Assert.That(updated, Does.Contain(@"x1=""50"""));
            Assert.That(updated, Does.Contain(@"y1=""60"""));
            Assert.That(updated, Does.Contain(@"x2=""140"""));
            Assert.That(updated, Does.Contain(@"y2=""20"""));
            Assert.That(updated, Does.Contain(@"stroke=""#abcdef"""));
            Assert.That(updated, Does.Contain(@"stroke-width=""3"""));
            Assert.That(updated, Does.Contain(@"x=""125"""));
            Assert.That(updated, Does.Contain(@"y=""135"""));
            Assert.That(updated, Does.Contain(@"width=""150"""));
            Assert.That(updated, Does.Contain(@"height=""75"""));
            Assert.That(updated, Does.Contain(@"rx=""8"""));
            Assert.That(updated, Does.Contain(@"ry=""10"""));
            Assert.That(updated, Does.Contain(@"fill=""#123456"""));
            Assert.That(updated, Does.Not.Contain(@"x1=""30"""));
            Assert.That(updated, Does.Not.Contain(@"x=""100"""));
        });
    }

    [Test]
    public void RectangleWithoutExplicitOriginUsesZeroForItsModelBoundary()
    {
        var rectangle = new RectElement(null, null, 120, 60, null, null);
        Assert.That(rectangle.Boundary, Is.EqualTo(new Boundary(0, 0, 120, 60)));
        Assert.That(rectangle.Rx, Is.Null);
        Assert.That(rectangle.Ry, Is.Null);
    }
    [Test]
    public async Task DragOnlyRegistersOnceAndDisablingItDetachesThePointerHandler()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        DrawingCanvasTestHost? host = null;
        HtmlRootComponent root = default;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            root = await renderer.RenderComponentAsync<DrawingCanvasTestHost>(ParameterView.FromDictionary(new Dictionary<string, object?>
            {
                [nameof(DrawingCanvasTestHost.AllowDrag)] = true,
                [nameof(DrawingCanvasTestHost.OnReference)] = (Action<DrawingCanvasTestHost>)(instance => host = instance)
            }));
            await root.QuiescenceTask;
        });
        var canvas = host!.Canvas!;
        var pointerMoveField = typeof(DrawingCanvas).GetField("PointerMove", BindingFlags.Instance | BindingFlags.NonPublic);
        Assert.That(pointerMoveField, Is.Not.Null);
        var handler = (Delegate?)pointerMoveField!.GetValue(canvas);
        Assert.That(handler, Is.Not.Null, "AllowDrag=true must register the shared pointer dispatcher when AllowPan=false.");
        var dragToolHandlers = handler!.GetInvocationList().Where(item => item.Target?.GetType().Name == "DragTool").ToArray();
        Assert.That(dragToolHandlers, Has.Length.EqualTo(1), "There must be exactly one DragTool subscriber; ElementHost and other canvas observers are expected.");
        await renderer.Dispatcher.InvokeAsync(() => host.UpdateCapabilitiesAsync(false, false));
        var remainingHandlers = (Delegate?)pointerMoveField.GetValue(canvas);
        Assert.That(remainingHandlers?.GetInvocationList().Any(item => item.Target?.GetType().Name == "DragTool"), Is.Not.True, "Disabling drag and pan must detach DragTool while retaining unrelated canvas observers.");
    }

    private static string[] GetParameterNames(Type componentType)
        => componentType.GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name).OrderBy(name => name, StringComparer.Ordinal).ToArray();

    private static string RepositoryRoot()
        => Path.GetFullPath(Path.Combine(TestContext.CurrentContext.TestDirectory, "..", "..", "..", "..", ".."));

    private sealed class DrawingCanvasTestHost : ComponentBase
    {
        [Parameter] public bool AllowDrag { get; set; }
        [Parameter] public bool AllowPan { get; set; }
        [Parameter] public Action<DrawingCanvasTestHost>? OnReference { get; set; }
        public DrawingCanvas? Canvas { get; private set; }
        private double _cx = 10, _cy = 20, _radius = 5;
        private string _fill = "#ff0000";
        protected override void OnInitialized() => OnReference?.Invoke(this);

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<DrawingCanvas>(0);
            builder.AddAttribute(1, nameof(DrawingCanvas.AllowDrag), AllowDrag);
            builder.AddAttribute(2, nameof(DrawingCanvas.AllowPan), AllowPan);
            builder.AddAttribute(3, nameof(DrawingCanvas.AdditionalAttributes), new Dictionary<string, object> { ["aria-label"] = "Test drawing canvas" });
            builder.AddAttribute(4, nameof(DrawingCanvas.ChildContent), (RenderFragment)(content =>
            {
                content.OpenComponent<Circle>(0);
                content.AddAttribute(1, nameof(Circle.Cx), _cx);
                content.AddAttribute(2, nameof(Circle.Cy), _cy);
                content.AddAttribute(3, nameof(Circle.R), _radius);
                content.AddAttribute(4, nameof(Circle.Fill), _fill);
                content.AddAttribute(5, nameof(Circle.Stroke), "#000000");
                content.AddAttribute(6, nameof(Circle.StrokeWidth), 2d);
                content.CloseComponent();
            }));
            builder.AddComponentReferenceCapture(5, instance => Canvas = (DrawingCanvas)instance);
            builder.CloseComponent();
        }

        public Task UpdateCircleAsync(double cx, double cy, double radius, string fill)
        {
            _cx = cx; _cy = cy; _radius = radius; _fill = fill;
            return InvokeAsync(StateHasChanged);
        }

        public Task UpdateCapabilitiesAsync(bool allowDrag, bool allowPan)
        {
            AllowDrag = allowDrag; AllowPan = allowPan;
            return InvokeAsync(StateHasChanged);
        }
    }

    private sealed class BasicShapesTestHost : ComponentBase
    {
        [Parameter] public Action<BasicShapesTestHost>? OnReference { get; set; }

        private double _lineX1 = 30, _lineY1 = 40, _lineX2 = 80, _lineY2 = 90;
        private string _lineStroke = "#000000";
        private double _lineStrokeWidth = 1;
        private double _rectX = 100, _rectY = 110, _rectWidth = 120, _rectHeight = 60, _rectRx = 4, _rectRy = 6;
        private string _rectFill = "#00ff00";

        protected override void OnInitialized() => OnReference?.Invoke(this);

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<DrawingCanvas>(0);
            builder.AddAttribute(1, nameof(DrawingCanvas.AdditionalAttributes),
                new Dictionary<string, object> { ["aria-label"] = "Basic shapes test canvas" });
            builder.AddAttribute(2, nameof(DrawingCanvas.ChildContent), (RenderFragment)(content =>
            {
                content.OpenComponent<Line>(0);
                content.AddAttribute(1, nameof(Line.X1), _lineX1);
                content.AddAttribute(2, nameof(Line.Y1), _lineY1);
                content.AddAttribute(3, nameof(Line.X2), _lineX2);
                content.AddAttribute(4, nameof(Line.Y2), _lineY2);
                content.AddAttribute(5, nameof(Line.Stroke), _lineStroke);
                content.AddAttribute(6, nameof(Line.StrokeWidth), _lineStrokeWidth);
                content.CloseComponent();

                content.OpenComponent<Rect>(7);
                content.AddAttribute(8, nameof(Rect.X), _rectX);
                content.AddAttribute(9, nameof(Rect.Y), _rectY);
                content.AddAttribute(10, nameof(Rect.Width), _rectWidth);
                content.AddAttribute(11, nameof(Rect.Height), _rectHeight);
                content.AddAttribute(12, nameof(Rect.Rx), _rectRx);
                content.AddAttribute(13, nameof(Rect.Ry), _rectRy);
                content.AddAttribute(14, nameof(Rect.Fill), _rectFill);
                content.CloseComponent();
            }));
            builder.CloseComponent();
        }

        public Task UpdateShapesAsync()
        {
            _lineX1 = 50; _lineY1 = 60; _lineX2 = 140; _lineY2 = 20;
            _lineStroke = "#abcdef"; _lineStrokeWidth = 3;
            _rectX = 125; _rectY = 135; _rectWidth = 150; _rectHeight = 75;
            _rectRx = 8; _rectRy = 10; _rectFill = "#123456";
            return InvokeAsync(StateHasChanged);
        }
    }
    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) => ValueTask.FromResult(default(TValue)!);
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) => ValueTask.FromResult(default(TValue)!);
    }
}