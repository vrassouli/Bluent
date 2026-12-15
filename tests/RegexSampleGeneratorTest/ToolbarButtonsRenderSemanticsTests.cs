using System.Reflection;
using System.Text.RegularExpressions;
using Bluent.Core;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Bluent.UI.Utilities;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.HtmlRendering;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class ToolbarButtonsRenderSemanticsTests
{
    [Test]
    public async Task ButtonsReflectCommandManagerStateAndSavePointTransitions()
    {
        var manager = new CommandManager();
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        HtmlRootComponent root = default;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            root = await renderer.RenderComponentAsync<Toolbar>(ParameterView.FromDictionary(
                new Dictionary<string, object?>
                {
                    [nameof(Toolbar.AdditionalAttributes)] = new Dictionary<string, object>
                    {
                        ["aria-label"] = "Document actions"
                    },
                    [nameof(Toolbar.ChildContent)] = Buttons(manager)
                }));
            await root.QuiescenceTask;
        });

        AssertButtons(await MarkupAsync(renderer, root!), saveDisabled: true, undoDisabled: true, redoDisabled: true);

        manager.Do(new ChangeValueCommand());
        await FlushAsync(renderer);
        AssertButtons(await MarkupAsync(renderer, root!), saveDisabled: false, undoDisabled: false, redoDisabled: true);

        manager.SetSavePoint();
        await FlushAsync(renderer);
        AssertButtons(await MarkupAsync(renderer, root!), saveDisabled: true, undoDisabled: false, redoDisabled: true);

        manager.Undo();
        await FlushAsync(renderer);
        AssertButtons(await MarkupAsync(renderer, root!), saveDisabled: false, undoDisabled: true, redoDisabled: false);

        manager.Redo();
        await FlushAsync(renderer);
        AssertButtons(await MarkupAsync(renderer, root!), saveDisabled: true, undoDisabled: false, redoDisabled: true);

        manager.Reset();
        await FlushAsync(renderer);
        AssertButtons(await MarkupAsync(renderer, root!), saveDisabled: true, undoDisabled: true, redoDisabled: true);
    }

    [Test]
    public async Task ReplacingCommandManagerDetachesPreviousSubscriptions()
    {
        var firstManager = new CommandManager();
        var secondManager = new CommandManager();
        var state = new ManagerSwitchState(firstManager);
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        HtmlRootComponent root = default;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            root = await renderer.RenderComponentAsync<ManagerSwitchHarness>(ParameterView.FromDictionary(
                new Dictionary<string, object?>
                {
                    [nameof(ManagerSwitchHarness.State)] = state
                }));
            await root.QuiescenceTask;
        });

        await renderer.Dispatcher.InvokeAsync(() => state.SetManager(secondManager));
        await FlushAsync(renderer);

        firstManager.Do(new ChangeValueCommand());
        await FlushAsync(renderer);
        AssertButtons(await MarkupAsync(renderer, root), saveDisabled: true, undoDisabled: true, redoDisabled: true);

        secondManager.Do(new ChangeValueCommand());
        await FlushAsync(renderer);
        AssertButtons(await MarkupAsync(renderer, root), saveDisabled: false, undoDisabled: false, redoDisabled: true);
    }
    [Test]
    public async Task IconOnlyButtonsUseTooltipAsAccessibleNameFallback()
    {
        var manager = new CommandManager();
        manager.Do(new ChangeValueCommand());
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        HtmlRootComponent root = default;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            root = await renderer.RenderComponentAsync<Toolbar>(ParameterView.FromDictionary(
                new Dictionary<string, object?>
                {
                    [nameof(Toolbar.AdditionalAttributes)] = new Dictionary<string, object>
                    {
                        ["aria-label"] = "Document actions"
                    },
                    [nameof(Toolbar.ChildContent)] = (RenderFragment)(builder =>
                    {
                        builder.OpenComponent<SaveToolbarButton>(0);
                        builder.AddAttribute(1, nameof(SaveToolbarButton.CommandManager), manager);
                        builder.AddAttribute(2, nameof(SaveToolbarButton.Tooltip), "Save document");
                        builder.CloseComponent();

                        builder.OpenComponent<UndoToolbarButton>(3);
                        builder.AddAttribute(4, nameof(UndoToolbarButton.CommandManager), manager);
                        builder.AddAttribute(5, nameof(UndoToolbarButton.Tooltip), "Undo last change");
                        builder.CloseComponent();

                        builder.OpenComponent<RedoToolbarButton>(6);
                        builder.AddAttribute(7, nameof(RedoToolbarButton.CommandManager), manager);
                        builder.AddAttribute(8, nameof(RedoToolbarButton.Tooltip), "Redo last change");
                        builder.CloseComponent();
                    })
                }));
            await root.QuiescenceTask;
        });

        var markup = await MarkupAsync(renderer, root!);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-label=\"Save document\""));
            Assert.That(markup, Does.Contain("aria-label=\"Undo last change\""));
            Assert.That(markup, Does.Contain("aria-label=\"Redo last change\""));
        });
    }

    [Test]
    public void ExistingPublicParameterContractIsPreserved()
    {
        Assert.Multiple(() =>
        {
            Assert.That(DirectParameters(typeof(SaveToolbarButton)),
                Is.EqualTo(new[] { "CommandManager", "OnSave", "Text", "Tooltip" }));
            Assert.That(DirectParameters(typeof(UndoToolbarButton)),
                Is.EqualTo(new[] { "CommandManager", "Text", "Tooltip" }));
            Assert.That(DirectParameters(typeof(RedoToolbarButton)),
                Is.EqualTo(new[] { "CommandManager", "Text", "Tooltip" }));
        });
    }

    private static RenderFragment Buttons(CommandManager manager) => builder =>
    {
        builder.OpenComponent<SaveToolbarButton>(0);
        builder.AddAttribute(1, nameof(SaveToolbarButton.CommandManager), manager);
        builder.AddAttribute(2, nameof(SaveToolbarButton.Text), "Save");
        builder.AddAttribute(3, nameof(SaveToolbarButton.Tooltip), "Save document");
        builder.CloseComponent();

        builder.OpenComponent<ToolbarDivider>(5);
        builder.CloseComponent();

        builder.OpenComponent<UndoToolbarButton>(6);
        builder.AddAttribute(7, nameof(UndoToolbarButton.CommandManager), manager);
        builder.AddAttribute(8, nameof(UndoToolbarButton.Text), "Undo");
        builder.CloseComponent();

        builder.OpenComponent<RedoToolbarButton>(9);
        builder.AddAttribute(10, nameof(RedoToolbarButton.CommandManager), manager);
        builder.AddAttribute(11, nameof(RedoToolbarButton.Text), "Redo");
        builder.CloseComponent();
    };

    private static void AssertButtons(string markup, bool saveDisabled, bool undoDisabled, bool redoDisabled)
    {
        var buttons = Regex.Matches(markup, @"<button\b(?<attributes>[^>]*)>(?<body>.*?)</button>",
            RegexOptions.Singleline | RegexOptions.IgnoreCase)
            .Cast<Match>()
            .ToDictionary(
                match => Regex.Replace(match.Groups["body"].Value, "<[^>]+>", " ").Trim(),
                match => match.Groups["attributes"].Value,
                StringComparer.OrdinalIgnoreCase);

        Assert.Multiple(() =>
        {
            Assert.That(buttons.Any(pair => pair.Key.Contains("Save", StringComparison.OrdinalIgnoreCase) &&
                pair.Value.Contains("disabled", StringComparison.OrdinalIgnoreCase)), Is.EqualTo(saveDisabled), "Save disabled state");
            Assert.That(buttons.Any(pair => pair.Key.Contains("Undo", StringComparison.OrdinalIgnoreCase) &&
                pair.Value.Contains("disabled", StringComparison.OrdinalIgnoreCase)), Is.EqualTo(undoDisabled), "Undo disabled state");
            Assert.That(buttons.Any(pair => pair.Key.Contains("Redo", StringComparison.OrdinalIgnoreCase) &&
                pair.Value.Contains("disabled", StringComparison.OrdinalIgnoreCase)), Is.EqualTo(redoDisabled), "Redo disabled state");
        });
    }

    private static string[] DirectParameters(Type componentType) =>
        componentType.GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == componentType &&
                property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

    private static async Task<string> MarkupAsync(HtmlRenderer renderer, HtmlRootComponent root)
    {
        string markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(() => markup = root.ToHtmlString());
        return markup;
    }

    private static Task FlushAsync(HtmlRenderer renderer) =>
        renderer.Dispatcher.InvokeAsync(() => Task.CompletedTask);

    private sealed class ChangeValueCommand : ICommand
    {
        public void Do() { }
        public void Undo() { }
    }

    private sealed class ManagerSwitchState(CommandManager manager)
    {
        public CommandManager Manager { get; private set; } = manager;
        public event Action? Changed;

        public void SetManager(CommandManager manager)
        {
            if (ReferenceEquals(Manager, manager))
                return;

            Manager = manager;
            Changed?.Invoke();
        }
    }

    private sealed class ManagerSwitchHarness : ComponentBase, IDisposable
    {
        [Parameter, EditorRequired]
        public ManagerSwitchState State { get; set; } = default!;

        protected override void OnInitialized()
        {
            State.Changed += OnStateChanged;
        }

        private void OnStateChanged() => _ = InvokeAsync(StateHasChanged);

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<Toolbar>(0);
            builder.AddAttribute(1, nameof(Toolbar.AdditionalAttributes), new Dictionary<string, object>
            {
                ["aria-label"] = "Document actions"
            });
            builder.AddAttribute(2, nameof(Toolbar.ChildContent), (RenderFragment)(content =>
            {
                content.OpenComponent<SaveToolbarButton>(0);
                content.AddAttribute(1, nameof(SaveToolbarButton.CommandManager), State.Manager);
                content.AddAttribute(2, nameof(SaveToolbarButton.Text), "Save");
                content.CloseComponent();

                content.OpenComponent<ToolbarDivider>(3);
                content.CloseComponent();

                content.OpenComponent<UndoToolbarButton>(4);
                content.AddAttribute(5, nameof(UndoToolbarButton.CommandManager), State.Manager);
                content.AddAttribute(6, nameof(UndoToolbarButton.Text), "Undo");
                content.CloseComponent();

                content.OpenComponent<RedoToolbarButton>(7);
                content.AddAttribute(8, nameof(RedoToolbarButton.CommandManager), State.Manager);
                content.AddAttribute(9, nameof(RedoToolbarButton.Text), "Redo");
                content.CloseComponent();
            }));
            builder.CloseComponent();
        }

        public void Dispose()
        {
            State.Changed -= OnStateChanged;
        }
    }
    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            ValueTask.FromException<TValue>(new NotSupportedException("Static renderer tests do not invoke JavaScript."));

        public ValueTask<TValue> InvokeAsync<TValue>(
            string identifier,
            CancellationToken cancellationToken,
            object?[]? args) =>
            ValueTask.FromException<TValue>(new NotSupportedException("Static renderer tests do not invoke JavaScript."));
    }
}
