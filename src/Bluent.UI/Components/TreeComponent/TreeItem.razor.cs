using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;

namespace Bluent.UI.Components;

public partial class TreeItem
{
    private readonly List<TreeItem> _items = new();

    private bool _dragOver;
    private bool _dragOverAfter;
    private bool _expandedState;
    private bool _lastExpandedParameter;
    private bool _hasExpandedParameter;
    private bool? _checkedState;
    private bool? _lastCheckedParameter;
    private bool _hasCheckedParameter;
    private bool _dndStarted;
    private bool _disposed;
    private ElementReference _elementReference;
    private Tree? _registeredTree;
    private TreeItem? _registeredParentItem;
    private DndContext? _registeredDndContext;

    [Parameter] public string Title { get; set; } = default!;
    [Parameter] public IconDefinition? Icon { get; set; }
    [Parameter] public IconDefinition? ExpandedIcon { get; set; }
    [Parameter] public bool Expanded { get; set; }
    [Parameter] public bool DisableCheckBox { get; set; }
    [Parameter] public EventCallback<bool> ExpandedChanged { get; set; } = default!;
    [Parameter] public bool? IsChecked { get; set; } = false;
    [Parameter] public EventCallback<bool?> IsCheckedChanged { get; set; } = default!;
    [Parameter] public EventCallback OnClick { get; set; } = default!;
    [Parameter] public object? Data { get; set; }
    [Parameter] public string? Href { get; set; }
    [Parameter] public string? Target { get; set; }
    [Parameter] public Func<object> DragData { get; set; }
    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public RenderFragment? ItemTemplate { get; set; }
    [Parameter] public bool Expandable { get; set; }
    [CascadingParameter] public Tree Tree { get; set; } = default!;
    [CascadingParameter] public DndContext? DndContext { get; set; }
    [CascadingParameter] public TreeItem? ParentItem { get; set; }

    public IReadOnlyList<TreeItem> Items => _items;
    internal bool HasSubItems => _items.Count > 0 || Expandable;
    internal bool IsExpanded => _expandedState;
    internal bool IsDisposed => _disposed;
    internal ElementReference ElementReference => _elementReference;
    private bool IsDragging => Equals(DndContext?.Data, DragData.Invoke());
    private bool DraggedOver => _dragOver;
    private bool IsDraggable =>
        (Tree.Draggable && Tree.CanDrag(DragData.Invoke())) ||
        (Tree.Orderable && Tree.CanReorder(DragData.Invoke()));

    private bool CanDrop
    {
        get
        {
            var sourceData = DndContext?.Data;
            if (sourceData is null || Equals(sourceData, DragData.Invoke()))
                return false;

            var sourceItem = Tree.FindItemByDragData(sourceData);
            // A node cannot be dropped onto itself or into its own descendants.
            if (sourceItem is not null &&
                (ReferenceEquals(sourceItem, this) || sourceItem.Contains(this)))
                return false;

            if (!Tree.CanDrag(sourceData))
                return false;

            return Tree.CanDrop is null || Tree.CanDrop(sourceData, DragData.Invoke());
        }
    }

    private bool IsSibling =>
        Tree.GetSiblingItems(this).Any(item => Equals(item.DragData.Invoke(), DndContext?.Data));

    public TreeItem()
    {
        DragData = () => Data ?? this;
    }

    internal bool Contains(TreeItem subItem)
    {
        if (_items.Contains(subItem))
            return true;

        return _items.Any(item => item.Contains(subItem));
    }

    protected override async Task OnParametersSetAsync()
    {
        if (!_hasExpandedParameter || Expanded != _lastExpandedParameter)
            _expandedState = Expanded;
        _lastExpandedParameter = Expanded;
        _hasExpandedParameter = true;

        if (!_hasCheckedParameter || IsChecked != _lastCheckedParameter)
            _checkedState = IsChecked;
        _lastCheckedParameter = IsChecked;
        _hasCheckedParameter = true;

        await base.OnParametersSetAsync();
        UpdateRegistrations();
    }

    private void UpdateRegistrations()
    {
        if (!ReferenceEquals(_registeredTree, Tree) ||
            !ReferenceEquals(_registeredParentItem, ParentItem))
        {
            if (_registeredParentItem is not null)
                _registeredParentItem.Remove(this);
            else
                _registeredTree?.Remove(this);

            _registeredTree = Tree;
            _registeredParentItem = ParentItem;

            if (_registeredParentItem is not null)
                _registeredParentItem.Add(this);
            else
                _registeredTree?.Add(this);
        }

        if (!ReferenceEquals(_registeredDndContext, DndContext))
        {
            if (_registeredDndContext is not null)
            {
                _registeredDndContext.Started -= OnDndStarted;
                _registeredDndContext.Ended -= OnDndEnded;
            }

            _registeredDndContext = DndContext;
            if (_registeredDndContext is not null)
            {
                _registeredDndContext.Started += OnDndStarted;
                _registeredDndContext.Ended += OnDndEnded;
            }
        }
    }

    public override ValueTask DisposeAsync()
    {
        if (_disposed)
            return base.DisposeAsync();

        _disposed = true;

        if (_registeredParentItem is not null)
            _registeredParentItem.Remove(this);
        else
            _registeredTree?.Remove(this);

        if (_registeredDndContext is not null)
        {
            _registeredDndContext.Started -= OnDndStarted;
            _registeredDndContext.Ended -= OnDndEnded;
        }

        return base.DisposeAsync();
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "item";
        if (IsExpanded)
            yield return "expanded";
    }

    internal void Add(TreeItem item)
    {
        if (_items.Contains(item))
            return;

        _items.Add(item);
        Tree?.NotifyTreeStructureChanged();
    }

    internal void Remove(TreeItem item)
    {
        if (!_items.Remove(item))
            return;

        if (!_disposed)
            Tree?.OnItemRemoved(this, item);
    }

    private void HandleFocus() => Tree.SetActiveItem(this);

    internal async Task FocusAsync() => await _elementReference.FocusAsync(preventScroll: true);

    private string? GetAriaExpanded() => HasSubItems ? IsExpanded.ToString().ToLowerInvariant() : null;

    private IEnumerable<KeyValuePair<string, object>> GetItemAttributes() =>
        AdditionalAttributes?.Where(attribute => !IsTreeOwnedAttribute(attribute.Key))
        ?? Enumerable.Empty<KeyValuePair<string, object>>();

    private static bool IsTreeOwnedAttribute(string name) =>
        name.Equals("id", StringComparison.OrdinalIgnoreCase) ||
        name.Equals("class", StringComparison.OrdinalIgnoreCase) ||
        name.Equals("style", StringComparison.OrdinalIgnoreCase) ||
        name.Equals("role", StringComparison.OrdinalIgnoreCase) ||
        name.Equals("tabindex", StringComparison.OrdinalIgnoreCase) ||
        name.Equals("aria-expanded", StringComparison.OrdinalIgnoreCase) ||
        name.Equals("aria-level", StringComparison.OrdinalIgnoreCase) ||
        name.Equals("aria-posinset", StringComparison.OrdinalIgnoreCase) ||
        name.Equals("aria-setsize", StringComparison.OrdinalIgnoreCase) ||
        name.Equals("aria-checked", StringComparison.OrdinalIgnoreCase);

    private void OnDragStarted() => DndContext?.SetData(DragData.Invoke());

    private void OnDragEnded() => DndContext?.Clear();

    private async Task OnDropAsync()
    {
        if (!CanDrop || DndContext is null)
            return;

        DndContext.SeDropTarget(DragData.Invoke());
        await Tree.OnItemDroppedAsync();
        _dragOver = false;
    }

    private void OnDragEnter() => _dragOver = CanDrop;
    private void OnDragLeave() => _dragOver = false;
    private void OnDragEnterAfter() => _dragOverAfter = IsSibling && !IsDragging;
    private void OnDragLeaveAfter() => _dragOverAfter = false;

    private async Task OnDropAfterAsync()
    {
        if (!Tree.Orderable || !IsSibling || DndContext?.Data is null ||
            Equals(DndContext.Data, DragData.Invoke()))
            return;

        var sourceData = DndContext.Data;
        if (!Tree.CanReorder(sourceData) || !Tree.CanReorder(DragData.Invoke()))
            return;

        DndContext.SeDropTarget(DragData.Invoke());
        await Tree.OnInsertAfterAsync();
        _dragOver = false;
        _dragOverAfter = false;
    }

    private void OnDndStarted(object? sender, EventArgs e)
    {
        if (_disposed)
            return;

        _dndStarted = true;
        _ = InvokeAsync(StateHasChanged);
    }

    private void OnDndEnded(object? sender, EventArgs e)
    {
        if (_disposed)
            return;

        _dndStarted = false;
        _ = InvokeAsync(StateHasChanged);
    }

    private string GetLayoutClasses()
    {
        var classes = new List<string>();
        if (DraggedOver)
            classes.Add("drop-target");
        if (IsDragging)
            classes.Add("dragging");
        return string.Join(' ', classes);
    }

    private async Task ItemClickHandler()
    {
        Tree.SetActiveItem(this);

        if (Tree.ToggleSubItemsOnClick)
            await ExpanderClickHandler();

        if (Tree.ToggleCheckStateOnClick && Tree.CheckboxMode != TreeCheckboxMode.None)
            await CheckboxCheckedHandler(GetCheckState() != true);

        await Tree.OnItemClickAsync(this);
    }

    private Task ExpanderClickHandler() => SetExpandedAsync(!IsExpanded);

    internal async Task SetExpandedAsync(bool expanded)
    {
        if (!HasSubItems || IsExpanded == expanded)
            return;

        _expandedState = expanded;
        await ExpandedChanged.InvokeAsync(expanded);
        await Tree.OnItemExpandedAsync(this, expanded);
    }

    internal async Task CheckboxCheckedHandler(bool? value)
    {
        await SetCheckState(value);

        var mode = Tree.CheckboxMode;
        if (mode == TreeCheckboxMode.Independent)
            return;

        if ((mode == TreeCheckboxMode.Cascade || mode == TreeCheckboxMode.CascadeDown) && value.HasValue)
            await CascadeDownCheckState(value.Value);

        if (mode == TreeCheckboxMode.Cascade || mode == TreeCheckboxMode.CascadeUp)
        {
            if (ParentItem is not null)
                await ParentItem.CascadeUpCheckState();
        }

        Tree.NotifyTreeStructureChanged();
    }

    private async Task CascadeUpCheckState()
    {
        var currentState = _checkedState;

        if (_items.All(item => item.GetCheckState() == true) && currentState != true)
            await SetCheckState(true);
        else if (_items.All(item => item.GetCheckState() == false) && currentState != false)
            await SetCheckState(false);
        else if (currentState != null)
            await SetCheckState(null);

        if (ParentItem is not null)
            await ParentItem.CascadeUpCheckState();
    }

    internal bool? GetCheckState()
    {
        if (_checkedState == true)
            return true;

        var mode = Tree.CheckboxMode;
        if (mode == TreeCheckboxMode.Independent)
            return _checkedState;

        if (_items.Count > 0 && (mode == TreeCheckboxMode.Cascade || mode == TreeCheckboxMode.CascadeUp))
        {
            var allChecked = _items.All(item => item.GetCheckState() == true);
            if (allChecked)
                return true;

            var allUnchecked = _items.All(item => item.GetCheckState() == false);
            if (allUnchecked)
                return false;

            return null;
        }

        if (ParentItem is not null && (mode == TreeCheckboxMode.Cascade || mode == TreeCheckboxMode.CascadeDown))
        {
            if (ParentItem._checkedState == true)
                return true;
            if (ParentItem._checkedState == false)
                return false;
        }

        return false;
    }

    private async Task CascadeDownCheckState(bool isChecked)
    {
        foreach (var item in _items)
        {
            await item.SetCheckState(isChecked);
            await item.CascadeDownCheckState(isChecked);
        }
    }

    private async Task SetCheckState(bool? value)
    {
        if (DisableCheckBox || _checkedState == value)
            return;

        _checkedState = value;
        await IsCheckedChanged.InvokeAsync(value);
        await InvokeAsync(StateHasChanged);
        Tree.NotifyTreeStructureChanged();
    }
}
