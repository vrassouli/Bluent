using System.Runtime.CompilerServices;

namespace Bluent.UI.Components.PropertyEditorComponent.Internal;

internal sealed record CollectionItemIdentity(object? Item, object Key);

internal static class CollectionItemIdentityReconciler
{
    private static readonly IEqualityComparer<object?> ItemComparer = new CollectionItemComparer();

    public static IReadOnlyList<CollectionItemIdentity> Reconcile(
        IEnumerable<object?> currentItems,
        IReadOnlyList<CollectionItemIdentity> previousItems)
    {
        ArgumentNullException.ThrowIfNull(currentItems);
        ArgumentNullException.ThrowIfNull(previousItems);

        var current = currentItems.ToArray();

        // Preserve occurrence-specific keys when the sequence has not changed,
        // including collections containing repeated null, string or reference values.
        if (previousItems.Count == current.Length &&
            previousItems.Select(item => item.Item).SequenceEqual(current, ItemComparer))
        {
            return previousItems;
        }

        var previousByItem = previousItems.ToLookup(item => item.Item, ItemComparer);
        var currentByItem = current.ToLookup(item => item, ItemComparer);

        return current
            .Select(item =>
            {
                var previousMatches = previousByItem[item].Take(2).ToArray();
                var currentMatchCount = currentByItem[item].Take(2).Count();

                // A unique item can retain its occurrence key across Add/Remove/Move
                // and undo/redo. Ambiguous equal values or repeated references receive
                // fresh keys so an expanded state can never migrate to another row.
                var key = previousMatches.Length == 1 && currentMatchCount == 1
                    ? previousMatches[0].Key
                    : new object();

                return new CollectionItemIdentity(item, key);
            })
            .ToArray();
    }

    private sealed class CollectionItemComparer : IEqualityComparer<object?>
    {
        bool IEqualityComparer<object?>.Equals(object? x, object? y)
        {
            if (ReferenceEquals(x, y))
                return true;

            if (x is null || y is null || x.GetType() != y.GetType())
                return false;

            return x is string || x.GetType().IsValueType
                ? x.Equals(y)
                : false;
        }

        public int GetHashCode(object? value)
        {
            if (value is null)
                return 0;

            return value is string || value.GetType().IsValueType
                ? value.GetHashCode()
                : RuntimeHelpers.GetHashCode(value);
        }
    }
}
