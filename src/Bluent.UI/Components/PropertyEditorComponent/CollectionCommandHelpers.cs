using System.Collections;
using System.Reflection;

namespace Bluent.UI.Components.PropertyEditorComponent;

internal static class CollectionCommandHelpers
{
    private static Type? GetGenericInterface(object collection, Type definition) =>
        collection.GetType().GetInterfaces().FirstOrDefault(candidate => candidate.IsGenericType && candidate.GetGenericTypeDefinition() == definition);

    public static bool SupportsIndexedMutation(object collection) => collection is IList || GetGenericInterface(collection, typeof(IList<>)) is not null;

    public static bool IsSet(object collection) => GetGenericInterface(collection, typeof(ISet<>)) is not null;

    public static bool AddToSet(object collection, object? item)
    {
        var add = GetGenericInterface(collection, typeof(ISet<>))?.GetMethod("Add")
            ?? throw new ArgumentException("The collection does not implement ISet<T>.", nameof(collection));
        return add.Invoke(collection, [item]) is true;
    }

    public static int GetCount(object collection)
    {
        if (collection is ICollection nonGeneric) return nonGeneric.Count;
        var generic = GetGenericInterface(collection, typeof(ICollection<>));
        return generic is null ? throw new InvalidOperationException($"Collection type '{collection.GetType().FullName}' does not expose ICollection<T>.") : Convert.ToInt32(generic.GetProperty("Count")!.GetValue(collection));
    }

    public static bool IsReadOnly(object collection)
    {
        if (collection is IList nonGeneric) return nonGeneric.IsReadOnly || nonGeneric.IsFixedSize;
        var generic = GetGenericInterface(collection, typeof(ICollection<>));
        return generic?.GetProperty("IsReadOnly")?.GetValue(collection) as bool? ?? true;
    }

    private static bool MatchesValue(object? value, object? item) => item is null || item.GetType().IsValueType || item is string ? Equals(value, item) : ReferenceEquals(value, item);

    public static int GetIndex(object collection, object? item)
    {
        if (collection is not IEnumerable items) return -1;
        var index = 0;
        foreach (var candidate in items) { if (MatchesValue(candidate, item)) return index; index++; }
        return -1;
    }

    public static bool MatchesAt(object collection, int index, object? item)
    {
        if (index < 0 || index >= GetCount(collection)) return false;
        if (collection is IList nonGeneric) return MatchesValue(nonGeneric[index], item);
        var indexer = GetGenericInterface(collection, typeof(IList<>))?.GetProperty("Item");
        return indexer is not null && MatchesValue(indexer.GetValue(collection, [index]), item);
    }

    public static void Add(object collection, object? item)
    {
        if (collection is IList nonGeneric) { nonGeneric.Add(item); return; }
        var method = GetGenericInterface(collection, typeof(ICollection<>))?.GetMethod("Add") ?? throw new InvalidOperationException($"Collection type '{collection.GetType().FullName}' does not expose ICollection<T>.Add.");
        method.Invoke(collection, [item]);
    }

    public static bool Remove(object collection, object? item)
    {
        if (collection is IList nonGeneric)
        {
            var index = GetIndex(collection, item);
            if (index < 0) return false;
            nonGeneric.RemoveAt(index);
            return true;
        }
        var method = GetGenericInterface(collection, typeof(ICollection<>))?.GetMethod("Remove") ?? throw new InvalidOperationException($"Collection type '{collection.GetType().FullName}' does not expose ICollection<T>.Remove.");
        return method.Invoke(collection, [item]) is true;
    }

    public static void RemoveAt(object collection, int index)
    {
        if (collection is IList nonGeneric) { nonGeneric.RemoveAt(index); return; }
        var method = GetGenericInterface(collection, typeof(IList<>))?.GetMethod("RemoveAt") ?? throw new InvalidOperationException($"Collection type '{collection.GetType().FullName}' does not expose IList<T>.RemoveAt.");
        method.Invoke(collection, [index]);
    }

    public static void Insert(object collection, int index, object? item)
    {
        if (collection is IList nonGeneric) { nonGeneric.Insert(index, item); return; }
        var method = GetGenericInterface(collection, typeof(IList<>))?.GetMethod("Insert") ?? throw new InvalidOperationException($"Collection type '{collection.GetType().FullName}' does not expose IList<T>.Insert.");
        method.Invoke(collection, [index, item]);
    }
}
