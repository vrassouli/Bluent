using Bluent.UI.Components.PropertyEditorComponent.Internal;

namespace RegexSampleGeneratorTest;

public sealed class CollectionItemIdentityReconcilerTests
{
    [Test]
    public void UniqueReferenceRowsKeepTheirKeysWhenReordered()
    {
        var first = new object();
        var second = new object();
        var initial = CollectionItemIdentityReconciler.Reconcile([first, second], Array.Empty<CollectionItemIdentity>());
        var reordered = CollectionItemIdentityReconciler.Reconcile([second, first], initial);

        Assert.Multiple(() =>
        {
            Assert.That(reordered[0].Key, Is.SameAs(initial[1].Key));
            Assert.That(reordered[1].Key, Is.SameAs(initial[0].Key));
        });
    }

    [Test]
    public void UniqueReferenceRowsKeepTheirKeysWhenAnotherItemIsAddedOrRemoved()
    {
        var first = new object();
        var second = new object();
        var third = new object();
        var initial = CollectionItemIdentityReconciler.Reconcile([first, second], Array.Empty<CollectionItemIdentity>());
        var changed = CollectionItemIdentityReconciler.Reconcile([third, second], initial);

        Assert.Multiple(() =>
        {
            Assert.That(changed[0].Key, Is.Not.SameAs(initial[0].Key));
            Assert.That(changed[1].Key, Is.SameAs(initial[1].Key));
        });
    }

    [Test]
    public void RepeatedReferenceOccurrencesGetFreshKeysWhenSequenceChanges()
    {
        var repeated = new object();
        var other = new object();
        var initial = CollectionItemIdentityReconciler.Reconcile([repeated, repeated, other], Array.Empty<CollectionItemIdentity>());
        var reordered = CollectionItemIdentityReconciler.Reconcile([other, repeated, repeated], initial);

        Assert.Multiple(() =>
        {
            Assert.That(reordered[0].Key, Is.SameAs(initial[2].Key));
            Assert.That(reordered[1].Key, Is.Not.SameAs(initial[0].Key));
            Assert.That(reordered[2].Key, Is.Not.SameAs(initial[1].Key));
            Assert.That(reordered[1].Key, Is.Not.SameAs(reordered[2].Key));
        });
    }

    [Test]
    public void UniqueValueRowsKeepTheirKeysButDuplicateValuesResetOnChange()
    {
        var initial = CollectionItemIdentityReconciler.Reconcile([1, 2, 3], Array.Empty<CollectionItemIdentity>());
        var reordered = CollectionItemIdentityReconciler.Reconcile([3, 2, 1], initial);
        var duplicated = CollectionItemIdentityReconciler.Reconcile([1, 1, 2], reordered);

        Assert.Multiple(() =>
        {
            Assert.That(reordered[0].Key, Is.SameAs(initial[2].Key));
            Assert.That(reordered[2].Key, Is.SameAs(initial[0].Key));
            Assert.That(duplicated[0].Key, Is.Not.SameAs(initial[0].Key));
            Assert.That(duplicated[1].Key, Is.Not.SameAs(initial[0].Key));
            Assert.That(duplicated[0].Key, Is.Not.SameAs(duplicated[1].Key));
            Assert.That(duplicated[2].Key, Is.SameAs(initial[1].Key));
        });
    }

    [Test]
    public void UnchangedDuplicateAndNullOccurrencesKeepTheirOwnKeys()
    {
        var initial = CollectionItemIdentityReconciler.Reconcile([null, null, "same", "same"], Array.Empty<CollectionItemIdentity>());
        var unchanged = CollectionItemIdentityReconciler.Reconcile([null, null, "same", "same"], initial);

        Assert.Multiple(() =>
        {
            Assert.That(unchanged[0].Key, Is.SameAs(initial[0].Key));
            Assert.That(unchanged[1].Key, Is.SameAs(initial[1].Key));
            Assert.That(unchanged[2].Key, Is.SameAs(initial[2].Key));
            Assert.That(unchanged[3].Key, Is.SameAs(initial[3].Key));
            Assert.That(unchanged.Select(entry => entry.Key).Distinct().Count(), Is.EqualTo(4));
        });
    }
}
