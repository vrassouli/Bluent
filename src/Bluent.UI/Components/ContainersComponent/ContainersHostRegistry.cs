using System.Threading;

namespace Bluent.UI.Components;

/// <summary>
/// Tracks the single shared Containers host allowed in one interactive DI scope.
/// </summary>
internal sealed class ContainersHostRegistry
{
    private int _isAcquired;

    public IDisposable Acquire()
    {
        if (Interlocked.CompareExchange(ref _isAcquired, 1, 0) != 0)
        {
            throw new InvalidOperationException(
                "Only one <Containers /> host can be mounted in an interactive Bluent DI scope. " +
                "Place it once in the active interactive layout and remove duplicate route-level hosts.");
        }

        return new Lease(this);
    }

    private void Release()
    {
        Volatile.Write(ref _isAcquired, 0);
    }

    private sealed class Lease : IDisposable
    {
        private ContainersHostRegistry? _owner;

        public Lease(ContainersHostRegistry owner)
        {
            _owner = owner;
        }

        public void Dispose()
        {
            Interlocked.Exchange(ref _owner, null)?.Release();
        }
    }
}
