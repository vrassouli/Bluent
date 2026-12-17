# TabList and Tab — v3 implementation record (#465)

> **Development-only, unreleased v3 task branch.** This record describes the implementation on `v3/issue-465-tablist`, targeting `bluent-v3`. It does not change the 2.x consumer API or imply a stable NuGet release. The existing [2.x TabList reference](../../components/tab-list.md) remains authoritative for released consumers.

## Identity and maturity

| Field | Value |
| --- | --- |
| Family / issue | TabList and Tab / [#465](https://github.com/vrassouli/Bluent/issues/465) |
| Parent / sequence | Epic #416 / Interactive Components / 38 of 66 |
| Task branch / target | `v3/issue-465-tablist` → `bluent-v3` |
| Package / namespace | `Bluent.UI` / `Bluent.UI.Components` |
| Source | `src/Bluent.UI/Components/TabListComponent/` and `src/Bluent.UI/Components/OverflowComponent/` |
| Styles | `src/Bluent.UI/Styles/Components/_tab-list.scss`, `_overflow.scss` |
| JS module | `src/Bluent.UI.Scripts/src/TabList/TabListKeyboard.ts`, shared `Overflow.ts` |
| Showcase | `/components/tablists`, `src/Bluent.UI.Demo.Pages/Pages/Components/TabLists.razor` |
| Design maturity | AI-reviewed design decision: approved with documented Fluent 2 / WAI-ARIA adaptations (2026-12-10); not a human designer signature |

## Design provenance and decision boundary

Editable owned Penpot file: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.

Page `de793d21-d0c9-803a-8008-d6b84869ec73` contains these editable boards:

- Contract / anatomy / keyboard: `de793d21-d0c9-803a-8008-d6b84c075870`
- Light / LTR / appearances / sizes: `a447c3e1-4964-807c-8009-120557ec24a6`
- Dark / RTL / vertical: `a447c3e1-4964-807c-8009-1205591dbf13`
- Responsive / overflow / Href: `a447c3e1-4964-807c-8009-12055a5e2234`

Saved Penpot version: **TabList #465 · implementation-aligned design proposal · 2026-12-09 · DRAFT NOT APPROVED** (file revision 1123). These editable boards were reviewed against Fluent 2 TabList guidance and the WAI-ARIA Tabs/Menu Button patterns. The delegated AI decision is **AI REVIEWED · APPROVED WITH ADAPTATIONS** (see [the design review record](../design/TABLIST-FLUENT-2-DESIGN-REVIEW.md)). The saved Penpot revision 1123 predates this decision and still carries its historical `DRAFT NOT APPROVED` title; it must not be mistaken for an independent human designer signature. This AI review does not certify pixel-diff parity or spoken assistive-technology behavior.

## Source-backed public API

`TabList` derives from `Overflow` and inherits `ChildContent` and `Orientation` in addition to the base component attributes/Tooltip lifecycle. Its direct parameters remain:

| Parameter | Type | Default | Contract |
| --- | --- | --- | --- |
| `Appearance` | `TabListAppearance` | `Transparent` | `Transparent` or `Subtle` tab appearance. |
| `Size` | `TabListSize` | `Medium` | Existing `Small`, `Medium`, `Large` size variants. |
| `SelectedIndex` | `int` | first registered tab unless explicitly supplied | Selected tab index; supports `@bind-SelectedIndex`. Explicit `-1` means no selected tab. |
| `SelectedIndexChanged` | `EventCallback<int>` | empty | Notifies the consumer when selection changes. |
| `OnTabAdded` | `EventCallback<int>` | empty | Notifies with the registration index for a public `Tab`. |
| `EmptyContent` | `RenderFragment?` | `null` | Content shown when no concrete tab item is registered. |

`Tab` remains the public child component. Its direct parameters are `Text`, `MenuLabel`, `Icon`, `Href`, `Match`, `Data`, `DeferredLoading`, `OnClick`, `Orientation`, `ChildContent`, and `Actions`. No new public TabList or Tab parameter is introduced by this work. The complete inherited surface remains source-owned; see `TabList.razor(.cs)`, `Tab.cs`, `TabListTabItem.razor(.cs)`, `Overflow.razor(.cs)` and `BluentUiComponentBase.cs`.

## Two distinct composition contracts

### Panel tabs

A panel TabList is a set of `Tab` children without `Href`. It uses a single `role="tablist"` on the visible-item container. Visible panel buttons receive `role="tab"`, `aria-selected`, and roving `tabindex`. When a tab has `ChildContent`, its `aria-controls` points to a stable panel id and its panel receives `role="tabpanel"` plus `aria-labelledby`. The scoped runtime synchronizes panel tab stops: a visible panel gets `tabindex=0` only when it has no sequentially focusable descendants; when it contains controls or links, the panel uses `tabindex=-1` and normal Tab order enters the first focusable descendant directly. Hidden panels use `tabindex=-1` and remain hidden. The observer also handles dynamic panel-content changes. `DeferredLoading` delays mounting that panel content until selected; it does not change selection or keyboard behavior.

- Arrow keys move focus only; they do not activate/select. Enter/Space use the native button activation path to commit selection. Pointer activation also selects.
- Horizontal ArrowLeft/ArrowRight follow visual order and reverse in RTL. Vertical lists use ArrowUp/ArrowDown. Home/End reach the first/last enabled visible tab; navigation wraps and skips disabled/hidden overflow items.
- Tab/Shift+Tab leave the composite using normal browser focus order. When focus re-enters, the selected visible tab (or first enabled visible tab when selection is outside the visible range) is restored as the roving tab stop.
- Manual activation is intentional: it avoids eager mounting/loading of `DeferredLoading` panels while the user is only exploring tab focus.
- The scoped keyboard listener and panel-tab-stop observer attach to the TabList host and are disposed with its component. They do not add a competing document-level listener or own the popup lifecycle.

If a tab has no `ChildContent`, it remains selectable but has no `aria-controls` relationship or empty `tabpanel` wrapper. If there are multiple panels, each relationship is stable for the lifetime of the tab item.

### Href navigation

A Tab with `Href` is route navigation, not a panel tab. Its visible element remains a native anchor; an active route uses `aria-current="page"`. It does not receive tab/tabpanel roles, panel `aria-selected`, or panel roving focus. When `Text` is empty, `MenuLabel` supplies the anchor's `aria-label` (unless the consumer supplies an explicit `aria-label`) while remaining the visible overflow-menu title; it is not rendered as extra visible text in the primary strip. A route anchor with neither `Text` nor an accessible-name attribute/`MenuLabel` remains the consumer's responsibility. Do not mix route links into a panel tablist; use a distinct TabList for route navigation.

### Overflow ownership

The shared `Overflow` infrastructure still owns measurement, trigger, Popover surface, MenuList, dismissal and focus return. Its icon-only trigger uses a contextual `aria-label` (`More tabs` for TabList), `aria-haspopup="menu"` and Popover-managed `aria-expanded`; Tooltip is intentionally omitted on this same trigger because Tooltip registers a competing Popover. The TabList-only `.overflow-items` wrapper is an opt-in measurement container; other Overflow-based components retain their existing DOM shape. A visible tab that moves into the overflow menu is represented by `MenuItem` semantics, not a second `role="tab"`. Selecting an overflow item delegates close/focus behavior to the existing shared Popover implementation. No second popup or focus-restoration engine is introduced.

## Fluent 2 mapping and deliberate Bluent behavior

The design follows the Fluent 2 tab visual language (transparent/subtle appearances, selected indicator, orientation, sizes, hover/pressed/disabled/focus-visible states). Bluent retains its existing `Tab`, `Href`, `MenuLabel`, deferred-loading and Overflow composition APIs. The panel activation model is explicitly manual due to deferred content; route anchors and overflow MenuItems keep their native navigation/menu semantics rather than being forced into the panel pattern. This is a deliberate semantics boundary, not a claim of one-to-one React or Web Components API identity.

References: [Fluent 2](https://fluent2.microsoft.design/), [WAI-ARIA APG Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), [Fluent UI React Tabs spec](https://github.com/microsoft/fluentui/blob/master/packages/react-components/react-tabs/library/docs/Spec.md).

## Verification ledger

| Claim | Current evidence | Boundary |
| --- | --- | --- |
| Source/API | Source audit of TabList, Tab, TabListTabItem, Overflow and shared bases; focused public-parameter regression test | Does not establish visual or runtime parity. |
| Renderer semantics | `TabListRenderSemanticsTests.cs` covers panel roles/IDREFs, roving tabIndex, orientation, deferred panels, disabled items, native Href anchors and icon-only `MenuLabel` accessible naming | HtmlRenderer does not execute browser keyboard listeners or layout. |
| Library build | Release build passed with warnings-as-errors | Build success is not browser acceptance. |
| JS bundle / Sass | Webpack ESM + global bundles and component Sass compiled | Browser probe separately exercises resize/overflow geometry and focus. |
| Real browser | Chrome / actual Blazor WebAssembly page: **35/35 assertions passed**. Shared Menu Runtime: Chrome Server and WASM **40/40 each**; MenuList consumer: Chrome Server and WASM **24/24 each**. Reports and PNG captures are in [`quality/evidence/issue-465/`](../quality/evidence/issue-465/README.md). | The TabList-specific probe is a local Debug WASM host using root base path. Shared Server probes are regression evidence, not full TabList Server acceptance. Dark/forced-colors are browser emulation, not OS-level checks; Edge TabList and spoken AT are not certified. |
| Native OS / spoken AT | Windows 11 Pro build 28000 / Edge 158.0.4370.61: native High Contrast Black 35/35 and White 35/35 (no DevTools forced-colors emulation); NVDA 2026.3.2 speech events captured during actual Windows UI Automation of TabList and overflow selection. | The host has no audio output device, so audible playback is not verified; Narrator and VoiceOver were not tested. |
| Design acceptance | Delegated AI design/API review is recorded as **AI REVIEWED · APPROVED WITH ADAPTATIONS** in the design decision record. | Penpot revision 1123 remains `DRAFT NOT APPROVED` and was not updated in this run; this is not an independent human designer signature or pixel-diff acceptance. |

## Migration and compatibility

The public parameters and component signatures are preserved. The rendered panel-tab DOM gains explicit ARIA roles/relationships and keyboard focus management; Href-only lists preserve anchor navigation and gain an `aria-current` marker. No new public parameter, enum, service, package or global design token is introduced. Existing released 2.x documentation, CSS assets and packages are unchanged. The implementation remains unreleased until the v3 task PR is reviewed and merged into `bluent-v3`.

## 2026-12-10 native accessibility verification update

The current task head `4916d47db38cfeff0d920270318929b3072ebdd5` was also exercised on Windows 11 Pro build 28000 with Edge 158.0.4370.61. Native Windows High Contrast Black and White each passed 35/35 assertions with no DevTools forced-colors emulation; the operating-system state was restored and read back after each run. See the detailed JSON reports and paired PNGs under `docs/v3/quality/evidence/issue-465/`.

Live NVDA 2026.3.2 speech-engine output was captured during native Windows UI Automation of the TabList and its Overflow menu. The transcript confirms tab-group and item names, ordinal positions/selected state, `More tabs` as a menu button, the popup `menu`, and selection of the hidden `Conditions` tab. This verifies NVDA speech generation and emitted announcements; the test host had no audio output device, so physical audible playback is not claimed. The exact procedure and boundaries are recorded in the evidence README and `windows-edge-nvda-tablist-report.json`.


The declarative child item has its own [Tab child component reference](tab.md); TabList remains the owner of collection selection, keyboard/ARIA and overflow.
