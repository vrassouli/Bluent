using System.Collections;
using Bluent.UI.Charts.Components;

namespace RegexSampleGeneratorTest;

public sealed class ChartCompositionContractTests
{
    [Test]
    public void MergeOrderedListsCombinesCompatibleSeriesAndPreservesDependencies()
    {
        IEnumerable[] lists =
        [
            new[] { "Jan", "Feb" },
            new[] { "Jan", "Mar", "Feb" },
            new[] { "Apr", "Jan" }
        ];

        var result = Chart.MergeOrderedLists(lists);

        Assert.That(result, Is.EqualTo(new[] { "Apr", "Jan", "Mar", "Feb" }));
    }

    [Test]
    public void MergeOrderedListsUsesFirstSeenOrderForUnconstrainedLabels()
    {
        IEnumerable[] lists =
        [
            new[] { "Feb", "Apr" },
            new[] { "Jan", "Mar" }
        ];

        var result = Chart.MergeOrderedLists(lists);

        Assert.That(result, Is.EqualTo(new[] { "Feb", "Apr", "Jan", "Mar" }));
    }

    [Test]
    public void MergeOrderedListsIgnoresRepeatedAdjacentLabelsAndEmptyLists()
    {
        IEnumerable[] lists =
        [
            Array.Empty<string>(),
            new[] { "Jan", "Jan", "Feb" },
            new[] { "Feb", "Mar" }
        ];

        var result = Chart.MergeOrderedLists(lists);

        Assert.That(result, Is.EqualTo(new[] { "Jan", "Feb", "Mar" }));
    }

    [Test]
    public void MergeOrderedListsReturnsAnEmptyListWhenNoSeriesHaveLabels()
    {
        IEnumerable[] lists = [Array.Empty<string>(), Array.Empty<int>()];

        Assert.That(Chart.MergeOrderedLists(lists), Is.Empty);
    }

    [Test]
    public void MergeOrderedListsReportsLabelsInAConflictingCycle()
    {
        IEnumerable[] lists =
        [
            new[] { "Jan", "Feb" },
            new[] { "Feb", "Jan" }
        ];

        var exception = Assert.Throws<InvalidOperationException>(
            () => Chart.MergeOrderedLists(lists));

        Assert.That(exception!.Message, Does.Contain("Jan"));
        Assert.That(exception.Message, Does.Contain("Feb"));
    }

    [Test]
    public void MergeOrderedListsRejectsNullInput()
    {
        Assert.Throws<ArgumentNullException>(
            () => Chart.MergeOrderedLists(null!));
    }
}
