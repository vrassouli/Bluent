# Overlay service API contracts

Namespace: Bluent.UI.Services.Abstractions. These interfaces are registered by AddBluentUI(). Use the higher-level component workflow; do not instantiate concrete service implementations.

## IDialogService

    Task<dynamic?> ShowAsync(RenderFragment content, DialogConfiguration? config = null);
    Task<dynamic?> ShowAsync<TContentComponent>(IDictionary<string, object?>? parameters = null, DialogConfiguration? config = null) where TContentComponent : ComponentBase;
    Task<dynamic?> ShowAsync<TContentComponent>(string title, IDictionary<string, object?>? parameters = null, Action<DialogConfigurator>? builder = null) where TContentComponent : ComponentBase;
    Task<MessageBoxResult> ShowMessageBoxAsync(string title, string message);
    Task<MessageBoxResult> ShowMessageBoxAsync(string title, string message, MessageBoxButton buttons, MessageBoxButton? primaryButton = null);

## IDrawerService

    Task<dynamic?> ShowAsync(RenderFragment content, DrawerConfiguration? config = null);
    Task<dynamic?> ShowAsync<TContentComponent>(IDictionary<string, object?>? parameters = null, DrawerConfiguration? config = null) where TContentComponent : ComponentBase;
    Task<dynamic?> ShowAsync<TContentComponent>(string title, IDictionary<string, object?>? parameters = null, Action<DrawerConfigurator>? builder = null) where TContentComponent : ComponentBase;

## IPopoverService

    void Destroy(string triggerId);
    void Close(string triggerId);
    void SetTrigger(RenderFragment content, PopoverConfiguration config);
    void Show(string triggerId);
    void RefreshSurface(string triggerId);

## ITooltipService

ITooltipService inherits IPopoverService and declares no additional members. Tooltip remains descriptive/non-interactive; use Popover for interactive content.

## IToastService

    Task<dynamic?> ShowAsync(RenderFragment content, ToastConfiguration? config = null);
    Task<dynamic?> ShowAsync(string title, Action<ToastConfigurator>? config = null);
    Task<dynamic?> ShowAsync<TContent>(ToastConfiguration? config = null, IEnumerable<KeyValuePair<string, object?>>? parameters = null) where TContent : ComponentBase;

The configuration, result and enum types belong to the owning component family. Load that component reference before constructing configuration or interpreting results. Do not infer enum members or overloads.
