using System.Reflection;
using System.Text.RegularExpressions;
using Bluent.UI.Diagrams.Components;
using Bluent.UI.Extensions;
using Bluent.UI.Diagrams.Elements;
using Bluent.UI.Diagrams.Elements.Basic;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.HtmlRendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class LineComponentContractTests
{
    [Test]
    public void LineExposesOnlyItsSourceBackedParametersAndRequiredEndpointMetadata()
    {
        var parameters = typeof(Line)
            .GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .ToDictionary(property => property.Name, property => property);

        Assert.Multiple(() =>
        {
            Assert.That(parameters.Keys, Is.EquivalentTo(new[]
            {
                nameof(Line.X1), nameof(Line.Y1), nameof(Line.X2), nameof(Line.Y2),
                nameof(Line.StrokeWidth), nameof(Line.Fill), nameof(Line.Stroke)
            }));

            foreach (var name in new[] { nameof(Line.X1), nameof(Line.Y1), nameof(Line.X2), nameof(Line.Y2) })
            {
                Assert.That(parameters[name].PropertyType, Is.EqualTo(typeof(double)), name);
                Assert.That(parameters[name].GetCustomAttribute<EditorRequiredAttribute>(), Is.Not.Null, name);
            }

            Assert.That(parameters[nameof(Line.StrokeWidth)].PropertyType, Is.EqualTo(typeof(double?)));
            Assert.That(parameters[nameof(Line.Fill)].PropertyType, Is.EqualTo(typeof(string)));
            Assert.That(parameters[nameof(Line.Stroke)].PropertyType, Is.EqualTo(typeof(string)));
            Assert.That(typeof(IDisposable).IsAssignableFrom(typeof(Line)), Is.True);

            var canvas = typeof(Line).GetProperty(nameof(Line.Canvas));
            Assert.That(canvas, Is.Not.Null);
            Assert.That(canvas!.GetCustomAttribute<CascadingParameterAttribute>(), Is.Not.Null);
        });
    }

    [TestCase(10, 20, 40, 20, 10, 20, 30, 0)]
    [TestCase(10, 20, 10, 60, 10, 20, 0, 40)]
    [TestCase(40, 60, 10, 20, 10, 20, 30, 40)]
    [TestCase(10, 20, 10, 20, 10, 20, 0, 0)]
    public void LineElementPreservesEndpointOrderAndReportsNormalizedBounds(
        double x1, double y1, double x2, double y2,
        double expectedX, double expectedY, double expectedWidth, double expectedHeight)
    {
        var element = new LineElement(x1, y1, x2, y2);

        Assert.Multiple(() =>
        {
            Assert.That(element.X1, Is.EqualTo(x1));
            Assert.That(element.Y1, Is.EqualTo(y1));
            Assert.That(element.X2, Is.EqualTo(x2));
            Assert.That(element.Y2, Is.EqualTo(y2));
            Assert.That(element.Boundary, Is.EqualTo(new Boundary(expectedX, expectedY, expectedWidth, expectedHeight)));
        });
    }

    [Test]
    public async Task LineRendersItsSvgContractInsideTheCanvasOwnedFocusableGroup()
    {
        var (provider, renderer) = CreateRenderer();
        await using (provider)
        await using (renderer)
        {
            var root = await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var component = await renderer.RenderComponentAsync<LineTestHost>();
                await component.QuiescenceTask;
                return component;
            });

            var html = await renderer.Dispatcher.InvokeAsync(root.ToHtmlString);
            var line = GetLineMarkup(html);
            var group = Regex.Match(html, "<g\\b[^>]*class=\\\"bui-drawing-element\\\"[^>]*>", RegexOptions.IgnoreCase).Value;

            Assert.Multiple(() =>
            {
                Assert.That(line, Does.Contain("x1=\"10\""));
                Assert.That(line, Does.Contain("y1=\"20\""));
                Assert.That(line, Does.Contain("x2=\"90\""));
                Assert.That(line, Does.Contain("y2=\"60\""));
                Assert.That(line, Does.Contain("fill=\"#123456\""));
                Assert.That(line, Does.Contain("stroke=\"#abcdef\""));
                Assert.That(line, Does.Contain("stroke-width=\"3\""));
                Assert.That(line, Does.Not.Contain("tabindex="), "The SVG primitive itself must not create another tab stop.");
                Assert.That(group, Does.Contain("role=\"group\""));
                Assert.That(group, Does.Contain("tabindex=\"0\""));
                Assert.That(group, Does.Contain("aria-label="));
                Assert.That(html, Does.Contain("dir=\"rtl\""));
            });
        }
    }

    [Test]
    public async Task LineParametersUpdateTheSameRenderedElementAndDisposalRemovesItFromCanvas()
    {
        var (provider, renderer) = CreateRenderer();
        await using (provider)
        await using (renderer)
        {
            LineTestHost? host = null;
            var root = await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var component = await renderer.RenderComponentAsync<LineTestHost>(ParameterView.FromDictionary(
                    new Dictionary<string, object?>
                    {
                        [nameof(LineTestHost.OnReference)] = (Action<LineTestHost>)(instance => host = instance)
                    }));
                await component.QuiescenceTask;
                return component;
            });

            var initial = await renderer.Dispatcher.InvokeAsync(root.ToHtmlString);
            Assert.That(GetLineMarkup(initial), Does.Contain("stroke-width=\"3\""));

            await renderer.Dispatcher.InvokeAsync(() => host!.UpdateLineAsync(15, 25, 55, 35, "#654321", "#fedcba", 5));
            var updated = await renderer.Dispatcher.InvokeAsync(root.ToHtmlString);
            var updatedLine = GetLineMarkup(updated);

            Assert.Multiple(() =>
            {
                Assert.That(updatedLine, Does.Contain("x1=\"15\""));
                Assert.That(updatedLine, Does.Contain("y1=\"25\""));
                Assert.That(updatedLine, Does.Contain("x2=\"55\""));
                Assert.That(updatedLine, Does.Contain("y2=\"35\""));
                Assert.That(updatedLine, Does.Contain("fill=\"#654321\""));
                Assert.That(updatedLine, Does.Contain("stroke=\"#fedcba\""));
                Assert.That(updatedLine, Does.Contain("stroke-width=\"5\""));
                Assert.That(updatedLine, Does.Not.Contain("x1=\"10\""));
            });

            await renderer.Dispatcher.InvokeAsync(host!.RemoveLineAsync);
            var removed = await renderer.Dispatcher.InvokeAsync(root.ToHtmlString);
            Assert.That(removed, Does.Not.Contain("<line"));
            Assert.That(host.Canvas!.Elements, Is.Empty);
        }
    }

    [Test]
    public async Task LineWithoutOptionalStylesKeepsNativeSvgDefaults()
    {
        var (provider, renderer) = CreateRenderer();
        await using (provider)
        await using (renderer)
        {
            var root = await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var component = await renderer.RenderComponentAsync<LineTestHost>(ParameterView.FromDictionary(
                    new Dictionary<string, object?> { [nameof(LineTestHost.IncludeStyles)] = false }));
                await component.QuiescenceTask;
                return component;
            });

            var line = GetLineMarkup(await renderer.Dispatcher.InvokeAsync(root.ToHtmlString));
            Assert.Multiple(() =>
            {
                Assert.That(line, Does.Not.Contain("fill="));
                Assert.That(line, Does.Not.Contain("stroke="));
                Assert.That(line, Does.Not.Contain("stroke-width="));
            });
        }
    }

    [TestCase(0.5, 20, true)]
    [TestCase(0.5, 26, false)]
    [TestCase(1.0, 11, true)]
    [TestCase(1.0, 13, false)]
    [TestCase(2.0, 5, true)]
    [TestCase(2.0, 7, false)]
    public async Task LineHitTargetKeepsItsScreenSpaceRadiusAcrossCanvasZoom(
        double scale, double diagramOffset, bool expectedHit)
    {
        var (provider, renderer) = CreateRenderer();
        await using (provider)
        await using (renderer)
        {
            LineTestHost? host = null;
            var root = await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var component = await renderer.RenderComponentAsync<LineTestHost>(ParameterView.FromDictionary(
                    new Dictionary<string, object?>
                    {
                        [nameof(LineTestHost.OnReference)] = (Action<LineTestHost>)(instance => host = instance)
                    }));
                await component.QuiescenceTask;
                return component;
            });

            await renderer.Dispatcher.InvokeAsync(() => host!.UpdateLineAsync(10, 20, 90, 20, "none", "#123456", 1));
            typeof(DrawingCanvas).GetField("_scale", BindingFlags.Instance | BindingFlags.NonPublic)!
                .SetValue(host!.Canvas, scale);

            var hits = await renderer.Dispatcher.InvokeAsync(() => GetShapesAt(host.Canvas!, new DiagramPoint(50, 20 + diagramOffset)));
            Assert.That(hits.Any(shape => shape is LineElement), Is.EqualTo(expectedHit));
        }
    }

    [Test]
    public async Task DiagonalLineRejectsPointsInsideItsBoundingBoxButAwayFromTheSegment()
    {
        var (provider, renderer) = CreateRenderer();
        await using (provider)
        await using (renderer)
        {
            LineTestHost? host = null;
            var root = await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var component = await renderer.RenderComponentAsync<LineTestHost>(ParameterView.FromDictionary(
                    new Dictionary<string, object?>
                    {
                        [nameof(LineTestHost.OnReference)] = (Action<LineTestHost>)(instance => host = instance)
                    }));
                await component.QuiescenceTask;
                return component;
            });

            var canvas = host!.Canvas!;
            var onSegment = await renderer.Dispatcher.InvokeAsync(() => GetShapesAt(canvas, new DiagramPoint(50, 40)));
            var insideBoundsButOffSegment = await renderer.Dispatcher.InvokeAsync(() => GetShapesAt(canvas, new DiagramPoint(50, 56)));

            Assert.Multiple(() =>
            {
                Assert.That(onSegment.Any(shape => shape is LineElement), Is.True);
                Assert.That(insideBoundsButOffSegment.Any(shape => shape is LineElement), Is.False);
            });
        }
    }

    [TestCase(48, 48, true)]
    [TestCase(49, 49, false)]
    public async Task ZeroLengthLineUsesFinitePointDistanceForHitTesting(double x, double y, bool expectedHit)
    {
        var (provider, renderer) = CreateRenderer();
        await using (provider)
        await using (renderer)
        {
            LineTestHost? host = null;
            var root = await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var component = await renderer.RenderComponentAsync<LineTestHost>(ParameterView.FromDictionary(
                    new Dictionary<string, object?>
                    {
                        [nameof(LineTestHost.OnReference)] = (Action<LineTestHost>)(instance => host = instance)
                    }));
                await component.QuiescenceTask;
                return component;
            });

            await renderer.Dispatcher.InvokeAsync(() => host!.UpdateLineAsync(40, 40, 40, 40, "none", "#123456", 1));
            var hits = await renderer.Dispatcher.InvokeAsync(() => GetShapesAt(host!.Canvas!, new DiagramPoint(x, y)));
            Assert.That(hits.Any(shape => shape is LineElement), Is.EqualTo(expectedHit));
        }
    }

    [TestCase(10, 17, true)]
    [TestCase(10, 18, false)]
    public async Task LineHitTargetIncludesHalfOfTheRenderedStrokeWidth(double strokeWidth, double offset, bool expectedHit)
    {
        var (provider, renderer) = CreateRenderer();
        await using (provider)
        await using (renderer)
        {
            LineTestHost? host = null;
            var root = await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var component = await renderer.RenderComponentAsync<LineTestHost>(ParameterView.FromDictionary(
                    new Dictionary<string, object?>
                    {
                        [nameof(LineTestHost.OnReference)] = (Action<LineTestHost>)(instance => host = instance)
                    }));
                await component.QuiescenceTask;
                return component;
            });

            await renderer.Dispatcher.InvokeAsync(() => host!.UpdateLineAsync(10, 20, 90, 20, "none", "#123456", strokeWidth));
            var hits = await renderer.Dispatcher.InvokeAsync(() => GetShapesAt(host!.Canvas!, new DiagramPoint(50, 20 + offset)));
            Assert.That(hits.Any(shape => shape is LineElement), Is.EqualTo(expectedHit));
        }
    }

    [TestCase(11, true)]
    [TestCase(13, false)]
    public async Task VerticalLineUsesTheSameScreenSpaceHitTarget(double offset, bool expectedHit)
    {
        var (provider, renderer) = CreateRenderer();
        await using (provider)
        await using (renderer)
        {
            LineTestHost? host = null;
            var root = await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var component = await renderer.RenderComponentAsync<LineTestHost>(ParameterView.FromDictionary(
                    new Dictionary<string, object?>
                    {
                        [nameof(LineTestHost.OnReference)] = (Action<LineTestHost>)(instance => host = instance)
                    }));
                await component.QuiescenceTask;
                return component;
            });

            await renderer.Dispatcher.InvokeAsync(() => host!.UpdateLineAsync(40, 10, 40, 90, "none", "#123456", 1));
            var hits = await renderer.Dispatcher.InvokeAsync(() => GetShapesAt(host!.Canvas!, new DiagramPoint(40 + offset, 50)));
            Assert.That(hits.Any(shape => shape is LineElement), Is.EqualTo(expectedHit));
        }
    }
    [Test]
    public async Task LineHitTestingRejectsOverflowingToleranceAndDistanceArithmetic()
    {
        var (provider, renderer) = CreateRenderer();
        await using (provider)
        await using (renderer)
        {
            LineTestHost? host = null;
            var root = await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var component = await renderer.RenderComponentAsync<LineTestHost>(ParameterView.FromDictionary(
                    new Dictionary<string, object?>
                    {
                        [nameof(LineTestHost.OnReference)] = (Action<LineTestHost>)(instance => host = instance)
                    }));
                await component.QuiescenceTask;
                return component;
            });

            await renderer.Dispatcher.InvokeAsync(() => host!.UpdateLineAsync(10, 20, 90, 20, "none", "#123456", double.MaxValue));
            var hits = await renderer.Dispatcher.InvokeAsync(() => GetShapesAt(host!.Canvas!, new DiagramPoint(50, 1e200)));

            Assert.That(hits.Any(shape => shape is LineElement), Is.False);
        }
    }
    [Test]
    public async Task NonLineShapesKeepTheirExistingBoundaryHitTesting()
    {
        var (provider, renderer) = CreateRenderer();
        await using (provider)
        await using (renderer)
        {
            LineTestHost? host = null;
            var root = await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var component = await renderer.RenderComponentAsync<LineTestHost>(ParameterView.FromDictionary(
                    new Dictionary<string, object?>
                    {
                        [nameof(LineTestHost.OnReference)] = (Action<LineTestHost>)(instance => host = instance)
                    }));
                await component.QuiescenceTask;
                return component;
            });

            var canvas = host!.Canvas!;
            var circle = new CircleElement(50, 57, 5);
            await renderer.Dispatcher.InvokeAsync(() => AddElement(canvas, circle));
            var hits = await renderer.Dispatcher.InvokeAsync(() => GetShapesAt(canvas, new DiagramPoint(50, 57)));

            Assert.That(hits, Does.Contain(circle));
            Assert.That(hits.Any(shape => shape is LineElement), Is.False);
        }
    }
    private static IDrawingShape[] GetShapesAt(DrawingCanvas canvas, DiagramPoint point)
    {
        var method = typeof(DrawingCanvas).GetMethod("GetShapesAt", BindingFlags.Instance | BindingFlags.NonPublic)!;
        return ((IEnumerable<IDrawingShape>)method.Invoke(canvas, new object[] { point })!).ToArray();
    }

    private static void AddElement(DrawingCanvas canvas, IDrawingShape element)
    {
        var method = typeof(DrawingCanvas).GetMethod("AddElement", BindingFlags.Instance | BindingFlags.NonPublic)!;
        method.Invoke(canvas, new object[] { element });
    }
    private static (ServiceProvider Provider, HtmlRenderer Renderer) CreateRenderer()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        var provider = services.BuildServiceProvider();
        return (provider, new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>()));
    }

    private static string GetLineMarkup(string html)
        => Regex.Match(html, "<line\\b[^>]*>", RegexOptions.IgnoreCase).Value;

    private sealed class LineTestHost : ComponentBase
    {
        [Parameter] public Action<LineTestHost>? OnReference { get; set; }
        [Parameter] public bool IncludeStyles { get; set; } = true;

        public DrawingCanvas? Canvas { get; private set; }
        private bool _showLine = true;
        private double _x1 = 10, _y1 = 20, _x2 = 90, _y2 = 60;
        private string _fill = "#123456";
        private string _stroke = "#abcdef";
        private double? _strokeWidth = 3;

        protected override void OnInitialized() => OnReference?.Invoke(this);

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<DrawingCanvas>(0);
            builder.AddAttribute(1, nameof(DrawingCanvas.AdditionalAttributes), new Dictionary<string, object>
            {
                ["aria-label"] = "Line test canvas",
                ["dir"] = "rtl"
            });
            builder.AddAttribute(2, nameof(DrawingCanvas.ChildContent), (RenderFragment)(content =>
            {
                if (_showLine)
                {
                    content.OpenComponent<Line>(0);
                    content.AddAttribute(1, nameof(Line.X1), _x1);
                    content.AddAttribute(2, nameof(Line.Y1), _y1);
                    content.AddAttribute(3, nameof(Line.X2), _x2);
                    content.AddAttribute(4, nameof(Line.Y2), _y2);
                    if (IncludeStyles)
                    {
                        content.AddAttribute(5, nameof(Line.Fill), _fill);
                        content.AddAttribute(6, nameof(Line.Stroke), _stroke);
                        content.AddAttribute(7, nameof(Line.StrokeWidth), _strokeWidth);
                    }
                    content.CloseComponent();
                }
            }));
            builder.AddComponentReferenceCapture(3, instance => Canvas = (DrawingCanvas)instance);
            builder.CloseComponent();
        }

        public Task UpdateLineAsync(double x1, double y1, double x2, double y2, string fill, string stroke, double strokeWidth)
        {
            _x1 = x1; _y1 = y1; _x2 = x2; _y2 = y2;
            _fill = fill; _stroke = stroke; _strokeWidth = strokeWidth;
            return InvokeAsync(StateHasChanged);
        }

        public Task RemoveLineAsync()
        {
            _showLine = false;
            return InvokeAsync(StateHasChanged);
        }
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);
    }
}
