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

public sealed class UndoToolbarButtonRenderSemanticsTests
{
    [Test]
    public async Task UndoEnabledStateTracksCommandsSavePointsAndReset()
    {
        var manager = new CommandManager();
        await using var harness = await RenderAsync<Toolbar>(ToolbarParameters(manager));

        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.True,
            "An empty command history must disable Undo.");

        manager.Do(new NoOpCommand());
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.False,
            "A completed command enables Undo.");

        manager.SetSavePoint();
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.False,
            "Setting a save point does not remove the command from history.");

        manager.Do(new NoOpCommand());
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.False);

        manager.Undo();
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.False,
            "Undo remains available while an earlier completed command remains.");

        manager.Undo();
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.True,
            "Undo consumes the last completed command.");

        manager.Do(new NoOpCommand());
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.False);

        manager.Reset();
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.True,
            "Reset publishes SavePointChanged and must immediately disable Undo.");
    }

    [Test]
    public async Task NullManagerRendersNativeDisabledButton()
    {
        await using var harness = await RenderAsync<Toolbar>(ToolbarParameters(null, text: null));

        var markup = await MarkupAsync(harness);
        Assert.That(IsDisabled(markup), Is.True);
        Assert.That(markup, Does.Contain("aria-label=\"Undo last edit\""));
    }

    [Test]
    public async Task TooltipSuppliesIconOnlyAccessibleNameAndTextTakesPrecedence()
    {
        var manager = new CommandManager();
        manager.Do(new NoOpCommand());

        await using (var iconOnly = await RenderAsync<Toolbar>(
                         ToolbarParameters(manager, text: null, tooltip: "Undo last edit")))
        {
            var markup = await MarkupAsync(iconOnly);
            Assert.That(IsDisabled(markup), Is.False);
            Assert.That(markup, Does.Contain("aria-label=\"Undo last edit\""));
        }

        await using (var visibleText = await RenderAsync<Toolbar>(
                         ToolbarParameters(manager, text: "Undo", tooltip: "Tooltip must not replace visible text")))
        {
            var markup = await MarkupAsync(visibleText);
            Assert.That(markup, Does.Contain("Undo"));
            Assert.That(markup, Does.Not.Contain(
                "aria-label=\"Tooltip must not replace visible text\""));
        }
    }

    [Test]
    public async Task ReplacingManagerFollowsNewInstanceAndIgnoresOldEvents()
    {
        var firstManager = new CommandManager();
        firstManager.Do(new NoOpCommand());

        var secondManager = new CommandManager();
        var state = new ManagerSwitchState(firstManager);
        await using var harness = await RenderAsync<ManagerSwitchHarness>(
            ParameterView.FromDictionary(new Dictionary<string, object?>
            {
                [nameof(ManagerSwitchHarness.State)] = state
            }));

        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.False);

        await harness.Renderer.Dispatcher.InvokeAsync(() => state.SetManager(secondManager));
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.True);

        firstManager.Undo();
        firstManager.Redo();
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.True,
            "Events from the replaced manager must not update the active button.");

        secondManager.Do(new NoOpCommand());
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.False);
    }

    [Test]
    public async Task DisposeDetachesCommandManagerSubscriptions()
    {
        var manager = new CommandManager();
        manager.Do(new NoOpCommand());

        var harness = await RenderAsync<Toolbar>(ToolbarParameters(manager));
        Assert.That(ReadEvent(manager, "CommandExecuted"), Is.Not.Null);
        Assert.That(ReadEvent(manager, "SavePointChanged"), Is.Not.Null);

        await harness.DisposeAsync();

        Assert.Multiple(() =>
        {
            Assert.That(ReadEvent(manager, "CommandExecuted"), Is.Null);
            Assert.That(ReadEvent(manager, "SavePointChanged"), Is.Null);
        });
    }

    [Test]
    public void PublicParameterContractRemainsUnchangedAndEditorRequired()
    {
        var parameters = typeof(UndoToolbarButton)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(UndoToolbarButton) &&
                property.GetCustomAttribute<ParameterAttribute>() is not null)
            .OrderBy(property => property.Name, StringComparer.Ordinal)
            .ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(parameters.Select(property => property.Name),
                Is.EqualTo(new[] { "CommandManager", "Text", "Tooltip" }));
            Assert.That(parameters.Single(property => property.Name == "CommandManager")
                .GetCustomAttribute<EditorRequiredAttribute>(), Is.Not.Null);
            Assert.That(parameters.Single(property => property.Name == "CommandManager").PropertyType,
                Is.EqualTo(typeof(CommandManager)));
            Assert.That(parameters.Single(property => property.Name == "Text").PropertyType,
                Is.EqualTo(typeof(string)));
            Assert.That(parameters.Single(property => property.Name == "Tooltip").PropertyType,
                Is.EqualTo(typeof(string)));
        });
    }

    private static Delegate? ReadEvent(CommandManager manager, string name) =>
        typeof(CommandManager).GetField(name, BindingFlags.Instance | BindingFlags.NonPublic)
            ?.GetValue(manager) as Delegate;

    private static ParameterView ToolbarParameters(
        CommandManager? manager,
        string? text = "Undo",
        string? tooltip = "Undo last edit") =>
        ParameterView.FromDictionary(new Dictionary<string, object?>
        {
            [nameof(Toolbar.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "Document history"
            },
            [nameof(Toolbar.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<UndoToolbarButton>(0);
                builder.AddAttribute(1, nameof(UndoToolbarButton.CommandManager), manager);
                builder.AddAttribute(2, nameof(UndoToolbarButton.Text), text);
                builder.AddAttribute(3, nameof(UndoToolbarButton.Tooltip), tooltip);
                builder.CloseComponent();
            })
        });

    private static async Task<RenderHarness> RenderAsync<TComponent>(ParameterView parameters)
        where TComponent : IComponent
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();

        var provider = services.BuildServiceProvider();
        var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        HtmlRootComponent root = default;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            root = await renderer.RenderComponentAsync<TComponent>(parameters);
            await root.QuiescenceTask;
        });

        return new RenderHarness(provider, renderer, root);
    }

    private static async Task<string> MarkupAsync(RenderHarness harness)
    {
        string markup = string.Empty;
        await harness.Renderer.Dispatcher.InvokeAsync(() => markup = harness.Root.ToHtmlString());
        return markup;
    }

    private static bool IsDisabled(string markup)
    {
        var button = Regex.Match(markup, @"<button\b(?<attributes>[^>]*)>", RegexOptions.IgnoreCase);
        Assert.That(button.Success, Is.True, "The component should render a native button.");
        return Regex.IsMatch(button.Groups["attributes"].Value, @"(?:^|\s)disabled(?:\s|=|$)",
            RegexOptions.IgnoreCase);
    }

    private static async Task FlushAsync(RenderHarness harness)
    {
        await Task.Delay(10);
        await harness.Renderer.Dispatcher.InvokeAsync(() => Task.CompletedTask);
    }

    private sealed class RenderHarness(
        ServiceProvider provider,
        HtmlRenderer renderer,
        HtmlRootComponent root) : IAsyncDisposable
    {
        public HtmlRenderer Renderer { get; } = renderer;
        public HtmlRootComponent Root { get; } = root;

        public async ValueTask DisposeAsync()
        {
            await Renderer.DisposeAsync();
            await provider.DisposeAsync();
        }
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

        protected override void OnInitialized() => State.Changed += OnStateChanged;

        private void OnStateChanged() => _ = InvokeAsync(StateHasChanged);

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<Toolbar>(0);
            builder.AddAttribute(1, nameof(Toolbar.AdditionalAttributes),
                new Dictionary<string, object> { ["aria-label"] = "Document history" });
            builder.AddAttribute(2, nameof(Toolbar.ChildContent), (RenderFragment)(content =>
            {
                content.OpenComponent<UndoToolbarButton>(0);
                content.AddAttribute(1, nameof(UndoToolbarButton.CommandManager), State.Manager);
                content.AddAttribute(2, nameof(UndoToolbarButton.Text), "Undo");
                content.AddAttribute(3, nameof(UndoToolbarButton.Tooltip), "Undo last edit");
                content.CloseComponent();
            }));
            builder.CloseComponent();
        }

        public void Dispose() => State.Changed -= OnStateChanged;
    }

    private sealed class NoOpCommand : ICommand
    {
        public void Do() { }
        public void Undo() { }
    }

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            ValueTask.FromException<TValue>(
                new NotSupportedException("Static renderer tests do not invoke JavaScript."));

        public ValueTask<TValue> InvokeAsync<TValue>(
            string identifier,
            CancellationToken cancellationToken,
            object?[]? args) =>
            ValueTask.FromException<TValue>(
                new NotSupportedException("Static renderer tests do not invoke JavaScript."));
    }
}
