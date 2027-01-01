# DOM and browser interoperability

Namespace: Bluent.UI.Services.Abstractions.

IDomHelper is registered by AddBluentUI(), but it is low-level infrastructure used by Bluent components for browser measurement, focus, pointer, overflow and file-input integration. Prefer the corresponding Bluent component first. Use this interface directly only for a genuine custom/browser integration that cannot be expressed through an existing component.

Public contract:

    ValueTask<bool> CanInstallPwaAsync();
    Task DownloadAsync(string fileName, Stream stream);
    Task EvalVoidAsync(string script);
    Task ExitFullscreen();
    ValueTask<string> GetBrowserInfoAsync();
    ValueTask<string> GetOsInfoAsync();
    ValueTask<bool> InstallPwaAsync();
    Task InvokeClickEvent(string selector);
    Task InvokeClickEvent(ElementReference element);
    ValueTask<bool> IsMobileAsync();
    ValueTask<bool> IsPwaInstalledAsync();
    ValueTask<bool> MatchMediaAsync(string mediaQuery);
    ValueTask<DomRect?> GetBoundingClientRectAsync(string selector);
    Task RegisterSplitPanelSeparatorKeyboardHandlerAsync(ElementReference element);
    Task UnregisterSplitPanelSeparatorKeyboardHandlerAsync(ElementReference element);
    Task RequestFullscreen(string selector);
    Task RegisterPointerMoveHandler<THandler>(THandler component) where THandler : IPointerMoveEventHandler, IBluentComponent;
    Task UnregisterPointerMoveHandler<THandler>(THandler component) where THandler : IPointerMoveEventHandler, IBluentComponent;
    Task RegisterPointerUpHandler<THandler>(THandler component) where THandler : IPointerUpEventHandler, IBluentComponent;
    Task UnregisterPointerUpHandler<THandler>(THandler component) where THandler : IPointerUpEventHandler, IBluentComponent;

DomRect is the public geometry value returned by GetBoundingClientRectAsync. EvalVoidAsync executes JavaScript and should not be used as a shortcut around a missing Bluent component. Direct use is interactive/JS-dependent and must respect render-mode and disposal constraints.
