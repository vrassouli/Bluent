namespace RegexSampleGeneratorTest;

[TestFixture]
public sealed class DemoNavigationRouteTests
{
    [Test]
    public void AppBusyIndicatorSidebarUsesThePublicWebAssemblyShowcaseRoute()
    {
        var root = FindRepositoryRoot();
        var sidebar = File.ReadAllText(Path.Combine(root,
            "src", "Bluent.UI.Demo.Pages", "Layout", "Side.razor"));
        var navigationLine = sidebar
            .Split(new[] { "\r\n", "\n" }, StringSplitOptions.None)
            .SingleOrDefault(line => line.Contains("Text=\"App busy indicator\"", StringComparison.Ordinal));

        Assert.That(navigationLine, Is.Not.Null,
            "The shared demo sidebar must contain the App busy indicator navigation item.");
        Assert.That(navigationLine, Does.Contain("Href=\"components/app-busy-indicators\""),
            "The public demo must navigate to its shared showcase, not a host-specific compatibility probe.");
        Assert.That(navigationLine, Does.Not.Contain("compatibility/"));

        var showcase = File.ReadAllText(Path.Combine(root,
            "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "AppBusyIndicators.razor"));
        Assert.That(showcase, Does.Contain("@page \"/components/app-busy-indicators\""));

        var serverProbe = File.ReadAllText(Path.Combine(root,
            "src", "Bluent.UI.Demo.SSR", "Components", "Pages", "AppBusyIndicatorsServerProbe.razor"));
        Assert.That(serverProbe, Does.Contain("@page \"/compatibility/app-busy-indicators-server\""));
        Assert.That(serverProbe, Does.Contain("@rendermode InteractiveServer"),
            "The InteractiveServer fixture remains a server-hosted QA route and is not the public Pages route.");
    }


    [Test]
    public void SharedDemoPageEntranceIsOwnedByTheMainLayoutAndOnlyReplaysForRouteChanges()
    {
        var root = FindRepositoryRoot();
        var layout = File.ReadAllText(Path.Combine(root,
            "src", "Bluent.UI.Demo.Pages", "Layout", "MainLayout.razor"));
        var sharedTransition = File.ReadAllText(Path.Combine(root,
            "src", "Bluent.UI.Demo.Pages", "Shared", "DemoPageTransition.razor"));
        var sharedTransitionCss = File.ReadAllText(Path.Combine(root,
            "src", "Bluent.UI.Demo.Pages", "Shared", "DemoPageTransition.razor.css"));
        var compatibilityLayout = File.ReadAllText(Path.Combine(root,
            "src", "Bluent.UI.Demo.Interactive.Client", "Layout", "CompatibilityLayout.razor"));

        Assert.That(layout, Does.Contain("<DemoPageTransition RouteKey=\"@_pageTransitionKey\">"));
        Assert.That(layout, Does.Not.Contain("<DemoPageTransition RouteKey=\"_pageTransitionKey\">"),
            "The route key must be passed as a live Razor expression, not a constant string.");
        Assert.That(sharedTransition, Does.Not.Contain("@key=\"RouteKey\""),
            "A route transition must not key and remount the routed page subtree.");
        Assert.That(sharedTransition, Does.Contain("OnParametersSet()"));
        Assert.That(sharedTransition, Does.Contain("bluentDemo.playPageTransition"));
        Assert.That(sharedTransition, Does.Contain("OnAfterRenderAsync(bool firstRender)"));
        Assert.That(sharedTransition, Does.Contain("_playTransition = true"));

        var demoScript = File.ReadAllText(Path.Combine(root,
            "src", "Bluent.UI.Demo.Pages", "wwwroot", "demo.js"));
        Assert.That(demoScript, Does.Contain("playPageTransition(element)"));
        Assert.That(demoScript, Does.Contain("anim-slide-in-end"));
        Assert.That(demoScript, Does.Contain("anim-fade-in"));
        Assert.That(demoScript, Does.Contain("prefers-reduced-motion: reduce"));

        var ssrApp = File.ReadAllText(Path.Combine(root,
            "src", "Bluent.UI.Demo.SSR", "Components", "App.razor"));
        var demoScriptIndex = ssrApp.IndexOf("_content/Bluent.UI.Demo.Pages/demo.js", StringComparison.Ordinal);
        var blazorScriptIndex = ssrApp.IndexOf("_framework/blazor.web.js", StringComparison.Ordinal);
        Assert.That(demoScriptIndex, Is.GreaterThanOrEqualTo(0));
        Assert.That(blazorScriptIndex, Is.GreaterThan(demoScriptIndex),
            "The shared Demo JS helper must load before Blazor starts rendering the transition component.");
        Assert.That(sharedTransition, Does.Contain("anim-slide-in-end anim-fade-in"));
        Assert.That(sharedTransitionCss, Does.Contain("@media (prefers-reduced-motion: reduce)"));
        Assert.That(compatibilityLayout, Does.Contain("<DemoPageTransition RouteKey=\"@_pageTransitionKey\">"));
        Assert.That(compatibilityLayout, Does.Not.Contain("<DemoPageTransition RouteKey=\"_pageTransitionKey\">"),
            "The compatibility route key must be passed as a live Razor expression, not a constant string.");
        Assert.That(compatibilityLayout, Does.Contain("Navigation.LocationChanged += OnLocationChanged"));
        Assert.That(compatibilityLayout, Does.Contain("Navigation.LocationChanged -= OnLocationChanged"));
        Assert.That(layout, Does.Contain("Navigation.LocationChanged += OnLocationChanged"));
        Assert.That(layout, Does.Contain("GetRoutePath(args.Location)"));
        Assert.That(layout, Does.Contain("string.Equals(_pageTransitionKey, nextRoutePath, StringComparison.OrdinalIgnoreCase)"));
        Assert.That(layout, Does.Contain("relativeUri.Split('?', 2)[0].Split('#', 2)[0]"));
        Assert.That(layout, Does.Contain("Navigation.LocationChanged -= OnLocationChanged"));

        var componentPages = Directory.GetFiles(Path.Combine(root,
            "src", "Bluent.UI.Demo.Pages", "Pages", "Components"), "*.razor");
        foreach (var page in componentPages)
        {
            var content = File.ReadAllText(page);
            Assert.That(content, Does.Not.Contain("anim-slide-in-end"),
                $"Page-local entrance animation must not duplicate MainLayout ownership: {Path.GetFileName(page)}");
        }
    }

    private static string FindRepositoryRoot()
    {
        for (var directory = new DirectoryInfo(AppContext.BaseDirectory);
             directory is not null;
             directory = directory.Parent)
        {
            if (File.Exists(Path.Combine(directory.FullName, "Bluent.sln")))
            {
                return directory.FullName;
            }
        }

        throw new DirectoryNotFoundException("Could not locate the Bluent repository root.");
    }
}
