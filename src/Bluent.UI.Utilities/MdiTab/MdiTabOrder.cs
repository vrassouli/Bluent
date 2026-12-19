namespace Bluent.UI.Utilities;

/// <summary>
/// Pure ordering rules shared by the MDI component and its renderer-level tests.
/// </summary>
internal static class MdiTabOrder
{
    public static IReadOnlyList<T> Apply<T>(
        IEnumerable<T> documents,
        IReadOnlyList<string>? requestedOrder,
        Func<T, string> getId,
        IReadOnlyDictionary<string, long> openingSequence)
    {
        ArgumentNullException.ThrowIfNull(documents);
        ArgumentNullException.ThrowIfNull(getId);
        ArgumentNullException.ThrowIfNull(openingSequence);

        var requestedRanks = new Dictionary<string, int>(StringComparer.Ordinal);
        if (requestedOrder is not null)
        {
            for (var index = 0; index < requestedOrder.Count; index++)
            {
                var id = requestedOrder[index];
                if (!string.IsNullOrWhiteSpace(id))
                    requestedRanks.TryAdd(id, index);
            }
        }

        return documents
            .Select(document =>
            {
                var id = getId(document);
                var requestedRank = requestedRanks.TryGetValue(id, out var rank)
                    ? rank
                    : int.MaxValue;
                var openedAt = openingSequence.TryGetValue(id, out var sequence)
                    ? sequence
                    : long.MaxValue;
                return (document, requestedRank, openedAt);
            })
            .OrderBy(entry => entry.requestedRank)
            .ThenBy(entry => entry.openedAt)
            .Select(entry => entry.document)
            .ToArray();
    }
}
