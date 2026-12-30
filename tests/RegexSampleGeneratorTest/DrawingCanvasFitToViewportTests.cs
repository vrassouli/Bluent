using System.Reflection;
using Bluent.UI.Diagrams.Components;
using Bluent.UI.Diagrams.Elements;
using Bluent.UI.Diagrams.Elements.Abstractions;
using Bluent.UI.Diagrams.Elements.Basic;
using Bluent.UI.Diagrams.Elements.Diagram;

namespace RegexSampleGeneratorTest;

public sealed class DrawingCanvasFitToViewportTests
{
    [Test]
    public void FitToViewportApiIsPublicAndDoesNotChangeTheComponentParameterContract()
    {
        var method = typeof(DrawingCanvas).GetMethod(
            nameof(DrawingCanvas.FitToViewportAsync),
            BindingFlags.Instance | BindingFlags.Public);

        Assert.That(method, Is.Not.Null);
        Assert.That(method!.ReturnType, Is.EqualTo(typeof(Task<bool>)));
        Assert.That(method.GetParameters(), Has.Length.EqualTo(1));
        Assert.That(method.GetParameters()[0].ParameterType, Is.EqualTo(typeof(double)));
        Assert.That(method.GetParameters()[0].DefaultValue, Is.EqualTo(32d));
        Assert.That(typeof(IAsyncDisposable).IsAssignableFrom(typeof(DrawingCanvas)), Is.True);
    }

    [Test]
    public void FitTransformCentersNegativeAndPositiveBoundsInsideTheRequestedPadding()
    {
        IDrawingShape[] elements =
        [
            new RectElement(-420, -180, 260, 140, 0, 0) { StrokeWidth = 4 },
            new RectElement(380, 220, 320, 180, 0, 0) { StrokeWidth = 6 }
        ];

        var result = Calculate(elements, 390, 260, 24);

        Assert.That(result.Success, Is.True);
        var minX = -422d;
        var minY = -182d;
        var maxX = 703d;
        var maxY = 403d;
        var left = (minX * result.Scale) + result.PanX;
        var top = (minY * result.Scale) + result.PanY;
        var right = (maxX * result.Scale) + result.PanX;
        var bottom = (maxY * result.Scale) + result.PanY;

        Assert.Multiple(() =>
        {
            Assert.That(result.Scale, Is.GreaterThan(0));
            Assert.That(left, Is.GreaterThanOrEqualTo(24 - 0.001));
            Assert.That(top, Is.GreaterThanOrEqualTo(24 - 0.001));
            Assert.That(right, Is.LessThanOrEqualTo(390 - 24 + 0.001));
            Assert.That(bottom, Is.LessThanOrEqualTo(260 - 24 + 0.001));
            Assert.That(Math.Abs((left + right) / 2 - 195), Is.LessThan(0.001));
            Assert.That(Math.Abs((top + bottom) / 2 - 130), Is.LessThan(0.001));
        });
    }

    [Test]
    public void FitBoundsTraverseNestedDiagramContainersAndBoundaryNodes()
    {
        var outer = new RectangleContainerNode { X = 0, Y = 0, Width = 240, Height = 180, Text = "Outer" };
        var nested = new RectangleNode { X = 40, Y = 40, Width = 90, Height = 60, Text = "Nested" };
        outer.AddDiagramElement(nested);

        var boundaryHost = new RectangleNode { X = 320, Y = 0, Width = 240, Height = 180, Text = "Boundary host" };
        var boundaryChild = new BoundaryCircleNode { X = 610, Y = 90, Width = 44, Height = 44, Text = "Boundary event" };
        boundaryHost.AddDiagramElement(boundaryChild);

        var flattened = EnumerateFitElements(outer, boundaryHost).ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(flattened, Does.Contain(outer));
            Assert.That(flattened, Does.Contain(nested));
            Assert.That(flattened, Does.Contain(boundaryHost));
            Assert.That(flattened, Does.Contain(boundaryChild));
            Assert.That(flattened.Distinct(ReferenceEqualityComparer.Instance).Count(), Is.EqualTo(flattened.Length));
        });

        var result = Calculate(flattened, 390, 260, 20);
        Assert.That(result.Success, Is.True);
        Assert.That(result.Scale, Is.GreaterThan(0));
    }

    [Test]
    public void FitBoundsIncludeConnectorWaypointsOutsideTheEndpointSegment()
    {
        var source = new RectangleNode { X = -100, Y = 80, Width = 100, Height = 80 };
        var connector = new TestDiagramConnector(source, new DiagramPoint(-50, 120))
        {
            End = new DiagramPoint(250, 120)
        };
        connector.SetWayPoints([
            new DiagramPoint(80, -240),
            new DiagramPoint(170, -240)
        ]);

        var flattened = EnumerateFitElements(source, connector).ToArray();
        Assert.That(flattened, Does.Contain(connector));

        var result = Calculate(flattened, 390, 260, 24);
        Assert.That(result.Success, Is.True);

        var waypointX = (80 * result.Scale) + result.PanX;
        var waypointY = (-240 * result.Scale) + result.PanY;
        Assert.Multiple(() =>
        {
            Assert.That(waypointX, Is.InRange(24 - 0.001, 390 - 24 + 0.001));
            Assert.That(waypointY, Is.GreaterThanOrEqualTo(24 - 0.001));
        });
    }

    [Test]
    public void FitDoesNotClaimSuccessForEmptyOrUnmeasurableViewports()
    {
        Assert.Multiple(() =>
        {
            Assert.That(Calculate([], 390, 260, 24).Success, Is.False);
            Assert.That(Calculate([new RectElement(0, 0, 10, 10, 0, 0)], 0, 260, 24).Success, Is.False);
            Assert.That(Calculate([new RectElement(0, 0, 10, 10, 0, 0)], 390, 260, 200).Success, Is.False);
            Assert.That(Calculate([new RectElement(0, 0, 10_000_000, 10_000_000, 0, 0)], 390, 260, 24).Success, Is.False);
        });
    }

    [Test]
    public void FitTreatsSingleAxisGeometryWithoutDividingByZero()
    {
        var horizontalLine = new LineElement(-100, 20, 300, 20);
        var result = Calculate([horizontalLine], 390, 260, 24);

        Assert.Multiple(() =>
        {
            Assert.That(result.Success, Is.True);
            Assert.That(double.IsFinite(result.Scale), Is.True);
            Assert.That(double.IsFinite(result.PanX), Is.True);
            Assert.That(double.IsFinite(result.PanY), Is.True);
        });
    }

    private static IEnumerable<IDrawingShape> EnumerateFitElements(params IDrawingShape[] roots)
    {
        var method = typeof(DrawingCanvas).GetMethod("EnumerateFitElements", BindingFlags.Static | BindingFlags.NonPublic)
            ?? throw new InvalidOperationException("The fit bounds enumerator was not found.");
        return (IEnumerable<IDrawingShape>)method.Invoke(null, [roots])!;
    }

    private static FitResult Calculate(IEnumerable<IDrawingShape> elements, double viewportWidth, double viewportHeight, double padding)
    {
        var method = typeof(DrawingCanvas).GetMethod("TryCalculateFitTransform", BindingFlags.Static | BindingFlags.NonPublic)
            ?? throw new InvalidOperationException("The fit transform calculator was not found.");

        object?[] arguments = [elements, viewportWidth, viewportHeight, padding, null];
        var success = (bool)method.Invoke(null, arguments)!;
        if (!success)
            return new FitResult(false, 0, 0, 0);

        var transform = arguments[4]!;
        var type = transform.GetType();
        return new FitResult(
            true,
            (double)type.GetProperty("Scale")!.GetValue(transform)!,
            (double)type.GetProperty("PanX")!.GetValue(transform)!,
            (double)type.GetProperty("PanY")!.GetValue(transform)!);
    }

    private readonly record struct FitResult(bool Success, double Scale, double PanX, double PanY);

    private sealed class TestDiagramConnector(IHasOutgoingConnector source, DiagramPoint start)
        : DiagramConnectorBase(source, start);
}
