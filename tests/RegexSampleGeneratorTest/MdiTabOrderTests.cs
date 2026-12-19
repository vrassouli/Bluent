using Bluent.UI.Utilities;

namespace RegexSampleGeneratorTest;

public sealed class MdiTabOrderTests
{
    private sealed record Document(string Id);

    [Test]
    public void ApplyUsesRequestedStableIdsAndAppendsUnlistedDocumentsInOpeningOrder()
    {
        var documents = new[]
        {
            new Document("doc-a"),
            new Document("doc-b"),
            new Document("doc-c"),
            new Document("doc-d")
        };
        var openingSequence = new Dictionary<string, long>(StringComparer.Ordinal)
        {
            ["doc-a"] = 0,
            ["doc-b"] = 1,
            ["doc-c"] = 2,
            ["doc-d"] = 3
        };

        var ordered = MdiTabOrder.Apply(
            documents,
            new[] { "doc-b", "unknown-id", "doc-a" },
            document => document.Id,
            openingSequence);

        Assert.That(ordered.Select(document => document.Id), Is.EqualTo(new[]
        {
            "doc-b", "doc-a", "doc-c", "doc-d"
        }));
    }

    [Test]
    public void ApplyKeepsFirstOccurrenceWhenRequestedOrderContainsDuplicateIds()
    {
        var documents = new[]
        {
            new Document("doc-a"),
            new Document("doc-b"),
            new Document("doc-c")
        };
        var openingSequence = new Dictionary<string, long>(StringComparer.Ordinal)
        {
            ["doc-a"] = 0,
            ["doc-b"] = 1,
            ["doc-c"] = 2
        };

        var ordered = MdiTabOrder.Apply(
            documents,
            new[] { "doc-c", "doc-a", "doc-c" },
            document => document.Id,
            openingSequence);

        Assert.That(ordered.Select(document => document.Id), Is.EqualTo(new[]
        {
            "doc-c", "doc-a", "doc-b"
        }));
    }

    [Test]
    public void ApplyUsesOpeningSequenceAsStableTieBreakerForUnlistedDocuments()
    {
        var documents = new[]
        {
            new Document("doc-c"),
            new Document("doc-a"),
            new Document("doc-b")
        };
        var openingSequence = new Dictionary<string, long>(StringComparer.Ordinal)
        {
            ["doc-a"] = 0,
            ["doc-b"] = 1,
            ["doc-c"] = 2
        };

        var ordered = MdiTabOrder.Apply(
            documents,
            new[] { "doc-missing" },
            document => document.Id,
            openingSequence);

        Assert.That(ordered.Select(document => document.Id), Is.EqualTo(new[]
        {
            "doc-a", "doc-b", "doc-c"
        }));
    }
}
