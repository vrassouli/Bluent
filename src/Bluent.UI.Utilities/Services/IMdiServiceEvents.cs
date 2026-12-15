using Bluent.UI.Utilities.Services.Events;

namespace Bluent.UI.Utilities.Services;

/// <summary>Internal notification contract used by the MDI UI components.</summary>
internal interface IMdiServiceEvents
{
    event EventHandler<OpenDocumentEventArgs>? OnOpen;
    event EventHandler<CloseDocumentEventArgs>? OnClose;
    event EventHandler? OnTabItemStateChanged;
}
