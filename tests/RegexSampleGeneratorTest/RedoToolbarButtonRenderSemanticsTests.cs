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

public sealed class RedoToolbarButtonRenderSemanticsTests
{
    [Test]
    public async Task RedoEnabledStateTracksUndoRedoNewCommandsAndReset()
    {
        var manager = new CommandManager();
        await using var harness = await RenderAsync<Toolbar>(ToolbarParameters(manager));

        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.True, "An empty redo stack must be disabled.");

        manager.Do(new NoOpCommand());
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.True, "Do leaves no redo command.");

        manager.Undo();
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.False, "Undo creates a redo command.");

        manager.Do(new NoOpCommand());
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.True, "A new command clears the redo stack.");

        manager.Undo();
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.False);

        manager.Redo();
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.True, "Redo consumes the pending redo command.");

        manager.Undo();
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.False);

        manager.Reset();
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.True,
            "Reset publishes SavePointChanged and must immediately disable Redo.");
    }

    [Test]
    public async Task NullManagerRendersNativeDisabledButton()
    {
        await using var harness = await RenderAsync<Toolbar>(ToolbarParameters(null, text: null));

        var markup = await MarkupAsync(harness);
        Assert.That(IsDisabled(markup), Is.True);
        Assert.That(markup, Does.Contain("aria-label=\"Redo last edit\""));
    }

    [Test]
    public async Task TooltipSuppliesIconOnlyAccessibleNameAndTextTakesPrecedence()
    {
        var manager = new CommandManager();
        manager.Do(new NoOpCommand());
        manager.Undo();

        await using (var iconOnly = await RenderAsync<Toolbar>(ToolbarParameters(
                         manager, text: null, tooltip: "Redo last edit")))
        {
            var markup = await MarkupAsync(iconOnly);
            Assert.That(markup, Does.Contain("aria-label=\"Redo last edit\""));
        }

        await using (var visibleText = await RenderAsync<Toolbar>(ToolbarParameters(
                         manager, text: "Redo", tooltip: "Tooltip must not replace visible text")))
        {
            var markup = await MarkupAsync(visibleText);
            Assert.That(markup, Does.Contain("Redo"));
            Assert.That(markup, Does.Not.Contain("aria-label=\"Tooltip must not replace visible text\""));
        }
    }

    [Test]
    public async Task ReplacingManagerFollowsTheNewInstanceAndIgnoresOldEvents()
    {
        var firstManager = new CommandManager();
        firstManager.Do(new NoOpCommand());
        firstManager.Undo();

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

        firstManager.Redo();
        firstManager.Undo();
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.True);

        secondManager.Do(new NoOpCommand());
        secondManager.Undo();
        await FlushAsync(harness);
        Assert.That(IsDisabled(await MarkupAsync(harness)), Is.False);
    }

    [Test]
    public void PublicParameterContractRemainsUnchangedAndEditorRequired()
    {
        var parameters = typeof(RedoToolbarButton)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(RedoToolbarButton) &&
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

    private static ParameterView ToolbarParameters(
        CommandManager? manager,
        string? text = "Redo",
        string? tooltip = "Redo last edit") =>
        ParameterView.FromDictionary(new Dictionary<string, object?>
        {
            [nameof(Toolbar.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "Document history"
            },
            [nameof(Toolbar.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<RedoToolbarButton>(0);
                builder.AddAttribute(1, nameof(RedoToolbarButton.CommandManager), manager);
                builder.AddAttribute(2, nameof(RedoToolbarButton.Text), text);
                builder.AddAttribute(3, nameof(RedoToolbarButton.Tooltip), tooltip);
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
                content.OpenComponent<RedoToolbarButton>(0);
                content.AddAttribute(1, nameof(RedoToolbarButton.CommandManager), State.Manager);
                content.AddAttribute(2, nameof(RedoToolbarButton.Text), "Redo");
                content.AddAttribute(3, nameof(RedoToolbarButton.Tooltip), "Redo last edit");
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
