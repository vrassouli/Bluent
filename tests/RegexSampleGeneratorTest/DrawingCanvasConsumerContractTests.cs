using System.Reflection;
using Bluent.UI.Diagrams.Components;

namespace RegexSampleGeneratorTest;

public sealed class DrawingCanvasConsumerContractTests
{
    [Test]
    public void FitToViewportRemainsAComposablePublicCanvasOperation()
    {
        var method = typeof(DrawingCanvas).GetMethod(
            nameof(DrawingCanvas.FitToViewportAsync),
            BindingFlags.Instance | BindingFlags.Public,
            binder: null,
            types: [typeof(double)],
            modifiers: null);

        Assert.That(method, Is.Not.Null);
        Assert.Multiple(() =>
        {
            Assert.That(method!.ReturnType, Is.EqualTo(typeof(Task<bool>)));
            var padding = method.GetParameters().Single();
            Assert.That(padding.Name, Is.EqualTo("padding"));
            Assert.That(padding.ParameterType, Is.EqualTo(typeof(double)));
            Assert.That(padding.HasDefaultValue, Is.True);
            Assert.That(padding.DefaultValue, Is.EqualTo(32d));
        });
    }
}
