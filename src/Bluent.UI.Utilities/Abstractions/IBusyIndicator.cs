using Bluent.UI.Utilities.Services.Events;

namespace Bluent.UI.Utilities.Abstractions;

/// <summary>Tracks application-level busy operations.</summary>
public interface IBusyIndicator
{
    /// <summary>Gets the current aggregate busy state when the implementation exposes a snapshot.</summary>
    /// <remarks>The default implementation preserves compatibility with existing custom implementations. Override this property to support initial-state synchronization.</remarks>
    bool IsBusy => false;

    /// <summary>Raised when the aggregate state transitions between idle and busy.</summary>
    event EventHandler<BusyIndicatorStatusChangedEventArgs>? StatusChanged;

    /// <summary>Registers one outstanding busy operation.</summary>
    void SetBusy();

    /// <summary>Completes one outstanding busy operation. Unmatched calls are ignored.</summary>
    void SetIdeal();
}
