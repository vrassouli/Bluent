using Bluent.Core;
namespace Bluent.UI.Components.PropertyEditorComponent;

public sealed class RemoveFromCollectionCommand : ICommand
{
    private readonly object _collection;
    private readonly object? _value;
    private readonly int _originalIndex;
    private readonly bool _usesIndex;
    private bool _isRemoved;

    public RemoveFromCollectionCommand(object collection, object? value)
        : this(collection, value, null)
    {
    }

    internal RemoveFromCollectionCommand(object collection, object? value, int index)
        : this(collection, value, (int?)index)
    {
    }

    private RemoveFromCollectionCommand(object collection, object? value, int? index)
    {
        _collection = collection ?? throw new ArgumentNullException(nameof(collection));
        _value = value;
        _usesIndex = CollectionCommandHelpers.SupportsIndexedMutation(_collection);
        _originalIndex = _usesIndex ? index ?? CollectionCommandHelpers.GetIndex(_collection, _value) : -1;

        if (_usesIndex && (_originalIndex < 0 || _originalIndex >= CollectionCommandHelpers.GetCount(_collection) ||
            !CollectionCommandHelpers.MatchesAt(_collection, _originalIndex, _value)))
            throw new ArgumentOutOfRangeException(nameof(index), "The item index is not present in the collection.");
    }

    public void Do()
    {
        if (_isRemoved)
            throw new InvalidOperationException("The item has already been removed by this command.");

        if (_usesIndex)
        {
            if (!CollectionCommandHelpers.MatchesAt(_collection, _originalIndex, _value))
                throw new InvalidOperationException("The collection changed before the selected item could be removed.");
            CollectionCommandHelpers.RemoveAt(_collection, _originalIndex);
        }
        else
        {
            if (CollectionCommandHelpers.IsSet(_collection) && CollectionCommandHelpers.GetIndex(_collection, _value) < 0)
                throw new InvalidOperationException("The exact selected item is no longer present in the set.");

            if (!CollectionCommandHelpers.Remove(_collection, _value))
                throw new InvalidOperationException("The selected item is no longer present in the collection.");
        }

        _isRemoved = true;
    }

    public void Undo()
    {
        if (!_isRemoved)
            throw new InvalidOperationException("The item has not been removed by this command.");

        if (_usesIndex)
        {
            var count = CollectionCommandHelpers.GetCount(_collection);
            if (_originalIndex > count)
                throw new InvalidOperationException("The collection changed before the removed item could be restored.");
            CollectionCommandHelpers.Insert(_collection, _originalIndex, _value);
        }
        else if (CollectionCommandHelpers.IsSet(_collection))
        {
            if (!CollectionCommandHelpers.AddToSet(_collection, _value))
                throw new InvalidOperationException("The set changed before the removed item could be restored.");
        }
        else
        {
            CollectionCommandHelpers.Add(_collection, _value);
        }

        _isRemoved = false;
    }
}

public sealed class ReorderCollectionCommand : ICommand
{
    private readonly object _collection;
    private readonly object? _item;
    private readonly int _newIndex;
    private readonly int _oldIndex;

    public ReorderCollectionCommand(object collection, object? item, int newIndex)
        : this(collection, item, newIndex, null)
    {
    }

    internal ReorderCollectionCommand(object collection, object? item, int newIndex, int oldIndex)
        : this(collection, item, newIndex, (int?)oldIndex)
    {
    }

    private ReorderCollectionCommand(object collection, object? item, int newIndex, int? oldIndex)
    {
        _collection = collection ?? throw new ArgumentNullException(nameof(collection));
        _item = item;

        if (!CollectionCommandHelpers.SupportsIndexedMutation(_collection))
            throw new ArgumentException("The collection does not preserve item order.", nameof(collection));
        if (CollectionCommandHelpers.IsReadOnly(_collection))
            throw new InvalidOperationException("The collection is read-only.");

        _oldIndex = oldIndex ?? CollectionCommandHelpers.GetIndex(_collection, _item);
        var count = CollectionCommandHelpers.GetCount(_collection);
        if (_oldIndex < 0 || _oldIndex >= count || !CollectionCommandHelpers.MatchesAt(_collection, _oldIndex, _item))
            throw new ArgumentException("The item does not exist at the specified collection index.", nameof(item));
        if (newIndex < 0 || newIndex >= count)
            throw new ArgumentOutOfRangeException(nameof(newIndex), newIndex, "The target index must be within the current collection bounds.");

        _newIndex = newIndex;
    }

    public void Do() => Move(_oldIndex, _newIndex);
    public void Undo() => Move(_newIndex, _oldIndex);

    private void Move(int expectedIndex, int targetIndex)
    {
        if (!CollectionCommandHelpers.MatchesAt(_collection, expectedIndex, _item))
            throw new InvalidOperationException("The collection changed before the item could be moved.");
        if (expectedIndex == targetIndex)
            return;

        CollectionCommandHelpers.RemoveAt(_collection, expectedIndex);
        CollectionCommandHelpers.Insert(_collection, targetIndex, _item);
    }
}
