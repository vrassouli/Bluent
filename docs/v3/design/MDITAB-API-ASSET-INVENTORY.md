# MdiTab / MdiTabList — public API and asset inventory (#492)

## Public component surface

| Type | Member | Source | Disposition |
|---|---|---|---|
| `MdiTab` | `ComponentType : Type` | `MdiTab.razor.cs` | Existing required parameter; preserve. |
| `MdiTab` | `TabId : string` | `MdiTab.razor.cs` | Existing required identity parameter; preserve. |
| `MdiTab` | `Parameters : Dictionary<string, object?>?` | `MdiTab.razor.cs` | Existing required dynamic-parameter dictionary; copy before injecting the manager. |
| `MdiTab` | `CommandManager : CommandManager?` | `MdiTab.razor.cs` | Existing required parameter; explicit value takes precedence. |
| `MdiTab` | `Class : string?` | `MdiTab.razor.cs` | Existing optional class; preserve. |
| `MdiTab` | `Document : IMdiDocument?` | `MdiTab.razor.cs` | Existing public read-only captured instance projection; preserve. |
| `MdiTab` | `Parent`, `Popover` | `MdiTab.razor.cs` | Existing cascading parameters; framework composition details. |
| `MdiTab` | `Dispose()` | `MdiTab.razor.cs` | Existing lifecycle method; now idempotent/null-safe. |
| `MdiTabList` | `TabChanged : EventCallback<IMdiTab?>` | `MdiTabList.razor.cs` | Existing selection callback; preserve. |
| `MdiTabList` | `Class : string?` | `MdiTabList.razor.cs` | Existing optional class; preserve default. |
| `MdiTabList` | `EmptyContent : RenderFragment?` | `MdiTabList.razor.cs` | Existing empty-state slot; preserve. |
| `MdiTabList` | `Reorderable : bool = false` | `MdiTabList.razor.cs` | #540 additive opt-in; default preserves legacy order. |
| `MdiTabList` | `TabOrder : IReadOnlyList<string>?` | `MdiTabList.razor.cs` | #540 controlled stable-ID ordering; null retains local session order. |
| `MdiTabList` | `TabOrderChanged : EventCallback<IReadOnlyList<string>>` | `MdiTabList.razor.cs` | #540 emits immutable ID snapshot after successful move; host owns persistence. |
| `MdiTabList` | `Add(IMdiTab)`, `Remove(IMdiTab)`, `CloseTab(IMdiTab)` | `MdiTabList.razor.cs` | Existing public methods; preserve signatures and correlate by document ID. |
| `MdiTabList` | `DisposeAsync()` | `MdiTabList.razor.cs` | Existing lifecycle method; detach notifications and deactivate active document. |
| `MdiTabToolbarItem` | `Document : IMdiDocument?` | `MdiTabToolbarItem.razor.cs` | Existing document toolbar projection; preserve. |
| `MdiTabToolbarItem` | `DisposeAsync()` | `MdiTabToolbarItem.razor.cs` | Existing lifecycle method; now idempotent and dispatcher-safe. |

## Public abstractions and support types

| Type | Public contract | Source |
|---|---|---|
| `IMdiTab` | `TabId`, `Document` | `Abstractions/IMdiTab.cs` |
| `IMdiDocument` | `CommandManager`, `Title`, `Icon`, `Items`, `HasChanges`, `OnActivated()`, `OnDeactivated()` | `Abstractions/IMdiDocument.cs` |
| `IMdiService` | `OpenDocument<TComponent>(id, commandManager, parameters)`, `TabItemStateHasChanged()`, `CloseDocument(id)` | `Abstractions/IMdiService.cs` |
| `DocumentToolbarItem` | Abstract base type | `Abstractions/DocumentToolbarItem.cs` |
| `DocumentToolbarDivider` | Sealed divider item | `Abstractions/DocumentToolbarItem.cs` |
| `DocumentToolbarCommand` | Icon, async OnClick, optional Text/Tooltip, CanExecute | `Abstractions/DocumentToolbarItem.cs` |
| `OpenDocumentEventArgs` | ComponentType, Id, CommandManager, Parameters | `Services/Events/OpenDocumentEventArgs.cs` |
| `CloseDocumentEventArgs` | Id | `Services/Events/CloseDocumentEventArgs.cs` |

`MdiService` is the built-in internal implementation registered by `AddBluentUtilities()`. `IMdiServiceEvents` is a new **internal-only** interface that exposes its three notification events to the UI components; it adds no public extension contract or CLR API. `MdiTabIdentity` is an internal record keyed by `TabId` and is used only as the existing `Tab.Data` value so a duplicated Overflow menu presentation can locate the corresponding primary tab without colliding with consumer-owned data values.

## Issue #541 — MdiTabToolbarItem projection refinement

`MdiTabToolbarItem` keeps the exact public `Document : IMdiDocument?` parameter and existing `DisposeAsync()` contract. #541 adds no public CLR member. The private command projection derives the shared `ToolbarButton.MenuLabel` from visible command `Text`, falling back to `Tooltip` when `Text` is null/blank. The shared ToolbarButton uses that value for icon-only primary accessible naming and the More-menu `MenuItem.Title`; Tooltip remains independently supplied to the shared Tooltip behavior. The implementation and focused regression coverage are recorded in `MDITABTOOLBARITEM-API-ASSET-INVENTORY.md` and `docs/v3/quality/evidence/issue-541/README.md`.

## Localization resources

| Resource | Purpose |
|---|---|
| `Resources/MdiTabResources.resx` | English opening placeholder, named close action and #540 reorder labels/status. |
| `Resources/MdiTabResources.fa-IR.resx` | Persian opening placeholder, named close action and #540 reorder labels/status. |
| `Resources/MdiTabResources.cs` | Typed resource marker for `IStringLocalizer`. |

## Internal implementation assets

| Asset | Responsibility |
|---|---|
| `MdiTab/MdiTab.razor(.cs)` | Shared Tab composition, dynamic document rendering, dirty title, close action, command event subscription and disposal. |
| `MdiTab/MdiTabList.razor(.cs)` | Service event subscription, open-document collection, ID-based tab correlation, selection/activation and close transitions. |
| `MdiTab/MdiTabOrder.cs` | Pure internal ordering helper: requested TabId ranks, duplicate/unknown ID handling and opening-sequence fallback. |
| `MdiTab/MdiTabList.razor.css` | Scoped reorder action layout and theme-safe native-button focus treatment. |
| `src/Bluent.UI/Components/TabListComponent/TabList.razor.cs` | Internal ReorderItemsByData synchronizes registered Tab and TabListTabItem sequences; no public TabList API. |
| `MdiTab/MdiTabToolbarItem.razor(.cs)` | Document toolbar projection; service notification subscription is established once, manager subscription tracks its exact instance, and both detach on disposal/replacement. |
| `Services/IMdiServiceEvents.cs` | Internal event contract implemented by built-in MdiService. |
| `MdiTab/MdiTabIdentity.cs` | Internal, `TabId`-based selection key shared semantically by the primary tab and its duplicated More-menu render. |
| `src/Bluent.UI/Components/TabListComponent/TabListTabItem.razor` | Shared tab/action sibling structure when Actions is supplied. |
| `src/Bluent.UI/Components/TabListComponent/TabList.razor.cs` / `Tab.cs` | Internal stable-data lookup to map a More-menu clone back to its primary tab; no new public API. |
| `src/Bluent.UI/Styles/Components/_tab-list.scss` | Composite tab/action item layout, selection and focus styling. |
| `src/Bluent.UI.Scripts/src/TabList/TabListKeyboard.ts` | Roving-tab discovery for wrapped items and focus restoration when a focused close action is removed. |
| `src/Bluent.UI.Scripts/src/Overflow/Overflow.ts` | Existing shared overflow measuring/moving behavior; composite wrapper remains one direct strip item. |
| `src/Bluent.UI.Demo.Pages/Pages/Mdi/` | Multi-document sample with reopen-by-ID, new documents, service close, undo/redo and per-document commands. |
| `tests/RegexSampleGeneratorTest/MdiTabRenderSemanticsTests.cs` | Parameter-copy and no-parent disposal regressions. |
| `tests/RegexSampleGeneratorTest/TabListRenderSemanticsTests.cs` | Interactive Actions sibling regression alongside existing TabList semantics. |

## External dependencies and exclusions

No new NuGet or npm package, public JS interop API, public theme token, MDI-specific keyboard engine, document storage provider, route synchronization or persistence layer is introduced. #540 adds only the three MdiTabList parameters; shared TabList gains internal friend-assembly coordination, not public API. Existing `Bluent.UI`, Blazor, shared TabList, Overflow, Popover, MenuList, Button, CommandManager and application document component contracts remain the dependencies/owners.
