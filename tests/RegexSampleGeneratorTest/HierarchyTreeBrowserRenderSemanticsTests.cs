using System.Text.RegularExpressions;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Bluent.UI.Utilities;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class HierarchyTreeBrowserRenderSemanticsTests
{
    [Test]
    public async Task BrowserForwardsAccessibleNameAndSafeAttributesToTreeRoot()
    {
        var markup = await RenderBrowserAsync(new Dictionary<string, object?>
        {
            [nameof(HierarchyTreeBrowser.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "organization-tree",
                ["aria-label"] = "Organization hierarchy",
                ["data-testid"] = "organization-tree",
                ["role"] = "button",
                ["tabindex"] = "4"
            }
        });

        var treeRoot = Regex.Match(markup, """<div[^>]*role="tree"[^>]*>""");

        Assert.Multiple(() =>
        {
            Assert.That(treeRoot.Success, Is.True);
            Assert.That(treeRoot.Value, Does.Contain("id=\"organization-tree\""));
            Assert.That(treeRoot.Value, Does.Contain("aria-label=\"Organization hierarchy\""));
            Assert.That(treeRoot.Value, Does.Contain("data-testid=\"organization-tree\""));
            Assert.That(treeRoot.Value, Does.Contain("role=\"tree\""));
            Assert.That(treeRoot.Value, Does.Not.Contain("tabindex"));
            Assert.That(treeRoot.Value, Does.Not.Contain("role=\"button\""));
        });
    }

    [Test]
    public async Task BrowserForwardsAriaLabelledByToTheTreeRoot()
    {
        var markup = await RenderBrowserAsync(new Dictionary<string, object?>
        {
            [nameof(HierarchyTreeBrowser.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-labelledby"] = "organization-tree-heading"
            }
        });

        var treeRoot = Regex.Match(markup, """<div[^>]*role="tree"[^>]*>""");

        Assert.Multiple(() =>
        {
            Assert.That(treeRoot.Success, Is.True);
            Assert.That(treeRoot.Value, Does.Contain("aria-labelledby=\"organization-tree-heading\""));
            Assert.That(treeRoot.Value, Does.Not.Contain("aria-label="));
        });
    }

    [Test]
    public async Task BrowserRendersHierarchyBranchesAndLeavesWithTreeOwnedSemantics()
    {
        var markup = await RenderBrowserAsync();
        var nodes = Regex.Matches(markup, """<li[^>]*role="treeitem"[^>]*>""")
            .Select(match => match.Value)
            .ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(nodes, Has.Length.EqualTo(2));
            Assert.That(nodes[0], Does.Contain("aria-level=\"1\""));
            Assert.That(nodes[0], Does.Contain("aria-posinset=\"1\""));
            Assert.That(nodes[0], Does.Contain("aria-setsize=\"2\""));
            Assert.That(nodes[0], Does.Contain("aria-expanded=\"false\""));
            Assert.That(nodes[1], Does.Contain("aria-level=\"1\""));
            Assert.That(nodes[1], Does.Contain("aria-posinset=\"2\""));
            Assert.That(nodes[1], Does.Contain("aria-setsize=\"2\""));
            Assert.That(nodes[1], Does.Not.Contain("aria-expanded"));
            Assert.That(nodes.Count(node => node.Contains("tabindex=\"0\"", StringComparison.Ordinal)), Is.EqualTo(1));
            Assert.That(markup, Does.Contain("Engineering"));
            Assert.That(markup, Does.Contain("Shared document"));
            Assert.That(markup, Does.Not.Contain("aria-selected"));
        });
    }

    [Test]
    public async Task ItemOptionsRemainsPresentationalContentInsideTheTreeItem()
    {
        var markup = await RenderBrowserAsync(options: item => builder =>
        {
            builder.OpenElement(0, "span");
            builder.AddAttribute(1, "class", "hierarchy-metadata");
            builder.AddContent(2, $"Metadata: {item.Name}");
            builder.CloseElement();
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"hierarchy-metadata\""));
            Assert.That(markup, Does.Contain("Metadata: Engineering"));
            // The shared Tree owns one internal, aria-hidden, tabindex=-1 disclosure
            // button for the branch. ItemOptions itself contributes no interactive child.
            Assert.That(Regex.Matches(markup, "<button").Count, Is.EqualTo(1));
            Assert.That(markup, Does.Contain("class=\"expander\" aria-hidden=\"true\""));
            Assert.That(markup, Does.Contain("tabindex=\"-1\""));
            Assert.That(markup, Does.Not.Contain("<a "));
            Assert.That(markup, Does.Not.Contain("<input"));
        });
    }

    [Test]
    public void BrowserPreservesItsExistingPublicParameterAndMethodContract()
    {
        var directParameters = typeof(HierarchyTreeBrowser)
            .GetProperties(System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(HierarchyTreeBrowser) &&
                               property.GetCustomAttributes(typeof(ParameterAttribute), inherit: true).Length > 0)
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();
        var declaredMethods = typeof(HierarchyTreeBrowser)
            .GetMethods(System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.Public |
                        System.Reflection.BindingFlags.DeclaredOnly)
            .Where(method => !method.IsSpecialName)
            .Select(method => method.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(directParameters, Is.EqualTo(new[]
            {
                "GetHierarchyItems", "ItemIcon", "ItemOptions", "OnItemDeselected", "OnItemSelected",
                "OnPathSelected", "RootItemExpandedIcon", "RootItemIcon", "RootOnly"
            }));
            Assert.That(declaredMethods, Is.EqualTo(new[]
            {
                "AddItem", "IsSelected", "OnItemClicked", "RefreshAsync", "RemoveItem"
            }));
        });
    }

    private static async Task<string> RenderBrowserAsync(
        Dictionary<string, object?>? additionalParameters = null,
        RenderFragment<HierarchyItem>? options = null)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var parameters = additionalParameters is null
            ? new Dictionary<string, object?>()
            : new Dictionary<string, object?>(additionalParameters);
        parameters[nameof(HierarchyTreeBrowser.GetHierarchyItems)] =
            (ReadHierarchyItemsDelegate)(path => ValueTask.FromResult(path is null
                ? new List<HierarchyItem>
                {
                    new HierarchyRootItem("Engineering"),
                    new HierarchyItem("Shared document")
                }
                : new List<HierarchyItem> { new HierarchyItem("API Gateway") }));
        if (options is not null)
            parameters[nameof(HierarchyTreeBrowser.ItemOptions)] = options;

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<HierarchyTreeBrowser>(
                ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(
            string identifier,
            CancellationToken cancellationToken,
            object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);
    }
}
