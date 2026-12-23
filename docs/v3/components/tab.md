# Tab — Bluent v3 component reference

> **Integrated into `bluent-v3` via PR #689 · unreleased.** Issue #523 is closed. This is the independently documented child-item contract for the TabList family. Released consumers must continue using the existing 2.x TabList reference.

## Related issues and inherited guarantees

- [#411](https://github.com/vrassouli/Bluent/issues/411) recorded the shared TabList/Tab keyboard and ARIA gap. It was addressed by [#465](https://github.com/vrassouli/Bluent/issues/465), merged in [PR #615](https://github.com/vrassouli/Bluent/pull/615). The child task validates that integration and must not reimplement its keyboard/focus engine.
- #465 owns the shared Transparent/Subtle appearances and Small/Medium/Large sizes, responsive overflow, RTL keyboard behavior, focus and forced-colors outline. These are family-level settings inherited by Tab, not new parameters on Tab.

## Purpose and ownership

Tab is the declarative child item rendered inside TabList. It describes one panel tab or one route-navigation link, optional panel content, and optional item-local actions. It is independently documented and designed, but it is **not a standalone widget** and must be nested in TabList.

| Owner | Responsibility |
|---|---|
| TabList | Collection registration, selected index, tablist semantics, panel relationships, keyboard/focus model, disabled-item skipping, overflow measurement and More menu. |
| Tab / TabListTabItem | Child item declaration, label/icon/data, native button vs anchor rendering, optional panel fragment, deferred panel creation, item-local callback and sibling Actions slot. |
| Consumer | Parent selected state, route destinations, panel content, accessible names, business actions and application persistence. |

Do not add a second keyboard manager, focus manager, selection model, panel ID generator or overflow implementation to Tab. Those belong to TabList and its rendered child.

## Public API

Namespace: `Bluent.UI.Components`.

### Direct parameters

| Parameter | Type | Default / contract |
|---|---|---|
| Text | string | Visible tab text; may be empty for icon-only content. |
| MenuLabel | string? | Accessible/overflow title when needed; it does not become the visible strip text. |
| Icon | IconDefinition? | Optional decorative leading icon; it does not create an accessible name. |
| Href | string? | Switches the item to native route navigation. Do not mix Href links and panel tabs in the same TabList. |
| Match | NavLinkMatch | Route match behavior used with Href. |
| Data | object? | Consumer-owned data forwarded to the TabList registration record. |
| DeferredLoading | bool | Defers ChildContent creation until this panel is first selected. |
| OnClick | EventCallback | Item click callback, reported through the parent-managed item. |
| Orientation | Orientation | Horizontal by default; controls the child item's visual orientation. TabList owns composite keyboard orientation. |
| ChildContent | RenderFragment? | Optional panel fragment. Without Href, a panel relationship is generated only when content exists. |
| Actions | RenderFragment? | Optional sibling actions rendered beside, not inside, the native tab button/anchor. |

### Inherited parameters

Tab inherits the common Bluent component identity, CSS and unmatched HTML attributes, plus Tooltip configuration/lifecycle, from the shared component base. These are not additional Tab-specific selection, keyboard or panel parameters.

The current source has no direct `Disabled`, `Selected`, `Active`, `TabIndex` or `Label` parameter. Use the native unmatched `disabled` attribute; TabList handles exclusion from its roving tab sequence.

### Basic panel composition

~~~razor
@using Bluent.UI.Components

<TabList aria-label="Workspace sections" @bind-SelectedIndex="_selectedTab">
    <Tab Text="Overview">
        <ChildContent>
            <p>Workspace summary.</p>
        </ChildContent>
    </Tab>
    <Tab Text="Activity">
        <ChildContent>
            <p>Recent activity.</p>
        </ChildContent>
    </Tab>
</TabList>
~~~

The selected index belongs to TabList. Tab does not expose an independent selected-state binding.

### Actions slot

~~~razor
<Tab Text="Documents">
    <ChildContent>
        <p>Shared documents.</p>
    </ChildContent>
    <Actions>
        <Button Text="Download" OnClick="DownloadDocuments" />
    </Actions>
</Tab>
~~~

Actions render as a sibling of the tab button/anchor. Never place an interactive Button or Link inside the native tab button.

### Route navigation

~~~razor
<TabList Orientation="Orientation.Vertical" aria-label="Workspace navigation">
    <Tab Text="Overview" Href="/workspace" Match="NavLinkMatch.All" />
    <Tab Text="Reports" Href="/reports" />
</TabList>
~~~

A route Tab renders a native anchor and retains route-current semantics. It is not a panel tab: it does not use `role=tab`, `aria-selected` or a tabpanel relationship. Keep navigation links in a separate TabList from panel tabs.

### Icon-only tabs

~~~razor
<Tab Text="" MenuLabel="Home" Icon="@FluentIcons.Home" aria-label="Home" />
~~~

The icon is decorative. When Text is empty, provide an accessible name with `MenuLabel` or `aria-label`. MenuLabel also supplies the overflow title. Do not rely on an icon glyph or Tooltip alone for the control's accessible name.

Brand accent is inherited from the host theme, not a Tab or TabList appearance. The selected underline uses the semantic token --colorCompoundBrandStroke and the selected/hover icon uses --colorNeutralForeground2BrandSelected. Default, Excel, PowerApps and Teams provide distinct Light/Dark token values; Tab does not expose a brand parameter.

## Rendered semantics

- Panel items use native buttons with `role=tab`; TabList supplies selected state, roving tabindex and panel ID relationships.
- A panel relationship is emitted only when ChildContent exists; an empty item does not produce a dangling `aria-controls` or empty tabpanel.
- When Href is supplied, preserve the native anchor and `aria-current`; the navigation list is not a panel tablist.
- Actions remain an adjacent sibling control region, not an interactive descendant of the button/anchor.
- `disabled` is an unmatched native HTML attribute. TabList excludes disabled items from composite keyboard navigation and activation.
- Safe consumer attributes such as `aria-label` and `data-*` are forwarded through the inherited attribute dictionary. Structural state and parent-owned roles are not independently controlled by Tab.

## Interaction and lifecycle ownership

| Capability | Contract |
|---|---|
| Selection | TabList owns SelectedIndex / SelectedIndexChanged and activation. |
| Keyboard | TabList owns Arrow, Home, End and activation behavior. Tab adds no independent key listener. |
| Focus | TabList owns roving tabindex and focus movement; normal Tab / Shift+Tab is not trapped by Tab. |
| Overflow | Shared Overflow and TabList own measurement and the More menu; Tab is registered as an item. |
| Deferred content | DeferredLoading delays panel fragment creation until selection; parent activation policy remains authoritative. |
| Navigation | Href uses native anchor navigation and NavLinkMatch. |
| Actions | The caller owns action names and behavior; action controls are sibling elements. |
| Registration | Tab registers with the cascading TabList and is removed with its lifecycle. Do not cache a separate parent reference or global handler. |

## Visual and accessibility contract

- Appearance and size belong to TabList: `TabListAppearance.Transparent` / `Subtle`, and `TabListSize.Small` / `Medium` / `Large`. Tab has no independent appearance or density parameter.
- Brand is inherited from the active theme, not a Tab or TabList appearance. The selected indicator uses `--colorCompoundBrandStroke` and the selected/hover icon uses `--colorNeutralForeground2BrandSelected`; switching Default, Excel, PowerApps, Teams or another host palette updates these semantic tokens without changing Tab's API.
- Selected, hover, pressed, focus-visible and disabled states are styled by the shared TabList family.
- The focus treatment must remain distinguishable from selection; focus alone does not activate a panel.
- Logical layout follows the host direction; TabList owns RTL-aware keyboard movement.
- Dark theme, narrow overflow, RTL and forced-colors intent use shared family styles. Browser-emulated forced-colors does not certify native OS contrast support.
- Reduced-motion disables the TabList underline/hover movement animation while retaining the selected indicator and focus outline. State and selection never depend on animation.
- For icon-only items use MenuLabel or aria-label. For action controls, provide their own accessible names.

## Demo, tests and design evidence

- Dedicated showcase: `/components/tabs`, `src/Bluent.UI.Demo.Pages/Pages/Components/Tabs.razor` and `TabShowcase.razor`.
- Parent composite showcase: `/components/tablists`.
- Renderer/API tests: `tests/RegexSampleGeneratorTest/TabContractTests.cs` and `TabListRenderSemanticsTests.cs`.
- Parent design/API reference: [TabList contract](../design/TABLIST-DESIGN-AND-API-CONTRACT.md).
- Tab-specific design/API contract: [TAB design contract](../design/TAB-DESIGN-AND-API-CONTRACT.md).
- Source/API/asset inventory: [TAB API inventory](../design/TAB-API-ASSET-INVENTORY.md).
- Migration: [migration impact ledger](../design/MIGRATION-IMPACT-LEDGER.md), M94.
- Retained evidence: [Issue #523 evidence](../quality/evidence/issue-523/README.md).
- Owned Penpot file **Bluent v3 Design System**, page 113, board IDs and design notes are recorded in the design contract.

This child task clarifies and independently demonstrates the existing Tab API; it does not introduce a new selection model or replace TabList behavior. The v3 work is unreleased; the current 2.x source and consumer documentation remain authoritative for released packages.
