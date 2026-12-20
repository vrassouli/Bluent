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