using System.Text.RegularExpressions;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace RegexSampleGeneratorTest;

public class SkeletonRenderSemanticsTests
{
    [Test]
    public async Task DefaultSkeletonIsDecorativeAndUsesWaveRectangleDefaults()
    {
        var markup = await RenderSkeletonAsync([]);
        var classes = GetRootClasses(markup);

        Assert.Multiple(() =>
        {
            Assert.That(classes, Does.Contain("bui-skeleton"));
            Assert.That(classes, Does.Contain("wave"));
            Assert.That(classes, Does.Not.Contain("circle"));
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
            Assert.That(markup, Does.Not.Contain("role="));
            Assert.That(markup, Does.Not.Contain("aria-live="));
            Assert.That(markup, Does.Not.Contain("aria-busy="));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("<span"));
            Assert.That(Regex.Matches(markup, "<div").Count, Is.EqualTo(1));
            Assert.That(markup, Does.EndWith("</div>"));
        });
    }

    [Test]
    public async Task AllShapeAndAnimationCombinationsRenderTheirDedicatedClasses()
    {
        foreach (var shape in Enum.GetValues<SkeletonShape>())
        {
            foreach (var animation in Enum.GetValues<SkeletonAnimation>())
            {
                var markup = await RenderSkeletonAsync(new Dictionary<string, object?>
                {
                    [nameof(Skeleton.Shape)] = shape,
                    [nameof(Skeleton.Animation)] = animation
                });

                var classes = GetRootClasses(markup);
                Assert.That(classes, Does.Contain("bui-skeleton"), $"{shape}/{animation}");
                Assert.That(classes, Does.Contain(animation.ToString().ToLowerInvariant()), $"{shape}/{animation}");

                if (shape == SkeletonShape.Circle)
                    Assert.That(classes, Does.Contain("circle"), $"{shape}/{animation}");
                else
                    Assert.That(classes, Does.Not.Contain("circle"), $"{shape}/{animation}");
            }
        }
    }

    [Test]
    public async Task InheritedAttributesAndCssSizingRemainAvailable()
    {
        var markup = await RenderSkeletonAsync(new Dictionary<string, object?>
        {
            [nameof(Skeleton.Class)] = "custom-placeholder",
            [nameof(Skeleton.Style)] = "width: 3rem; height: 3rem",
            [nameof(Skeleton.Shape)] = SkeletonShape.Circle,
            [nameof(Skeleton.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["data-testid"] = "skeleton-test",
                ["title"] = "Loading profile"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("custom-placeholder"));
            Assert.That(markup, Does.Contain("style=\"width: 3rem; height: 3rem\""));
            Assert.That(markup, Does.Contain("data-testid=\"skeleton-test\""));
            Assert.That(markup, Does.Contain("title=\"Loading profile\""));
            Assert.That(markup, Does.Contain("circle"));
        });
    }

    [Test]
    public async Task CallerCannotExposeDecorativeSkeletonInTheAccessibilityTree()
    {
        var markup = await RenderSkeletonAsync(new Dictionary<string, object?>
        {
            [nameof(Skeleton.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-hidden"] = "false",
                ["role"] = "status",
                ["tabindex"] = "0"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
            Assert.That(markup, Does.Not.Contain("role=\"status\""));
            Assert.That(markup, Does.Not.Contain("tabindex=\"0\""));
        });
    }

    [Test]
    public void AnimationEnumContainsOnlyTheApprovedOptions()
    {
        Assert.That(Enum.GetNames<SkeletonAnimation>(),
            Is.EqualTo(new[] { "Wave", "Pulse", "None" }));
    }

    private static string[] GetRootClasses(string markup)
    {
        var match = Regex.Match(markup, @"<div id=""[^""]+"" class=""([^""]+)""");
        Assert.That(match.Success, Is.True, "Skeleton root was not rendered.");
        return match.Groups[1].Value.Split(' ', StringSplitOptions.RemoveEmptyEntries);
    }

    private static async Task<string> RenderSkeletonAsync(Dictionary<string, object?> parameters)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Skeleton>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }
}
