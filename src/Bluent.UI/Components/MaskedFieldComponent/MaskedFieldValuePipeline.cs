namespace Bluent.UI.Components;

internal sealed record MaskedFieldFormatResult(
    string? Value,
    bool IsValid,
    IReadOnlyList<int> LiteralPositions,
    IReadOnlyList<int> AutoLiteralPositions,
    int[] SourceToFormattedOffsets)
{
    public int MapSelection(int? sourceOffset)
    {
        if (sourceOffset is null || SourceToFormattedOffsets.Length == 0)
            return 0;

        var bounded = Math.Clamp(sourceOffset.Value, 0, SourceToFormattedOffsets.Length - 1);
        return SourceToFormattedOffsets[bounded];
    }
}

internal static class MaskedFieldValuePipeline
{
    public static MaskedFieldFormatResult Format(string? source, MaskedFieldMask mask)
    {
        ArgumentNullException.ThrowIfNull(mask);

        if (string.IsNullOrEmpty(source))
            return new MaskedFieldFormatResult(source, true, Array.Empty<int>(), Array.Empty<int>(), [0]);

        var candidates = new List<Candidate>();

        foreach (var path in mask.Paths)
        {
            var candidate = TryFormatPath(source, mask, path);
            if (candidate is not null)
                candidates.Add(candidate);
        }

        if (candidates.Count == 0)
        {
            return new MaskedFieldFormatResult(
                source,
                false,
                Array.Empty<int>(),
                Array.Empty<int>(),
                Enumerable.Range(0, source.Length + 1).ToArray());
        }

        var selected = candidates
            .OrderByDescending(candidate => candidate.IsComplete)
            .ThenBy(candidate => candidate.AutoLiteralPositions.Count)
            .ThenByDescending(candidate => candidate.ProcessedTokens)
            .ThenBy(candidate => candidate.Value.Length)
            .First();

        return new MaskedFieldFormatResult(
            selected.Value,
            true,
            selected.LiteralPositions,
            selected.AutoLiteralPositions,
            selected.SourceToFormattedOffsets);
    }

    private static Candidate? TryFormatPath(
        string source,
        MaskedFieldMask mask,
        IReadOnlyList<MaskedFieldMaskToken> path)
    {
        var output = new System.Text.StringBuilder();
        var literalPositions = new List<int>();
        var autoLiteralPositions = new List<int>();
        var offsets = new int[source.Length + 1];
        var sourceIndex = 0;
        var tokenIndex = 0;

        offsets[0] = 0;

        for (; tokenIndex < path.Count; tokenIndex++)
        {
            var token = path[tokenIndex];

            if (token.IsLiteral)
            {
                var literal = token.LiteralCharacter!.Value;

                if (sourceIndex < source.Length && source[sourceIndex] == literal)
                {
                    literalPositions.Add(output.Length);
                    output.Append(literal);
                    sourceIndex++;
                    offsets[sourceIndex] = output.Length;
                    continue;
                }

                if (sourceIndex < source.Length || output.Length > 0)
                {
                    literalPositions.Add(output.Length);
                    autoLiteralPositions.Add(output.Length);
                    output.Append(literal);
                    offsets[sourceIndex] = output.Length;
                    continue;
                }

                break;
            }

            if (sourceIndex >= source.Length)
                break;

            var character = source[sourceIndex];
            if (!token.Matches(character))
            {
                // A native edit can move an existing separator before its
                // expected mask slot. Consume it and retry the same editable token.
                if (path.Skip(tokenIndex + 1).Any(future =>
                        future.IsLiteral && future.LiteralCharacter == character))
                {
                    sourceIndex++;
                    offsets[sourceIndex] = output.Length;
                    tokenIndex--;
                    continue;
                }

                return null;
            }

            output.Append(character);
            sourceIndex++;
            offsets[sourceIndex] = output.Length;
        }

        if (sourceIndex != source.Length)
            return null;

        var formatted = output.ToString();
        var complete = tokenIndex >= path.Count;
        if (complete && !mask.IsComplete(formatted))
            return null;

        return new Candidate(
            formatted,
            complete,
            tokenIndex,
            literalPositions,
            autoLiteralPositions,
            offsets);
    }

    private sealed record Candidate(
        string Value,
        bool IsComplete,
        int ProcessedTokens,
        IReadOnlyList<int> LiteralPositions,
        IReadOnlyList<int> AutoLiteralPositions,
        int[] SourceToFormattedOffsets);
}
