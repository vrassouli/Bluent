using System.Reflection;
using Bluent.UI.Diagrams.Components;
using Bluent.UI.Diagrams.Components.Internals;
using Bluent.UI.Diagrams.Elements;
using Bluent.UI.Diagrams.Elements.Basic;
using Microsoft.AspNetCore.Components.Web;

namespace RegexSampleGeneratorTest;

public sealed class RectResizeInteractionTests
{
    [TestCase("TopLeft", 25d, 30d, 25d, 30d, 85d, 40d, 110d, 70d)]
    [TestCase("TopRight", 125d, 30d, 10d, 30d, 115d, 40d, 10d, 70d)]
    [TestCase("BottomLeft", 25d, 80d, 25d, 20d, 85d, 60d, 110d, 20d)]
    [TestCase("BottomRight", 125d, 80d, 10d, 20d, 115d, 60d, 10d, 20d)]
    public void CornerResizePreservesTheOppositeCorner(
        string corner,
        double pointerX,
        double pointerY,
        double expectedX,
        double expectedY,
        double expectedWidth,
        double expectedHeight,
        double expectedOppositeX,
        double expectedOppositeY)
    {
        var rectangle = new RectElement(10, 20, 100, 50, null, null);
        var point = rectangle.UpdatablePoints.Single(candidate => Equals(candidate.Data, corner));

        rectangle.UpdatePoint(point, new DiagramPoint(pointerX, pointerY));

        Assert.Multiple(() =>
        {
            Assert.That(rectangle.X, Is.EqualTo(expectedX));
            Assert.That(rectangle.Y, Is.EqualTo(expectedY));
            Assert.That(rectangle.Width, Is.EqualTo(expectedWidth));
            Assert.That(rectangle.Height, Is.EqualTo(expectedHeight));
            Assert.That(rectangle.Boundary.Contains(new DiagramPoint(expectedOppositeX, expectedOppositeY)), Is.True);
            Assert.That(rectangle.Width, Is.GreaterThan(0));
            Assert.That(rectangle.Height, Is.GreaterThan(0));
        });
    }

    [Test]
    public void ResizeKeepsEachAxisIndependentWhenOneDimensionWouldCollapse()
    {
        var rectangle = new RectElement(10, 20, 100, 50, null, null);
        var topLeft = rectangle.UpdatablePoints.Single(point => Equals(point.Data, "TopLeft"));

        rectangle.UpdatePoint(topLeft, new DiagramPoint(110, 30));

        Assert.Multiple(() =>
        {
            Assert.That(rectangle.X, Is.EqualTo(10));
            Assert.That(rectangle.Width, Is.EqualTo(100));
            Assert.That(rectangle.Y, Is.EqualTo(30));
            Assert.That(rectangle.Height, Is.EqualTo(40));
        });
    }

    [Test]
    public void RectangleHitTestingIncludesEdgesAndExcludesPointsOutsideBounds()
    {
        var rectangle = new RectElement(10, 20, 100, 50, null, null);

        Assert.Multiple(() =>
        {
            Assert.That(rectangle.Boundary.Contains(new DiagramPoint(10, 20)), Is.True);
            Assert.That(rectangle.Boundary.Contains(new DiagramPoint(110, 70)), Is.True);
            Assert.That(rectangle.Boundary.Contains(new DiagramPoint(111, 70)), Is.False);
            Assert.That(rectangle.Boundary.Contains(new DiagramPoint(110, 71)), Is.False);
        });
    }

    [Test]
    public void FirstPointerMoveUsesTheOriginalPointerDownPositionForResize()
    {
        var rectangle = new RectElement(10, 20, 100, 50, null, null);
        var topLeft = rectangle.UpdatablePoints.Single(point => Equals(point.Data, "TopLeft"));
        var selection = new ElementSelection();
        typeof(ElementSelection).GetProperty(nameof(ElementSelection.Canvas))!.SetValue(selection, new DrawingCanvas());
        typeof(ElementSelection).GetProperty(nameof(ElementSelection.Element))!.SetValue(selection, rectangle);

        try
        {
            InvokePrivate(selection, "HandlePointUpdaterSelect", new PointerEventArgs
            {
                PointerId = 7,
                ClientX = 10,
                ClientY = 20
            }, topLeft);

            InvokePrivate(selection, "OnPointerMove", null, new PointerEventArgs
            {
                PointerId = 7,
                ClientX = 25,
                ClientY = 25
            });

            Assert.Multiple(() =>
            {
                Assert.That(rectangle.X, Is.EqualTo(25));
                Assert.That(rectangle.Y, Is.EqualTo(25));
                Assert.That(rectangle.Width, Is.EqualTo(85));
                Assert.That(rectangle.Height, Is.EqualTo(45));
            });

            InvokePrivate(selection, "OnPointerMove", null, new PointerEventArgs
            {
                PointerId = 7,
                ClientX = 40,
                ClientY = 35
            });

            Assert.Multiple(() =>
            {
                Assert.That(rectangle.X, Is.EqualTo(40));
                Assert.That(rectangle.Y, Is.EqualTo(35));
                Assert.That(rectangle.Width, Is.EqualTo(70));
                Assert.That(rectangle.Height, Is.EqualTo(35));
            });
        }
        finally
        {
            selection.Dispose();
        }
    }

    private static void InvokePrivate(object instance, string methodName, params object?[] arguments)
    {
        var method = instance.GetType().GetMethod(methodName, BindingFlags.Instance | BindingFlags.NonPublic)
            ?? throw new MissingMethodException(instance.GetType().FullName, methodName);
        method.Invoke(instance, arguments);
    }
}