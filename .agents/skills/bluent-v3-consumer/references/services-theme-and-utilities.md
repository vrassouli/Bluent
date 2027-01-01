# Theme, MDI and busy-indicator APIs

## Theme service

IBluentTheme (Bluent.UI.Interops.Abstractions, package Bluent.UI) is registered by AddBluentUI().

~~~csharp
Task<string> GetThemeModeAsync();
Task SetThemeModeAsync(string mode);
Task SetLightThemeModeAsync();
Task SetDarkThemeModeAsync();
Task<string> GetDirectionAsync();
Task SetDirectionAsync(string dir);
Task SetLtrDirectionAsync();
Task SetRtlDirectionAsync();
Task SetThemeAsync(string theme);
~~~

These methods are browser-backed asynchronous operations; do not call them during static rendering.

## Utilities registration

AddBluentUtilities() (Bluent.UI.Utilities.Extensions) has a default ServiceLifetime.Scoped and registers IMdiService and IBusyIndicator. It is separate from AddBluentUI().

## IMdiService and document contracts

Namespace: Bluent.UI.Utilities.Abstractions.

~~~csharp
void OpenDocument<TComponent>(string? id = null, CommandManager? commandManager = null, Dictionary<string, object?>? parameters = null)
    where TComponent : ComponentBase, IMdiDocument;
void TabItemStateHasChanged();
void CloseDocument(string id);
~~~

An application document component implements IMdiDocument:

~~~csharp
CommandManager CommandManager { get; set; }
string Title { get; }
IconDefinition Icon { get; }
List<DocumentToolbarItem> Items { get; }
bool HasChanges { get; }
void OnActivated();
void OnDeactivated();
~~~

DocumentToolbarCommand carries an IconDefinition, Func<Task> OnClick, optional Text/Tooltip, and Func<bool> CanExecute (default true). DocumentToolbarDivider represents a separator. Use the MDI component reference for MdiTab/MdiTabList/MdiTabToolbarItem composition and disposal rules.

## IBusyIndicator

Namespace: Bluent.UI.Utilities.Abstractions. Registered by AddBluentUtilities().

~~~csharp
bool IsBusy { get; }
event EventHandler<BusyIndicatorStatusChangedEventArgs>? StatusChanged;
void SetBusy();
void SetIdeal();
~~~

SetIdeal is the exact public member name in this version. Use try/finally or a disposable application wrapper so each SetBusy() has a matching SetIdeal(). AppBusyIndicator is the visual consumer component.
