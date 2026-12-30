using System.Reflection;
using Bluent.Core;
using Bluent.UI.Icons;
using Bluent.UI.Utilities;
using Bluent.UI.Utilities.Abstractions;

namespace RegexSampleGeneratorTest;

public sealed class MdiTabRenderSemanticsTests
{
    [Test]
    public void DynamicParametersAreCopiedBeforeTheCommandManagerIsInjected()
    {
        var commandManager = new CommandManager();
        var consumerParameters = new Dictionary<string, object?>
        {
            ["DocumentId"] = "invoice-42"
        };
        var tab = new MdiTab();
        typeof(MdiTab).GetProperty(nameof(MdiTab.Parameters))!.SetValue(tab, consumerParameters);
        typeof(MdiTab).GetProperty(nameof(MdiTab.CommandManager))!.SetValue(tab, commandManager);

        var getParameters = typeof(MdiTab).GetMethod("GetParameters", BindingFlags.Instance | BindingFlags.NonPublic);
        Assert.That(getParameters, Is.Not.Null);
        var renderedParameters = (IDictionary<string, object?>)getParameters!.Invoke(tab, null)!;

        Assert.Multiple(() =>
        {
            Assert.That(renderedParameters, Is.Not.SameAs(consumerParameters));
            Assert.That(renderedParameters["DocumentId"], Is.EqualTo("invoice-42"));
            Assert.That(renderedParameters[nameof(MdiTab.CommandManager)], Is.SameAs(commandManager));
            Assert.That(consumerParameters.ContainsKey(nameof(MdiTab.CommandManager)), Is.False);
        });
    }

    [Test]
    public void DynamicParametersAreCopiedAgainWhenTheConsumerChangesItsDictionary()
    {
        var parameters = new Dictionary<string, object?>
        {
            ["DocumentName"] = "Before"
        };
        var tab = new MdiTab();
        typeof(MdiTab).GetProperty(nameof(MdiTab.Parameters))!.SetValue(tab, parameters);
        var getParameters = typeof(MdiTab).GetMethod("GetParameters", BindingFlags.Instance | BindingFlags.NonPublic);
        Assert.That(getParameters, Is.Not.Null);

        var first = (IDictionary<string, object?>)getParameters!.Invoke(tab, null)!;
        parameters["DocumentName"] = "After";
        var second = (IDictionary<string, object?>)getParameters.Invoke(tab, null)!;

        Assert.Multiple(() =>
        {
            Assert.That(first["DocumentName"], Is.EqualTo("Before"));
            Assert.That(second["DocumentName"], Is.EqualTo("After"));
            Assert.That(first, Is.Not.SameAs(second));
            Assert.That(parameters.ContainsKey(nameof(MdiTab.CommandManager)), Is.False);
        });
    }

    [Test]
    public void OverflowIdentityIsStableForTheSameDocumentAndDistinctAcrossDocuments()
    {
        var firstRender = new MdiTab();
        var menuRender = new MdiTab();
        var otherDocument = new MdiTab();

        typeof(MdiTab).GetProperty(nameof(MdiTab.TabId))!.SetValue(firstRender, "document-1");
        typeof(MdiTab).GetProperty(nameof(MdiTab.TabId))!.SetValue(menuRender, "document-1");
        typeof(MdiTab).GetProperty(nameof(MdiTab.TabId))!.SetValue(otherDocument, "document-2");

        var identity = typeof(MdiTab).GetProperty("OverflowIdentity", BindingFlags.Instance | BindingFlags.NonPublic);
        Assert.That(identity, Is.Not.Null);
        var first = identity!.GetValue(firstRender);
        var clone = identity.GetValue(menuRender);
        var other = identity.GetValue(otherDocument);

        Assert.Multiple(() =>
        {
            Assert.That(first, Is.EqualTo(clone));
            Assert.That(first, Is.Not.EqualTo(other));
            Assert.That(first?.GetType().IsNotPublic, Is.True);
        });
    }

    [Test]
    public async Task ToolbarItemMovesSubscriptionsWhenTheSameDocumentReplacesItsCommandManager()
    {
        var originalManager = new CommandManager();
        var replacementManager = new CommandManager();
        var document = new TestMdiDocument(originalManager);
        var toolbarItem = new MdiTabToolbarItem();

        typeof(MdiTabToolbarItem).GetProperty(nameof(MdiTabToolbarItem.Document))!.SetValue(toolbarItem, document);
        InvokeOnParametersSet(toolbarItem);

        Assert.Multiple(() =>
        {
            Assert.That(GetSubscribedCommandManager(toolbarItem), Is.SameAs(originalManager));
            Assert.That(GetEventHandlerCount(originalManager, "CommandExecuted"), Is.EqualTo(1));
            Assert.That(GetEventHandlerCount(originalManager, "SavePointChanged"), Is.EqualTo(1));
        });

        document.CommandManager = replacementManager;
        InvokeOnParametersSet(toolbarItem);

        Assert.Multiple(() =>
        {
            Assert.That(GetSubscribedCommandManager(toolbarItem), Is.SameAs(replacementManager));
            Assert.That(GetEventHandlerCount(originalManager, "CommandExecuted"), Is.Zero);
            Assert.That(GetEventHandlerCount(originalManager, "SavePointChanged"), Is.Zero);
            Assert.That(GetEventHandlerCount(replacementManager, "CommandExecuted"), Is.EqualTo(1));
            Assert.That(GetEventHandlerCount(replacementManager, "SavePointChanged"), Is.EqualTo(1));
        });

        await toolbarItem.DisposeAsync();

        Assert.Multiple(() =>
        {
            Assert.That(GetSubscribedCommandManager(toolbarItem), Is.Null);
            Assert.That(GetEventHandlerCount(replacementManager, "CommandExecuted"), Is.Zero);
            Assert.That(GetEventHandlerCount(replacementManager, "SavePointChanged"), Is.Zero);
        });
    }

    private static void InvokeOnParametersSet(MdiTabToolbarItem component)
    {
        typeof(MdiTabToolbarItem)
            .GetMethod("OnParametersSet", BindingFlags.Instance | BindingFlags.NonPublic)!
            .Invoke(component, null);
    }

    private static CommandManager? GetSubscribedCommandManager(MdiTabToolbarItem component) =>
        (CommandManager?)typeof(MdiTabToolbarItem)
            .GetField("_subscribedCommandManager", BindingFlags.Instance | BindingFlags.NonPublic)!
            .GetValue(component);

    private static int GetEventHandlerCount(CommandManager commandManager, string eventName) =>
        ((Delegate?)typeof(CommandManager)
            .GetField(eventName, BindingFlags.Instance | BindingFlags.NonPublic)!
            .GetValue(commandManager))?.GetInvocationList().Length ?? 0;

    private sealed class TestMdiDocument(CommandManager commandManager) : IMdiDocument
    {
        public CommandManager CommandManager { get; set; } = commandManager;
        public string Title => "Toolbar test document";
        public IconDefinition Icon => default;
        public List<DocumentToolbarItem> Items { get; } = new();
        public bool HasChanges => CommandManager.HasChanges;
        public void OnActivated() { }
        public void OnDeactivated() { }
    }

    [Test]
    public void MdiTabListExposesOptInControlledStableTabOrderWithoutChangingExistingDefaults()
    {
        var list = new MdiTabList();
        var parameterProperties = typeof(MdiTabList)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.GetCustomAttribute<Microsoft.AspNetCore.Components.ParameterAttribute>() is not null)
            .ToDictionary(property => property.Name, StringComparer.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(parameterProperties[nameof(MdiTabList.Reorderable)].PropertyType, Is.EqualTo(typeof(bool)));
            Assert.That(parameterProperties[nameof(MdiTabList.TabOrder)].PropertyType, Is.EqualTo(typeof(IReadOnlyList<string>)));
            Assert.That(parameterProperties[nameof(MdiTabList.TabOrderChanged)].PropertyType, Is.EqualTo(typeof(Microsoft.AspNetCore.Components.EventCallback<IReadOnlyList<string>>)));
            Assert.That(list.Reorderable, Is.False);
            Assert.That(list.TabOrder, Is.Null);
            Assert.That(parameterProperties.Keys, Does.Contain(nameof(MdiTabList.TabChanged)));
            Assert.That(parameterProperties.Keys, Does.Contain(nameof(MdiTabList.EmptyContent)));
            Assert.That(parameterProperties.Keys, Does.Contain(nameof(MdiTabList.Class)));
        });
    }

    [Test]
    public void DisposeIsSafeAndIdempotentWhenNoTabListIsCascaded()
    {
        var tab = new MdiTab();

        Assert.DoesNotThrow(tab.Dispose);
        Assert.DoesNotThrow(tab.Dispose);
    }

    [Test]
    public void MdiTabListStylesUseValidDeepSelectorAndFlexHeightConstraints()
    {
        var repoRoot = FindRepoRoot();
        var scopedCss = File.ReadAllText(Path.Combine(repoRoot, "src", "Bluent.UI.Utilities", "MdiTab", "MdiTabList.razor.css"));
        var compiledCss = File.ReadAllText(Path.Combine(repoRoot, "src", "Bluent.UI", "wwwroot", "bluent.ui.components.min.css"));

        Assert.Multiple(() =>
        {
            Assert.That(scopedCss, Does.Not.Contain("::deep("));
            Assert.That(scopedCss, Does.Contain(".bui-mdi-tab-list ::deep .bui-tab-list"));
            Assert.That(scopedCss, Does.Contain("flex: 0 0 auto;"));
            Assert.That(compiledCss, Does.Contain(".bui-mdi-tab-list{"));
            Assert.That(compiledCss, Does.Contain(".bui-mdi-tab-list>.bui-tab-list{"));
            Assert.That(compiledCss, Does.Contain(".bui-mdi-tab-list:has(>.mdi-tab-order-actions)>.bui-tab-list>.header{"));
            Assert.That(compiledCss, Does.Contain(".bui-mdi-tab-list>.mdi-tab-order-actions>.bui-button.mdi-tab-order-button{"));
        });
    }

    [Test]
    public void MdiTabListReorderButtonsUseTriangleIconsAndDoNotRenderStatusSpan()
    {
        var repoRoot = FindRepoRoot();
        var razor = File.ReadAllText(Path.Combine(repoRoot, "src", "Bluent.UI.Utilities", "MdiTab", "MdiTabList.razor"));

        Assert.Multiple(() =>
        {
            Assert.That(razor, Does.Contain("FluentIcons.TriangleLeft"));
            Assert.That(razor, Does.Contain("FluentIcons.TriangleRight"));
            Assert.That(razor, Does.Not.Contain("visually-hidden"));
            Assert.That(razor, Does.Not.Contain("role=\"status\""));
        });
    }

    private static string FindRepoRoot()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null)
        {
            if (File.Exists(Path.Combine(dir.FullName, "Bluent.sln")))
            {
                return dir.FullName;
            }
            dir = dir.Parent;
        }

        throw new DirectoryNotFoundException("Could not locate Bluent.sln from test base directory.");
    }
}
