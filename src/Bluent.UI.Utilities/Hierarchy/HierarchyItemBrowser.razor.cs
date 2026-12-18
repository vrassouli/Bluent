using Bluent.UI.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;

namespace Bluent.UI.Utilities;

public partial class HierarchyItemBrowser
{
    private List<HierarchyItem>? _items;
    private HierarchyItemSelection? _selectionResult;
    private string? _selectedPath;
    private readonly Stack<string?> _backStack = new();
    private readonly Stack<string?> _forwardStack = new();
    private HierarchyRootItem? _newItem;
    private HierarchyItem? _renameItem;
    private int _selectedSegmentIndex;
    private HierarchyTreeBrowser? _tree;

    [Parameter] public string EmptyMessage { get; set; } = "Nothing to display.";
    [Parameter] public string LabelTitle { get; set; } = "Item:";
    [Parameter] public string SelectButtonTitle { get; set; } = "Select";
    [Parameter] public string CancelButtonTitle { get; set; } = "Cancel";
    [Parameter] public string CreateButtonTitle { get; set; } = "New";
    [Parameter] public string RootTitle { get; set; } = "Root";
    [Parameter] public string BackButtonTitle { get; set; } = "Back";
    [Parameter] public string ForwardButtonTitle { get; set; } = "Forward";
    [Parameter] public string UpButtonTitle { get; set; } = "Up";
    [Parameter] public string RenameButtonTitle { get; set; } = "Rename";
    [Parameter] public string DeleteButtonTitle { get; set; } = "Delete";
    [Parameter] public string NavigationTreeTitle { get; set; } = "Locations";
    [Parameter] public string PathNavigationTitle { get; set; } = "Path";
    [Parameter] public string ItemsListTitle { get; set; } = "Items";
    [Parameter] public string NewItemNameLabel { get; set; } = "New item name";
    [Parameter] public string RenameItemNameLabel { get; set; } = "Rename item";
    [Parameter] public IconDefinition RootItemIcon { get; set; } = FluentIcons.Folder;
    [Parameter] public IconDefinition RootItemExpandedIcon { get; set; } = FluentIcons.FolderOpen;
    [Parameter] public IconDefinition ItemIcon { get; set; } = FluentIcons.Document;
    [Parameter] public bool HideCancel { get; set; }
    [Parameter] public bool MustExist { get; set; }
    [Parameter] public string? DefaultFileName { get; set; }

    [Parameter] public EventCallback<HierarchyItemSelection> OnSelect { get; set; }
    [Parameter] public EventCallback OnCancel { get; set; }
    [Parameter] public EventCallback<HierarchyPathSelection> OnCreateRootItem { get; set; }
    [Parameter] public EventCallback<(HierarchyPathSelection item, string name)> OnRenameItem { get; set; }
    [Parameter] public EventCallback<HierarchyPathSelection> OnDeleteItem { get; set; }

    [Parameter, EditorRequired]
    public ReadHierarchyItemsDelegate GetHierarchyItems { get; set; }
        = _ => new ValueTask<List<HierarchyItem>>(new List<HierarchyItem>());

    [CascadingParameter] public Dialog? Dialog { get; set; }

    private string? SelectedItemName => _selectionResult?.Name;

    private bool CanSelect
    {
        get
        {
            if (_selectionResult is null || _items is null)
                return false;

            var fileName = _selectionResult.Name;
            var exists = _items.Any(item => string.Equals(
                item.Name,
                fileName,
                StringComparison.OrdinalIgnoreCase));

            return MustExist ? exists : !exists;
        }
    }

    private bool CanGoBack => _backStack.Count > 0;
    private bool CanGoForward => _forwardStack.Count > 0;
    private bool CanGoUp => PathSegments.Count > 1;

    private IList<string> PathSegments
    {
        get
        {
            if (string.IsNullOrEmpty(_selectedPath))
                return [RootTitle];

            var segments = _selectedPath.Split(
                new[] { '/', '\\' },
                StringSplitOptions.RemoveEmptyEntries);

            return [RootTitle, .. segments];
        }
    }

    private IEnumerable<HierarchyItem>? FilteredItems => _items?
        .OrderBy(item => item is not HierarchyRootItem)
        .ThenBy(item => item.Name, StringComparer.OrdinalIgnoreCase);

    protected override async Task OnInitializedAsync()
    {
        if (!string.IsNullOrEmpty(DefaultFileName))
            _selectionResult = new HierarchyItemSelection(null, DefaultFileName);

        await LoadPathAsync(null);
        await base.OnInitializedAsync();
    }

    public override IEnumerable<string> GetClasses()
    {
        foreach (var componentClass in base.GetClasses())
            yield return componentClass;

        yield return "d-flex flex-column gap-3";
    }

    /// <summary>
    /// Reloads the current path and the embedded location tree. Safe to await from
    /// application code that is not already running on the Blazor renderer dispatcher.
    /// </summary>
    public Task RefreshAsync() => InvokeAsync(async () =>
    {
        await RefreshCoreAsync();
        StateHasChanged();
    });

    private async Task RefreshCoreAsync()
    {
        _items = await GetHierarchyItems.Invoke(_selectedPath);

        if (_tree is not null)
            await _tree.RefreshAsync();
    }

    private async Task OpenPathAsync(HierarchyPathSelection selectedPath)
    {
        await ChoosePathAsync(selectedPath.Path);
    }

    private async Task LoadPathAsync(string? path)
    {
        _selectedPath = NormalizePath(path);
        _selectedSegmentIndex = Math.Max(0, PathSegments.Count - 1);
        await RefreshCoreAsync();
    }

    private static string? NormalizePath(string? path)
    {
        if (string.IsNullOrWhiteSpace(path))
            return null;

        var segments = path.Split(
            new[] { '/', '\\' },
            StringSplitOptions.RemoveEmptyEntries);

        return segments.Length == 0 ? null : string.Join('/', segments);
    }

    private static string CombinePath(string? parentPath, string name) =>
        string.IsNullOrEmpty(parentPath)
            ? name
            : $"{parentPath.TrimEnd('/', '\\')}/{name}";

    private IconDefinition GetIcon(HierarchyItem item) =>
        item is HierarchyRootItem ? RootItemIcon : ItemIcon;

    private async Task OnGoBack()
    {
        if (!_backStack.TryPop(out var previousPath))
            return;

        _forwardStack.Push(_selectedPath);
        await LoadPathAsync(previousPath);
    }

    private async Task OnGoForward()
    {
        if (!_forwardStack.TryPop(out var nextPath))
            return;

        _backStack.Push(_selectedPath);
        await LoadPathAsync(nextPath);
    }

    private Task OnGoUp() => GoToUpperSegment(PathSegments.Count - 2);

    private void OnItemNameChanged(string? name)
    {
        if (name is null)
        {
            _selectionResult = null;
            return;
        }

        if (!string.Equals(name, _selectionResult?.Name, StringComparison.Ordinal))
            _selectionResult = new HierarchyItemSelection(_selectedPath, name);
    }

    private async Task HandleCancelClick()
    {
        if (OnCancel.HasDelegate)
            await OnCancel.InvokeAsync();
        else
            Dialog?.Close();
    }

    private Task HandleSelectClick() => SelectItem();

    private async Task SelectItem()
    {
        if (_selectionResult is null)
            return;

        _selectionResult = new HierarchyItemSelection(_selectedPath, _selectionResult.Name);
        if (OnSelect.HasDelegate)
            await OnSelect.InvokeAsync(_selectionResult);
        else
            Dialog?.Close(_selectionResult);
    }

    private bool IsSelected(HierarchyItem item) =>
        item is not HierarchyRootItem &&
        string.Equals(item.Name, _selectionResult?.Name, StringComparison.OrdinalIgnoreCase);

    private void ItemSelectionChanged(HierarchyItem item, bool selected)
    {
        if (item is not HierarchyRootItem && selected)
            ChooseItem(item);
        else
            _selectionResult = null;
    }

    private void ChooseItem(HierarchyItem item)
    {
        _selectionResult = new HierarchyItemSelection(_selectedPath, item.Name);
    }

    private async Task ChoosePathAsync(string? path)
    {
        var normalizedPath = NormalizePath(path);
        if (string.Equals(normalizedPath, _selectedPath, StringComparison.Ordinal))
            return;

        _backStack.Push(_selectedPath);
        _forwardStack.Clear();
        await LoadPathAsync(normalizedPath);
    }

    private Task HandleItemClick(HierarchyItem item, MouseEventArgs args)
    {
        if (item is HierarchyRootItem && args.Detail == 0)
            return ChoosePathAsync(CombinePath(_selectedPath, item.Name));

        return args.Detail >= 2
            ? HandleItemDoubleClick(item)
            : Task.CompletedTask;
    }
    private async Task HandleItemDoubleClick(HierarchyItem item)
    {
        if (_newItem == item || _renameItem == item)
            return;

        if (item is HierarchyRootItem)
        {
            await ChoosePathAsync(CombinePath(_selectedPath, item.Name));
            return;
        }

        ChooseItem(item);
        await SelectItem();
    }

    private void CreateNewRootItem()
    {
        if (_items is not null && OnCreateRootItem.HasDelegate)
        {
            var newRoot = new HierarchyRootItem("New Item");
            _items.Add(newRoot);
            _newItem = newRoot;
        }
    }

    private async Task OnNewItemRenamed(string? name)
    {
        if (_newItem is null || string.IsNullOrWhiteSpace(name) || !OnCreateRootItem.HasDelegate)
            return;

        _newItem.Name = name;
        var path = CombinePath(_selectedPath, name);
        await OnCreateRootItem.InvokeAsync(new HierarchyPathSelection(path));
        _newItem = null;
        await RefreshAsync();
    }

    private void Rename(HierarchyItem item) => _renameItem = item;

    private async Task Delete(HierarchyItem item)
    {
        if (!OnDeleteItem.HasDelegate)
            return;

        await OnDeleteItem.InvokeAsync(GetItemPathSelection(item));
        await RefreshAsync();
    }

    private async Task OnItemRenamed(string? name)
    {
        if (_renameItem is null || string.IsNullOrWhiteSpace(name) || !OnRenameItem.HasDelegate)
            return;

        await OnRenameItem.InvokeAsync((GetItemPathSelection(_renameItem), name));
        _renameItem = null;
        await RefreshAsync();
    }

    private HierarchyPathSelection GetItemPathSelection(HierarchyItem item) =>
        item is HierarchyRootItem
            ? new HierarchyPathSelection(CombinePath(_selectedPath, item.Name))
            : new HierarchyItemSelection(_selectedPath, item.Name);

    private Task SelectedSegmentChanged(int index) => GoToUpperSegment(index);

    private Task GoToUpperSegment(int index)
    {
        var segments = PathSegments;
        if (index <= 0)
            return ChoosePathAsync(null);

        if (index >= segments.Count)
            return Task.CompletedTask;

        var path = string.Join('/', segments.Skip(1).Take(index));
        return ChoosePathAsync(path);
    }
}
