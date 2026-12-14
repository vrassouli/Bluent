using System.Runtime.ExceptionServices;
using Bluent.UI.Utilities.Abstractions;
using Bluent.UI.Utilities.Services.Events;

namespace Bluent.UI.Utilities.Services;

internal sealed class BusyIndicator : IBusyIndicator
{
    private readonly object _sync = new();
    private readonly Queue<BusyIndicatorStatusChangedEventArgs> _pendingNotifications = new();
    private int _busyCount;
    private bool _isDispatching;

    /// <inheritdoc />
    public bool IsBusy
    {
        get
        {
            lock (_sync)
                return _busyCount > 0;
        }
    }

    /// <inheritdoc />
    public event EventHandler<BusyIndicatorStatusChangedEventArgs>? StatusChanged;

    /// <inheritdoc />
    public void SetBusy() => ChangeBusyCount(1);

    /// <inheritdoc />
    public void SetIdeal() => ChangeBusyCount(-1);

    private void ChangeBusyCount(int change)
    {
        var shouldDispatch = false;

        lock (_sync)
        {
            // A release without a matching SetBusy must not underflow the counter.
            if (change < 0 && _busyCount == 0)
                return;

            var wasBusy = _busyCount > 0;
            _busyCount = checked(_busyCount + change);
            var isBusy = _busyCount > 0;

            // Only 0 -> 1 and 1 -> 0 transitions are observable.
            if (wasBusy == isBusy)
                return;

            _pendingNotifications.Enqueue(new BusyIndicatorStatusChangedEventArgs(isBusy));
            if (!_isDispatching)
            {
                _isDispatching = true;
                shouldDispatch = true;
            }
        }

        if (shouldDispatch)
            DispatchPendingNotifications();
    }

    private void DispatchPendingNotifications()
    {
        Exception? firstException = null;

        while (true)
        {
            BusyIndicatorStatusChangedEventArgs notification;
            EventHandler<BusyIndicatorStatusChangedEventArgs>? handlers;

            lock (_sync)
            {
                if (_pendingNotifications.Count == 0)
                {
                    _isDispatching = false;
                    break;
                }

                notification = _pendingNotifications.Dequeue();
                handlers = StatusChanged;
            }

            if (handlers is null)
                continue;

            // Deliver every subscriber and preserve transition order even if a subscriber fails.
            foreach (EventHandler<BusyIndicatorStatusChangedEventArgs> handler in handlers.GetInvocationList())
            {
                try
                {
                    handler(this, notification);
                }
                catch (Exception exception)
                {
                    firstException ??= exception;
                }
            }
        }

        if (firstException is not null)
            ExceptionDispatchInfo.Capture(firstException).Throw();
    }
}
