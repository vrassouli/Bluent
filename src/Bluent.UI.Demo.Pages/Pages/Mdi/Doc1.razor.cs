using Bluent.Core;
using Bluent.UI.Components.PropertyEditorComponent;
using Bluent.UI.Utilities.Abstractions;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Demo.Pages.Pages.Mdi;

public partial class Doc1 : IMdiDocument, IDisposable
{
    private bool _loaded;
    private CommandManager? _subscribedCommandManager;

    [Parameter] public string DocumentName { get; set; } = "Document 1";
    [Parameter] public int InitialCounter { get; set; }

    public string Title => _loaded ? DocumentName : "Waiting...";
    public IconDefinition Icon => FluentIcons.TreeDeciduous;
    public List<DocumentToolbarItem> Items { get; }
    public bool HasChanges => CommandManager.HasChanges;

    public int Counter { get; set; }

    [Parameter] public CommandManager CommandManager { get; set; } = default!;
    [Inject] private IMdiService MdiService { get; set; } = default!;

    public Doc1()
    {
        Items =
        [
            new DocumentToolbarCommand(FluentIcons.Save, OnSaveAsync)
            {
                Text = "Save",
                Tooltip = "Save the document",
                CanExecute = CanSave
            }
        ];
    }

    #region Toolbar Commands

    private Task OnSaveAsync()
    {
        CommandManager.SetSavePoint();
        return Task.CompletedTask;
    }

    private bool CanSave() => CommandManager.HasChanges;

    #endregion

    protected override async Task OnInitializedAsync()
    {
        Counter = InitialCounter;
        await LoadAsync();
        UpdateCommandManagerSubscription();
        await base.OnInitializedAsync();
    }

    protected override void OnParametersSet()
    {
        UpdateCommandManagerSubscription();
        base.OnParametersSet();
    }

    public void Dispose()
    {
        UnsubscribeCommandManager();
    }

    private void UpdateCommandManagerSubscription()
    {
        if (ReferenceEquals(CommandManager, _subscribedCommandManager))
            return;

        UnsubscribeCommandManager();
        _subscribedCommandManager = CommandManager;
        _subscribedCommandManager.CommandExecuted += OnCommandExecuted;
    }

    private void UnsubscribeCommandManager()
    {
        if (_subscribedCommandManager is null)
            return;

        _subscribedCommandManager.CommandExecuted -= OnCommandExecuted;
        _subscribedCommandManager = null;
    }

    private void OnCommandExecuted(object? sender, EventArgs e)
    {
        StateHasChanged();
    }

    protected override void OnAfterRender(bool firstRender)
    {
#if DEBUG
        Console.WriteLine($"OnAfterRender {(firstRender ? "(first render)" : "")} ({GetType().Name})");
#endif
        base.OnAfterRender(firstRender);
    }

    private async Task LoadAsync()
    {
        // Simulate remote document loading...
        await Task.Delay(1000);
        _loaded = true;
        MdiService.TabItemStateHasChanged();
    }

    private void OnIncrease()
    {
        CommandManager.Do(new SetPropertyCommand(this, Counter + 1, GetType().GetProperty(nameof(Counter))!));
    }

    public void OnActivated()
    {
#if DEBUG
        Console.WriteLine($"OnActivated: Doc1");
#endif   
    }

    public void OnDeactivated()
    {
#if DEBUG
        Console.WriteLine($"OnDeactivated: Doc1");
#endif  
    }
}