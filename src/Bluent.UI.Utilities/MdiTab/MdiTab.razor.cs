using Bluent.Core;
using Bluent.UI.Components;
using Bluent.UI.Utilities.Abstractions;
using Bluent.UI.Components.OverflowComponent;
using Bluent.UI.Utilities.Resources;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.Localization;

namespace Bluent.UI.Utilities;

public partial class MdiTab : IDisposable
{
    private CommandManager? _commandManager;
    private CommandManager? _subscribedCommandManager;
    private object? _instance;
    private bool _disposed;

    [Parameter, EditorRequired] public Type ComponentType { get; set; }
    [Parameter, EditorRequired] public string TabId { get; set; }
    [Parameter, EditorRequired] public Dictionary<string, object?>? Parameters { get; set; }
    [Parameter, EditorRequired] public CommandManager? CommandManager { get; set; }
    [Parameter] public string? Class { get; set; }
    [CascadingParameter] public MdiTabList Parent { get; set; } = default!;
    [CascadingParameter] public Popover? Popover { get; set; }
    [CascadingParameter] private OverflowRenderContext? OverflowContext { get; set; }

    [Inject] private IMdiService MdiService { get; set; } = default!;
    [Inject] private IStringLocalizer<MdiTabResources> Localizer { get; set; } = default!;

    internal IMdiDocument? CapturedDocument => _instance as IMdiDocument;
    internal object OverflowIdentity => new MdiTabIdentity(TabId);
    private bool IsOverflowMenuRender => OverflowContext?.RenderOverflowMenuItem == true;
    public IMdiDocument? Document => CapturedDocument ?? Parent?.GetDocument(TabId);

    private string Title
    {
        get
        {
            var title = Document?.Title ?? Localizer["OpeningDocument"].Value;
            var commandManager = GetCommandManager();

            if (Document?.HasChanges ?? commandManager.HasChanges)
                title += "*";

            return title;
        }
    }

    private string CloseTabAccessibleName => Localizer["CloseTab", Title].Value;
    private IconDefinition? Icon => Document?.Icon;
    private Task OnTabClick() => Parent?.SelectTabAsync(TabId) ?? Task.CompletedTask;

    protected override void OnInitialized()
    {
        if (!IsOverflowMenuRender)
        {
            if (Popover is null)
                Parent?.Add(this);

            UpdateCommandManagerSubscription();
        }
        base.OnInitialized();
    }

    protected override void OnParametersSet()
    {
        if (!IsOverflowMenuRender)
            UpdateCommandManagerSubscription();

        base.OnParametersSet();
    }

    public void Dispose()
    {
        if (_disposed)
            return;

        _disposed = true;
        Parent?.Remove(this);
        UnsubscribeCommandManager();
    }

    private async Task CloseTab()
    {
        if (Parent is not null)
            await Parent.CloseTab(this);
        else
            MdiService.CloseDocument(TabId);
    }

    private IDictionary<string, object?> GetParameters()
    {
        var parameters = Parameters is null
            ? new Dictionary<string, object?>()
            : new Dictionary<string, object?>(Parameters);

        parameters[nameof(CommandManager)] = GetCommandManager();
        return parameters;
    }

    private CommandManager GetCommandManager()
    {
        if (CommandManager is not null)
            return CommandManager;

        if (Parameters is not null &&
            Parameters.TryGetValue(nameof(CommandManager), out var commandManagerValue) &&
            commandManagerValue is CommandManager commandManager)
        {
            return commandManager;
        }

        return _commandManager ??= new CommandManager();
    }

    private void UpdateCommandManagerSubscription()
    {
        var commandManager = GetCommandManager();
        if (ReferenceEquals(commandManager, _subscribedCommandManager))
            return;

        UnsubscribeCommandManager();
        _subscribedCommandManager = commandManager;
        _subscribedCommandManager.CommandExecuted += OnCommandExecuted;
        _subscribedCommandManager.SavePointChanged += OnSavePointChanged;
    }

    private void UnsubscribeCommandManager()
    {
        if (_subscribedCommandManager is null)
            return;

        _subscribedCommandManager.CommandExecuted -= OnCommandExecuted;
        _subscribedCommandManager.SavePointChanged -= OnSavePointChanged;
        _subscribedCommandManager = null;
    }

    private void OnCommandExecuted(object? sender, EventArgs e) => RefreshFromEvent();
    private void OnSavePointChanged(object? sender, EventArgs e) => RefreshFromEvent();

    private void RefreshFromEvent()
    {
        if (_disposed)
            return;

        _ = InvokeAsync(() =>
        {
            if (!_disposed)
                StateHasChanged();
        });
    }

    private void OnComponentCaptured(object componentInstance)
    {
        _instance = componentInstance;
        Parent?.OnDocumentRendered(this);
        RefreshFromEvent();
    }
}
