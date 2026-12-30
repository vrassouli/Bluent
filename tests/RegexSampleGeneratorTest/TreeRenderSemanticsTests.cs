using System.Reflection;
using System.Text.RegularExpressions;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class TreeRenderSemanticsTests
{
    [Test]
    public void TreeKeepsItsExistingDeclaredPublicMethodContract()
    {
        var publicDeclaredMethods = typeof(Tree)
            .GetMethods(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(method => !method.IsSpecialName)
            .Select(method => method.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

        Assert.That(publicDeclaredMethods, Is.EqualTo(new[] { "GetClasses" }));

        var explicitDispose = typeof(Tree).GetMethod(
            "System.IAsyncDisposable.DisposeAsync",
            BindingFlags.Instance | BindingFlags.NonPublic);
        Assert.That(explicitDispose, Is.Not.Null);
    }
    [Test]
    public async Task TreeUsesNamedTreeRootRovingTreeitemsAndNestedGroups()
    {
        var markup = await RenderTreeAsync(TreeContent(), new Dictionary<string, object?>
        {
            [nameof(Tree.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "Project navigation",
                ["data-testid"] = "project-tree"
            }
        });

        var treeRoot = Regex.Match(markup, @"<div[^>]*role=""tree""[^>]*>");
        var nodes = Regex.Matches(markup, @"<li[^>]*role=""treeitem""[^>]*>")
            .Select(match => match.Value).ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(treeRoot.Success, Is.True);
            Assert.That(treeRoot.Value, Does.Contain(@"aria-label=""Project navigation"""));
            Assert.That(treeRoot.Value, Does.Contain(@"data-testid=""project-tree"""));
            Assert.That(nodes, Has.Length.EqualTo(3));
            Assert.That(nodes[0], Does.Contain(@"tabindex=""0"""));
            Assert.That(nodes[0], Does.Contain(@"aria-level=""1"""));
            Assert.That(nodes[0], Does.Contain(@"aria-posinset=""1"""));
            Assert.That(nodes[0], Does.Contain(@"aria-setsize=""1"""));
            Assert.That(nodes[0], Does.Contain(@"aria-expanded=""true"""));
            Assert.That(nodes[1], Does.Contain(@"tabindex=""-1"""));
            Assert.That(nodes[1], Does.Contain(@"aria-level=""2"""));
            Assert.That(nodes[1], Does.Contain(@"aria-posinset=""1"""));
            Assert.That(nodes[1], Does.Contain(@"aria-setsize=""2"""));
            Assert.That(nodes[2], Does.Contain(@"aria-level=""2"""));
            Assert.That(nodes[2], Does.Contain(@"aria-posinset=""2"""));
            Assert.That(nodes[2], Does.Not.Contain("aria-expanded"));
            Assert.That(Regex.Matches(markup, @"<ul[^>]*role=""group""").Count, Is.EqualTo(1));
            Assert.That(markup, Does.Not.Contain("aria-selected"));
            Assert.That(markup, Does.Contain("Bluent"));
            Assert.That(markup, Does.Contain("Ruzin"));
        });
    }

    [Test]
    public async Task CheckboxModeExposesTriStateOnTreeitemWithoutSecondTabStop()
    {
        var markup = await RenderTreeAsync(TreeContent(checkedState: true), new Dictionary<string, object?>
        {
            [nameof(Tree.CheckboxMode)] = TreeCheckboxMode.Cascade
        });
        var nodes = Regex.Matches(markup, @"<li[^>]*role=""treeitem""[^>]*>")
            .Select(match => match.Value).ToArray();
        var checkboxInputs = Regex.Matches(markup, @"<input[^>]*type=""checkbox""[^>]*>")
            .Select(match => match.Value).ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(nodes, Has.Length.EqualTo(3));
            Assert.That(nodes[0], Does.Contain(@"aria-checked=""mixed"""));
            Assert.That(nodes[1], Does.Contain(@"aria-checked=""true"""));
            Assert.That(nodes[2], Does.Contain(@"aria-checked=""false"""));
            Assert.That(checkboxInputs, Has.Length.EqualTo(3));
            Assert.That(checkboxInputs.All(input => input.Contains(@"tabindex=""-1""")), Is.True);
            Assert.That(checkboxInputs.All(input => input.Contains(@"aria-hidden=""true""")), Is.True);
            Assert.That(markup, Does.Not.Contain("aria-selected"));
        });
    }

    [Test]
    public async Task LeafOmitsExpansionStateAndLinkKeepsNativeHrefAndTarget()
    {
        var markup = await RenderTreeAsync((RenderFragment)(builder =>
        {
            builder.OpenComponent<TreeItem>(0);
            builder.AddAttribute(1, nameof(TreeItem.Title), "Open details");
            builder.AddAttribute(2, nameof(TreeItem.Href), "/details");
            builder.AddAttribute(3, nameof(TreeItem.Target), "_blank");
            builder.CloseComponent();
        }));

        var node = Regex.Match(markup, @"<li[^>]*role=""treeitem""[^>]*>");
        Assert.Multiple(() =>
        {
            Assert.That(node.Success, Is.True);
            Assert.That(node.Value, Does.Not.Contain("aria-expanded"));
            Assert.That(markup, Does.Contain(@"href=""/details"""));
            Assert.That(markup, Does.Contain(@"target=""_blank"""));
            Assert.That(markup, Does.Contain(@"<a class=""item-content"""));
            Assert.That(markup, Does.Contain(@"tabindex=""-1"""));
        });
    }

    [Test]
    public async Task ExpanderIsARealButtonAndCannotBecomeAnotherTabStop()
    {
        var markup = await RenderTreeAsync(TreeContent());
        var expander = Regex.Match(markup, @"<button[^>]*class=""expander""[^>]*>");

        Assert.Multiple(() =>
        {
            Assert.That(expander.Success, Is.True);
            Assert.That(expander.Value, Does.Contain(@"type=""button"""));
            Assert.That(expander.Value, Does.Contain(@"aria-expanded=""true"""));
            Assert.That(expander.Value, Does.Contain(@"tabindex=""-1"""));
            Assert.That(expander.Value, Does.Contain(@"aria-hidden=""true"""));
        });
    }

    [Test]
    public async Task CallerCannotOverrideTreeOwnedSemanticAttributes()
    {
        var markup = await RenderTreeAsync((RenderFragment)(builder =>
        {
            builder.OpenComponent<TreeItem>(0);
            builder.AddAttribute(1, nameof(TreeItem.Title), "Locked semantics");
            builder.AddAttribute(2, nameof(TreeItem.AdditionalAttributes), new Dictionary<string, object>
            {
                ["role"] = "button",
                ["tabindex"] = "4",
                ["aria-expanded"] = "false",
                ["aria-level"] = "99",
                ["data-testid"] = "locked-node"
            });
            builder.CloseComponent();
        }), new Dictionary<string, object?>
        {
            [nameof(Tree.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["role"] = "listbox",
                ["tabindex"] = "0",
                ["aria-label"] = "Locked tree"
            }
        });

        var treeRoot = Regex.Match(markup, @"<div[^>]*>");
        var node = Regex.Match(markup, @"<li[^>]*role=""treeitem""[^>]*>");
        Assert.Multiple(() =>
        {
            Assert.That(treeRoot.Value, Does.Contain(@"role=""tree"""));
            Assert.That(treeRoot.Value, Does.Contain(@"aria-label=""Locked tree"""));
            Assert.That(treeRoot.Value, Does.Not.Contain("tabindex"));
            Assert.That(node.Value, Does.Contain(@"tabindex=""0"""));
            Assert.That(node.Value, Does.Contain(@"aria-level=""1"""));
            Assert.That(node.Value, Does.Contain(@"data-testid=""locked-node"""));
            Assert.That(node.Value, Does.Not.Contain(@"role=""button"""));
            Assert.That(node.Value, Does.Not.Contain(@"tabindex=""4"""));
            Assert.That(node.Value, Does.Not.Contain(@"aria-level=""99"""));
        });
    }

    [Test]
    public async Task TreeItemForwardsAccessibleNameAndSafeAttributesButProtectsTreeOwnedSemantics()
    {
        var markup = await RenderTreeAsync((RenderFragment)(builder =>
        {
            builder.OpenComponent<TreeItem>(0);
            builder.AddAttribute(1, nameof(TreeItem.Title), "Release branch");
            builder.AddAttribute(2, nameof(TreeItem.AdditionalAttributes), new Dictionary<string, object>
            {
                ["aria-label"] = "Release branch item",
                ["data-testid"] = "treeitem-release",
                ["role"] = "button",
                ["tabindex"] = "7",
                ["aria-expanded"] = "false",
                ["aria-level"] = "99",
                ["aria-posinset"] = "99",
                ["aria-setsize"] = "99",
                ["aria-checked"] = "true"
            });
            builder.CloseComponent();
        }));

        var node = Regex.Match(markup, @"<li[^>]*role=""treeitem""[^>]*>");
        Assert.Multiple(() =>
        {
            Assert.That(node.Success, Is.True);
            Assert.That(node.Value, Does.Contain(@"aria-label=""Release branch item"""));
            Assert.That(node.Value, Does.Contain(@"data-testid=""treeitem-release"""));
            Assert.That(node.Value, Does.Contain(@"tabindex=""0"""));
            Assert.That(node.Value, Does.Contain(@"aria-level=""1"""));
            Assert.That(node.Value, Does.Contain(@"aria-posinset=""1"""));
            Assert.That(node.Value, Does.Contain(@"aria-setsize=""1"""));
            Assert.That(node.Value, Does.Not.Contain(@"role=""button"""));
            Assert.That(node.Value, Does.Not.Contain(@"tabindex=""7"""));
            Assert.That(node.Value, Does.Not.Contain(@"aria-expanded"));
            Assert.That(node.Value, Does.Not.Contain(@"aria-level=""99"""));
            Assert.That(node.Value, Does.Not.Contain(@"aria-posinset=""99"""));
            Assert.That(node.Value, Does.Not.Contain(@"aria-setsize=""99"""));
            Assert.That(node.Value, Does.Not.Contain(@"aria-checked"));
        });
    }
    [Test]
    public void TreeAndTreeItemKeepTheExistingPublicParameterSurface()
    {
        Assert.Multiple(() =>
        {
            Assert.That(GetDirectParameters(typeof(Tree)), Is.EqualTo(new[]
            {
                "CanDrag", "CanDrop", "CanReorder", "CheckboxMode", "ChildContent",
                "CircularCheckboxes", "Draggable", "OnClick", "OnInsertAfter", "OnItemDrop",
                "Orderable", "ToggleCheckStateOnClick", "ToggleSubItemsOnClick"
            }));
            var sharedContext = typeof(Tree).GetProperty(nameof(Tree.SharedContext));
            Assert.That(sharedContext?.GetCustomAttribute<CascadingParameterAttribute>(), Is.Not.Null);
            Assert.That(sharedContext?.GetCustomAttribute<ParameterAttribute>(), Is.Null);
            Assert.That(GetDirectParameters(typeof(TreeItem)), Is.EqualTo(new[]
            {
                "ChildContent", "Data", "DisableCheckBox", "DragData", "Expandable",
                "Expanded", "ExpandedChanged", "ExpandedIcon", "Href", "Icon",
                "IsChecked", "IsCheckedChanged", "ItemTemplate", "OnClick", "Target", "Title"
            }));
        });
    }

    private static string[] GetDirectParameters(Type componentType) =>
        componentType.GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == componentType &&
                               property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name)
            .ToArray();

    private static RenderFragment TreeContent(bool checkedState = false) => builder =>
    {
        builder.OpenComponent<TreeItem>(0);
        builder.AddAttribute(1, nameof(TreeItem.Title), "Workspace");
        builder.AddAttribute(2, nameof(TreeItem.Expanded), true);
        builder.AddAttribute(3, nameof(TreeItem.ChildContent), (RenderFragment)(children =>
        {
            children.OpenComponent<TreeItem>(0);
            children.AddAttribute(1, nameof(TreeItem.Title), "Bluent");
            children.AddAttribute(2, nameof(TreeItem.IsChecked), checkedState);
            children.CloseComponent();

            children.OpenComponent<TreeItem>(3);
            children.AddAttribute(4, nameof(TreeItem.Title), "Ruzin");
            children.AddAttribute(5, nameof(TreeItem.IsChecked), false);
            children.CloseComponent();
        }));
        builder.CloseComponent();
    };

    private static async Task<string> RenderTreeAsync(
        RenderFragment childContent,
        Dictionary<string, object?>? additionalParameters = null)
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
        parameters[nameof(Tree.ChildContent)] = childContent;

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Tree>(ParameterView.FromDictionary(parameters));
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
