using Bluent.Core;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Bluent.UI.Icons;
using Bluent.UI.Utilities;
using Bluent.UI.Utilities.Abstractions;
using System.Reflection;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.HtmlRendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class MdiTabToolbarItemRenderSemanticsTests
{
    [Test]
    public async Task IconOnlyDocumentCommandUsesTooltipAsPrimaryAccessibleName()
    {
        var document = new TestMdiDocument(new CommandManager());
        document.Items.Add(new DocumentToolbarCommand(FluentIcons.Save, () => Task.CompletedTask)
        {
            Tooltip = "Save document"
        });

        var markup = await RenderToolbarAsync(document);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-label=\"Save document\""));
        });
    }

    [Test]
    public async Task DocumentToolbarCommandsPreserveTextDividerAndNativeDisabledState()
    {
        var document = new TestMdiDocument(new CommandManager());
        document.Items.Add(new DocumentToolbarCommand(FluentIcons.Save, () => Task.CompletedTask)
        {
            Text = "Save",
            Tooltip = "Save document"
        });
        document.Items.Add(new DocumentToolbarDivider());
        document.Items.Add(new DocumentToolbarCommand(FluentIcons.SubtractCircle, () => Task.CompletedTask)
        {
            Text = "Delete",
            Tooltip = "Delete document",
            CanExecute = () => false
        });

        var markup = await RenderToolbarAsync(document);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("Save"));
            Assert.That(markup, Does.Contain("Delete"));
            Assert.That(markup, Does.Contain("role=\"separator\""));
            Assert.That(Regex.IsMatch(markup, @"<button\b[^>]*\bdisabled(?:=|\s|>)", RegexOptions.IgnoreCase), Is.True,
                "A command whose CanExecute predicate is false must render a native disabled button.");
        });
    }

    [Test]
    public void MdiTabToolbarItemPreservesItsSinglePublicDocumentParameter()
    {
        var parameters = typeof(MdiTabToolbarItem)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(MdiTabToolbarItem) &&
                property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .ToArray();

        Assert.That(parameters, Is.EqualTo(new[] { nameof(MdiTabToolbarItem.Document) }));
    }

    [Test]
    public void VisibleCommandTextTakesPrecedenceOverTooltipForOverflowLabel()
    {
        var command = new DocumentToolbarCommand(FluentIcons.Save, () => Task.CompletedTask)
        {
            Text = "Save",
            Tooltip = "Save the current document"
        };

        var label = InvokeGetMenuLabel(command);

        Assert.That(label, Is.EqualTo("Save"));
    }

    [Test]
    public void TooltipIsUsedWhenCommandTextIsNullOrWhitespace()
    {
        var nullText = new DocumentToolbarCommand(FluentIcons.Save, () => Task.CompletedTask)
        {
            Text = null,
            Tooltip = "Save document"
        };
        var blankText = new DocumentToolbarCommand(FluentIcons.Save, () => Task.CompletedTask)
        {
            Text = "  ",
            Tooltip = "Save document"
        };

        Assert.Multiple(() =>
        {
            Assert.That(InvokeGetMenuLabel(nullText), Is.EqualTo("Save document"));
            Assert.That(InvokeGetMenuLabel(blankText), Is.EqualTo("Save document"));
        });
    }

    private static string? InvokeGetMenuLabel(DocumentToolbarCommand command)
    {
        var method = typeof(MdiTabToolbarItem).GetMethod(
            "GetMenuLabel",
            System.Reflection.BindingFlags.Static | System.Reflection.BindingFlags.NonPublic);
        Assert.That(method, Is.Not.Null);
        return (string?)method!.Invoke(null, [command]);
    }

    private static async Task<string> RenderToolbarAsync(IMdiDocument document)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();
        services.AddSingleton<IMdiService, TestMdiService>();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        HtmlRootComponent root = default;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            root = await renderer.RenderComponentAsync<Toolbar>(ParameterView.FromDictionary(
                new Dictionary<string, object?>
                {
                    [nameof(Toolbar.ChildContent)] = (RenderFragment)(builder =>
                    {
                        builder.OpenComponent<MdiTabToolbarItem>(0);
                        builder.AddAttribute(1, nameof(MdiTabToolbarItem.Document), document);
                        builder.CloseComponent();
                    })
                }));
            await root.QuiescenceTask;
        });

        return await renderer.Dispatcher.InvokeAsync(root.ToHtmlString);
    }

    private sealed class TestMdiDocument(CommandManager commandManager) : IMdiDocument
    {
        public CommandManager CommandManager { get; set; } = commandManager;
        public string Title => "Toolbar test document";
        public IconDefinition Icon => FluentIcons.Document;
        public List<DocumentToolbarItem> Items { get; } = [];
        public bool HasChanges => CommandManager.HasChanges;
        public void OnActivated() { }
        public void OnDeactivated() { }
    }

    private sealed class TestMdiService : IMdiService
    {
        public void OpenDocument<TComponent>(string? id = null, CommandManager? commandManager = null,
            Dictionary<string, object?>? parameters = null)
            where TComponent : ComponentBase, IMdiDocument { }
        public void TabItemStateHasChanged() { }
        public void CloseDocument(string id) { }
    }

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            ValueTask.FromException<TValue>(new NotSupportedException("Static renderer tests do not invoke JavaScript."));

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) =>
            ValueTask.FromException<TValue>(new NotSupportedException("Static renderer tests do not invoke JavaScript."));
    }
}
