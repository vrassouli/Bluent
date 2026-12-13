using Bluent.Core;
namespace Bluent.UI.Components.PropertyEditorComponent;

public sealed class AddToCollectionCommand : ICommand
{
    private readonly object _collection;
    private readonly object _value;
    private int _addedIndex = -1;
    private bool _usesIndex;
    private bool _usesSet;

    public AddToCollectionCommand(object collection, object value)
    {
        _collection = collection ?? throw new ArgumentNullException(nameof(collection));
        _value = value ?? throw new ArgumentNullException(nameof(value));
    }

    public void Do()
    {
        _usesIndex = CollectionCommandHelpers.SupportsIndexedMutation(_collection);
        _usesSet = !_usesIndex && CollectionCommandHelpers.IsSet(_collection);
        _addedIndex = _usesIndex ? CollectionCommandHelpers.GetCount(_collection) : -1;

        if (_usesSet)
        {
            if (!CollectionCommandHelpers.AddToSet(_collection, _value))
                throw new InvalidOperationException("The set already contains an equal item; no item was added.");
            return;
        }

        CollectionCommandHelpers.Add(_collection, _value);
    }

    public void Undo()
    {
        if (_usesIndex)
        {
            if (!CollectionCommandHelpers.MatchesAt(_collection, _addedIndex, _value))
                throw new InvalidOperationException("The collection changed before the added item could be undone.");
            CollectionCommandHelpers.RemoveAt(_collection, _addedIndex);
            return;
        }

        if (_usesSet && CollectionCommandHelpers.GetIndex(_collection, _value) < 0)
            throw new InvalidOperationException("The set changed before the exact added item could be undone.");

        if (!CollectionCommandHelpers.Remove(_collection, _value))
            throw new InvalidOperationException("The collection changed before the added item could be undone.");
    }
}
