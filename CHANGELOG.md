# Changelog

All notable changes to Bluent will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and releases follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html) as described in [RELEASING.md](RELEASING.md).

## [Unreleased]

### Added

- None.

### Changed

- None.

### Deprecated

- None.

### Removed

- None.

### Fixed

- None.

### Security

- None.

## [3.0.0] - 2026-12-30

> This major release targets .NET 10. Check NuGet for package availability. All five packages (Bluent.UI.Core, Bluent.UI, Bluent.UI.Charts, Bluent.UI.Diagrams, Bluent.UI.Utilities) use 3.0.0. Existing 2.x packages remain available. No blanket WCAG, physical touch, all-platform spoken screen-reader or pixel-diff certification is claimed.

### Added

- Opt-in Fluent-inspired v3 token foundation, accessible focus and theme behavior, RTL and Persian localization including Jalali Calendar.
- ContextMenu with native contextmenu invocation and cancellable touch long press (#768).
- Floating DockContainer auto-focus and light-dismiss (#774); BreadcrumbItem OnClick callback (#765).
- Canonical v3 component references, runnable demos and migration evidence.

### Changed

- Refreshed form, navigation, feedback, overlay, layout, chart, diagram and utility components.
- Unified DataGrid virtualization with sticky frozen columns; true workspace-level floating dock overlays preserve center geometry (#769).
- **Breaking:** Switch no longer inherits Checkbox; its label-position enum is SwitchLabelPosition, and inherited UncheckedLabel, IndeterminateLabel, Circular and Size parameters are removed. Consult the [migration guide](docs/v3/migration/2x-to-3x.md) and [migration impact ledger](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) for all documented API, behavior and CSS/DOM changes.
- Existing legacy aliases such as Avatar.InitialsSeperator and DataGridColumn.Freezed remain supported; prefer InitialsSeparator and Frozen respectively.

### Fixed

- Deferred Popover hide interop prevents WebAssembly heap-lock re-entry when closing a DockPanel with an active Tooltip; stale callbacks are cancelled on reopen/destroy/dispose (#778).
- Corrected MDI/TabList overflow and scrolling, frozen-header alignment, compact navigation, RTL icon alignment, DateField trigger sizing and Slider decimal display (beta.2–beta.8).

### Security

- Remediated ten known npm build-tool dependency advisories without forced upgrades and rebuilt shipped bundles (#779).

## [3.0.0-beta.8] - 2026-12-27

> **Prerelease (eta).** Incremental Bluent v3 prerelease on luent-v3, targeting .NET 10. This is not a stable 3.0.0 release.

### Changed

- **DockContainer & Floating Panels (#774):** Added automatic focus into newly opened floating DockContainer panels (DisplayMode.Floating) and automatic light-dismiss when clicking or moving focus outside the floating panel or pressing Escape, while ignoring clicks on the associated DockBar toggle triggers and keeping floating popovers/menus inside the panel interactive. Added the DockContainer.DismissOnOutsideInteraction parameter (default 	rue), hardened DomHelper pointer callback disposal for DockContainer, and added an interactive floating auto-dismiss toggle to /components/dock-panels.
- **Synchronized NuGet packages:** All five public packages are released together at 3.0.0-beta.8:

| Package ID | Version |
| --- | --- |
| Bluent.UI.Core | 3.0.0-beta.8 |
| Bluent.UI | 3.0.0-beta.8 |
| Bluent.UI.Charts | 3.0.0-beta.8 |
| Bluent.UI.Diagrams | 3.0.0-beta.8 |
| Bluent.UI.Utilities | 3.0.0-beta.8 |

- **Known validation limits:** Forced-colors and reduced-motion checks are browser emulations; native OS contrast, spoken screen-reader acceptance, pixel-diff certification, and independent human designer sign-off are not claimed.

## [3.0.0-beta.7] - 2026-12-26

> **Prerelease (eta).** Incremental Bluent v3 prerelease on luent-v3, targeting .NET 10. This is not a stable 3.0.0 release.

### Changed

- **SplitPanel & DockPanel (#769):** Implemented true workspace-level floating overlay architecture for DockContainer (DisplayMode.Floating). Floating panels are detached from normal SplitPanelContainer CSS Grid track sizing so switching between Pinned and Floating preserves Center geometry without shrinking or shifting neighboring tracks. Added independent floating vs. pinned sizing and resize memory across all four logical edges (Start, End, Top, Bottom), RTL/LTR logical positioning, deterministic multi-overlay stacking without pointer interception outside visible panel surfaces, clean lifecycle/disposal and DockName switching, and updated canonical v3 docs, design contract, and interactive demos.
- **Synchronized NuGet packages:** All five public packages are released together at 3.0.0-beta.7:

| Package ID | Version |
| --- | --- |
| Bluent.UI.Core | 3.0.0-beta.7 |
| Bluent.UI | 3.0.0-beta.7 |
| Bluent.UI.Charts | 3.0.0-beta.7 |
| Bluent.UI.Diagrams | 3.0.0-beta.7 |
| Bluent.UI.Utilities | 3.0.0-beta.7 |

- **Known validation limits:** Forced-colors and reduced-motion checks are browser emulations; native OS contrast, spoken screen-reader acceptance, pixel-diff certification, and independent human designer sign-off are not claimed.

## [3.0.0-beta.6] - 2026-12-26

> **Prerelease (`beta`).** Incremental Bluent v3 prerelease on `bluent-v3`, targeting `.NET 10`. This is not a stable 3.0.0 release.

### Added

- **ContextMenu (#768):** Added the public `Bluent.UI.Components.ContextMenu` API with native `contextmenu` invocation for mouse/keyboard and a cancellable long-press fallback for touch. It composes the existing Popover/MenuList infrastructure, preserves browser-owned form/contenteditable context menus, and supports nested menus, focus restoration, RTL, Light/Dark themes, viewport collision handling, and dynamic child content. The showcase is available at `/components/context-menus`.
- **Synchronized NuGet packages:** All five public packages are released together at `3.0.0-beta.6`:

| Package ID | Version |
| --- | --- |
| `Bluent.UI.Core` | `3.0.0-beta.6` |
| `Bluent.UI` | `3.0.0-beta.6` |
| `Bluent.UI.Charts` | `3.0.0-beta.6` |
| `Bluent.UI.Diagrams` | `3.0.0-beta.6` |
| `Bluent.UI.Utilities` | `3.0.0-beta.6` |

- **Known validation limits:** Touch behavior was exercised with synthetic Pointer Events and an emulated mobile viewport, not physical touch hardware. Forced-colors/reduced-motion checks are browser emulations; native OS contrast, spoken screen-reader acceptance, pixel-diff certification, and independent human designer sign-off are not claimed.

## [3.0.0-beta.5] - 2026-12-26

> **Prerelease (`beta`).** Patch prerelease on `bluent-v3` targeting `.NET 10` with synchronized packages (`Bluent.UI.Core`, `Bluent.UI`, `Bluent.UI.Charts`, `Bluent.UI.Diagrams`, `Bluent.UI.Utilities`).

### Changed

- **MdiTabList (#766):** Placed `.mdi-tab-order-actions` inline at the trailing edge of the tab list header row (reserving trailing padding when visible so tabs and overflow buttons never overlap), replaced the text-labeled reorder buttons with compact icon-only `FluentIcons.TriangleLeft` / `FluentIcons.TriangleRight` buttons (mirrored in RTL, with localized `aria-label` and `title`), and removed the unnecessary reorder status announcement span.
## [3.0.0-beta.4] - 2026-12-26

> **Prerelease (`beta`).** Patch prerelease on `bluent-v3` targeting `.NET 10` with synchronized packages (`Bluent.UI.Core`, `Bluent.UI`, `Bluent.UI.Charts`, `Bluent.UI.Diagrams`, `Bluent.UI.Utilities`).

### Fixed

- **MdiTabList (#763):** Fixed the invalid `::deep(.bui-tab-list)` selector in `MdiTabList.razor.css` to `.bui-mdi-tab-list ::deep .bui-tab-list`, added `flex: 0 0 auto;` to `.mdi-tab-order-actions`, and included `.bui-mdi-tab-list` flex-column height constraints in `bluent.ui.components.min.css` so inner tab content scrolls inside height-constrained flex layouts without requiring host-app overrides or `{AssemblyName}.styles.css`.
## [3.0.0-beta.3] - 2026-12-25

> **Prerelease (eta).** Patch prerelease on luent-v3 targeting .NET 10 with synchronized packages (Bluent.UI.Core, Bluent.UI, Bluent.UI.Charts, Bluent.UI.Diagrams, Bluent.UI.Utilities).

### Fixed

- **TabList & MdiTab (#760):** Added min-block-size: 0 and min-inline-size: 0 to .bui-tab-list, .bui-tab-list > .panels, and .bui-tab-list > .panels > .tab-panel so tall content scrolls properly inside height-constrained flex layouts.
- **DockContainer & SplitPanel (#761):** Collapsed empty DockContainer regions in SplitPanelContainer by ignoring *MinSize/*MaxSize bounds and disabling resizers while no panel is active, restoring configured bounds and resizability when a panel is activated.

## [3.0.0-beta.2] - 2026-12-25

> **Prerelease (`beta`).** Patch prerelease on `bluent-v3` targeting `.NET 10` with synchronized packages (`Bluent.UI.Core`, `Bluent.UI`, `Bluent.UI.Charts`, `Bluent.UI.Diagrams`, `Bluent.UI.Utilities`).

### Fixed

- **DateField (#750, #754):** Aligned the calendar trigger height with `.bui-field` size variants (`small`, `medium`, `large`).
- **NavList (#751, #755):** Prevented compact mode labels from wrapping vertically.
- **ActionCard (#752, #756):** Mirrored `.nav-icon` horizontally (`transform: scaleX(-1)`) in RTL mode (`.rtl` and `[dir="rtl"]`).
- **Slider & RangeSlider (`decimal`) (#753, #757):** Normalized trailing decimal scale zeros during pointer drag and formatting so `Value`, `aria-valuenow`, and `<output class="value">` emit clean numbers without layout bloat.

## [3.0.0-beta.1] - 2026-12-25

> **Prerelease (`beta`).** First public Bluent v3 prerelease targeting `.NET 10`, cut from the isolated `bluent-v3` integration branch. Existing 2.x consumers (`2.1.2` on `Dev`) remain unaffected unless explicitly opting into prerelease packages.
>
> - **Synchronized packages (`3.0.0-beta.1`):** `Bluent.UI.Core`, `Bluent.UI`, `Bluent.UI.Charts`, `Bluent.UI.Diagrams`, `Bluent.UI.Utilities`.
> - **Migration guide & breaking changes ledger:** [`docs/v3/migration/2x-to-3x.md`](docs/v3/migration/2x-to-3x.md) · [`docs/v3/design/MIGRATION-IMPACT-LEDGER.md`](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) · [`samples/Bluent.Migration/README.md`](samples/Bluent.Migration/README.md) (paired OrderDesk 2.1.2 → 3.x consumer proof).
> - **Release strategy & Go/No-Go policy:** [`docs/v3/RELEASE-STRATEGY.md`](docs/v3/RELEASE-STRATEGY.md).

### Highlights

- **Fluent 2 design language & opt-in token foundation:** Opt-in `[data-bui-v3-tokens]` foundation, 10 brand themes (Light/Dark), Focus Option A (`data-bui-v3-focus-mode`), forced-colors & reduced-motion support, and RTL/Persian (`fa-IR`) support including Jalali `Calendar` localization (#666).
- **Full component refresh across all 5 packages:** Updated inputs, navigation, overlays, data/layout (`DataGrid` unified virtualization + sticky frozen-header LTR/RTL fix #746), Charts, Diagrams, and Utilities with exhaustive demo routes (#421) and canonical v3 docs (#422).
- **Verified 2.x → 3.x consumer migration (#424):** Paired OrderDesk `PackageReference` specimen across WebAssembly and InteractiveServer, plus native Windows High Contrast Black & White, native OS reduced-motion, and NVDA 2026.3.2 + UIA verification.

### Bluent v3 development (unreleased; isolated to `bluent-v3`)
- DockContainer #662: explicitly use the semantic `--colorNeutralForeground1` foreground for the built-in header title while retaining the existing `--colorNeutralBackground2` surface. This restores Light/Dark contrast through theme-owned values and leaves custom `HeaderContent`, action controls, public APIs and released 2.x consumers unchanged.
- MenuDivider #526: render menu separators as decorative `aria-hidden` visuals, block structural/interactive attribute overrides, use logical RTL-safe layout and forced-colors system borders, and add a Persian RTL demo plus API/accessibility regression coverage. No direct public parameters or stable 2.x changes.
- Radio option #519: preserve typed Value/Label and inherited Bluent base contract; extend the child showcase and renderer/API regressions; fix hover/pressed indicator feedback across the full option caption and disabled indicator cursor. No new public parameter, token alias, JS asset or released 2.x change.
- MdiTab / MdiTabList #492: preserve the public MDI contract while hardening document selection/disposal, avoid mutating caller parameter dictionaries, localize the close-action name, and render tab actions as sibling controls within one overflow item. Adds an expanded multi-document demo and v3 design/docs/evidence; unreleased and isolated from 2.x.
- AppBusyIndicator #490: preserve legacy Style/SetBusy/SetIdeal APIs; add an accessible-name parameter and initial busy-state snapshot; harden reference-counted concurrent/reentrant notifications; add localized English/fa-IR naming and a focused interactive demo. Not released to v2.x.
### PropertyEditor (#483) - reflected object editing and undoable collections

- [Bluent.UI, v3 development] Preserve the six source-backed PropertyEditor parameters and the existing `PropertyEditorItem.IsSimpleType(Type)` CLR helper; review the additive `DisposeAsync` lifecycle member and seven helper-renderer properties in the compiled CLR baseline (140 component types / 854 properties / 203 methods across the DockPanel M70 + MediaQuery M71 + PropertyEditor M72 update). Correct nested `EditorRootObject` propagation and keep one root-owned `CommandManager.CommandExecuted` subscription. Generic collection add/remove and ordered IList reorder commands preserve item identity/index for Undo/Redo, support null entries and fail fast on external mutation. Existing Bluent field controls remain the input owners; public provider/type-registry customization points are exercised by the demo. Add categorized/flat/nested/RTL/80-item showcase plus a live imperative API section covering both `SetPropertyValue` and command-factory overloads, `Do`, and collection helpers. Canonical v3 docs, Penpot/API contract, API inventory, M72 migration and task Skill. Collection command tests: 19/19; focused HtmlRenderer/API tests: 8/8; compiled CLR inventory suite: 25/25; aggregate API ledger: 8/8; full Release solution: 713/713. Local Chrome/WebAssembly Debug interaction evidence: 34/34 including root cascade, polymorphic registry, imperative API, collection command/Undo/Redo, 80-item virtualization (9 visible 64px rows), keyboard focus, RTL, themes, mobile reflow and browser forced-colors emulation. Production InteractiveServer and native OS/screen-reader acceptance are not claimed. This is unreleased isolated v3 work; released 2.x sources, docs and packages are unchanged. See [PropertyEditor v3 reference](docs/v3/components/property-editor.md), [M72](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and [quality evidence](docs/v3/quality/evidence/issue-483/README.md).


### MediaQuery (#484) — reactive viewport breakpoint observer

- Preserve the existing `OnChange` and injected `DomHelper` public contract and all six breakpoint values while extending `OnChange` from an initial-only sample to distinct viewport breakpoint transitions. Browser listeners and JS/.NET references are disposed with the component; interop begins after interactive rendering so static prerender remains browser-independent.
- Keep MediaQuery non-visual: consumer content, semantics, keyboard/focus, data and loading/error/empty states remain consumer-owned. Add the `/components/media-queries` showcase, v3 reference/design/API inventory, task Skill and migration M70. Existing 2.x docs/packages are unchanged.
- Unreleased and isolated to the v3 task branch; real Chrome/Edge × WebAssembly/production InteractiveServer and exact-head CI remain verification gates.

### TileLayout (#481) — narrow-parent responsive sizing

- Keep the existing `ChildContent`, `CellMinWidth` and `CellGap` public contract and inherited Bluent component attributes. Correct the CSS Grid minimum track so a tile minimum larger than a narrow parent shrinks to the available inline size instead of overflowing that container. Preserve auto-fill wrapping, CSS-only rendering, native child semantics and host-owned loading/empty/error behavior.
- Add the dedicated `/components/tile-layouts` showcase, canonical v3 component/design/API/asset docs, task Skill and M69 migration record. No new component API, JavaScript, dependencies or virtualization is added.
- Unreleased v3 task-branch work only; released 2.x source/docs/packages and stable deployment are unchanged.


### SplitPanel (#480) — bounded regions, accessible splitters and RTL

- Add nullable pixel `*MinSize` bounds for all eight non-center regions, validate min/max configuration, and share one clamp contract across pointer drag, keyboard resizing and programmatic `SetSize`; an omitted maximum no longer caps a pane at its initial measured size.
- Give measured resizable regions named separator semantics, orientation/current-size metadata and keyboard resizing (1 px, Shift+Arrow 10 px, Home/End); logical Start/End resizing follows computed RTL direction. Add an element-scoped keyboard listener with disposal cleanup, 24 px interaction targets and a 2 px Fluent-neutral handle.
- Expand `/components/split-panels` with all regions, bounded workspaces, nested/fixed layouts, consumer-owned content states and RTL. Add canonical v3 docs, Penpot/API contract, asset inventory, task Skill, migration M67 and dedicated renderer/browser QA assets.
- Unreleased v3 task-branch work only; released 2.x source, documentation, packages and deployment are unchanged. Design review is AI-performed; native screen-reader speech and native Windows contrast are not claimed unless separately verified.


### DataPager (#476) â€” bounded navigation, callback ownership and URL semantics

- Preserve the existing 18 direct parameters while correcting parent-owned asynchronous callback navigation, local uncontrolled state and exact configurable URL query-key behavior. Preserve repeated unrelated query pairs and fragments; keep native anchors and native disabled boundary buttons.
- Bound page-number rendering to 1â€“100, normalize page positions, use wide arithmetic for extreme page counts, and expose a named navigation landmark with exactly one `aria-current="page"` plus localized icon-only names.
- Add the callback/URL/boundary/RTL/custom-label/custom-icon/zero-page/Int32-maximum showcase, canonical reference, Penpot design/API contract, task Skill, M65 migration record and dedicated issue evidence. No page-size, total-items, data-fetch, loading, empty/error or virtualization API is added.
- Focused renderer tests: 20/20; full Release solution: 623/623 tests and 0 warnings / 0 errors. Windows Chrome/Edge Ã— WebAssembly/production InteractiveServer: 92/92 assertions across four cells; generic browser compatibility matrix 4/4; 68/68 PR checks passed. Hosted JSON reports and 16 screenshots are retained under `docs/v3/quality/evidence/issue-476/browser-windows/`.
- Unreleased v3 task-branch work only; the released 2.x DataPager reference and package remain unchanged. Browser forced-colors/reduced-motion and Chromium AX inspection are emulated/diagnostic, not native OS contrast, spoken screen-reader or WCAG certification.


- [Bluent.UI, v3 development] DataGrid #474 replaces separate frozen/main virtualizer streams with one row virtualization pipeline and sticky frozen cells, adds named grid/row/cell semantics, active-descendant keyboard navigation, RTL-aware horizontal movement, provider busy/empty/error handling, prerender-safe JS initialization and disposal cleanup. The direct DataGrid public parameter/method surface is preserved; `DataGridColumn<TItem>` remains owned by #508. The existing `/components/data-grids` demo is expanded; canonical v3 docs, design/API contract, source inventory, task Skill and migration M61 are added. Figma fallback design is editable but remains an engineering proposal; Penpot was unavailable in this session. Local verification (2026-12-12): TypeScript and SCSS builds passed; Release solution build with -warnaserror passed; focused DataGrid tests 6/6 and full solution tests 574/574; v3 docs contract 0 findings, Skill contract 7 files/0 errors, 382 Markdown files, docs tests 22/22 and Skill tests 6/6. Chrome/Edge x WebAssembly/Release Production InteractiveServer passed 52/52 real-browser assertions with zero console errors or page exceptions. Exact-head hosted CI remains pending; forced-colors is browser-emulated only and native OS contrast, spoken AT and independent design sign-off are not claimed. Unreleased and isolated to `bluent-v3`; 2.x docs/packages are unchanged.


- [Bluent.UI, v3 development] MessageBar #471 retains the existing MessageBarType enum and all current consumer parameters/callbacks, fixes two-way external Dismissed synchronization while preserving OnDismiss override precedence, adds an optional DismissButtonLabel override with built-in English/Persian resources, assigns polite/alert live-region roles by urgency, and keeps Actions/dismiss controls outside the message announcement region. Includes responsive logical CSS, forced-colors fallback, expanded MessageBars demo, focused renderer tests, canonical v3/API/design/asset docs, task Skill and migration M58. Figma design is an editable proposal with 20 Intent Ã— Theme Ã— Layout variants; it is not yet a human design sign-off or pixel-diff certification. Local evidence: focused renderer tests 9/9, full solution tests 553/553, Bluent.UI and Demo.Pages Release builds 0 warnings/errors, SCSS build passed. Full Release solution build passed with 0 warnings/errors after restore refreshed stale assets to the existing SSR project reference 10.0.16; local Bluent.UI package pack/contents inspection passed. Browser/native AT and exact-head hosted CI remain separate gates. Unreleased and isolated to bluent-v3; 2.x sources/packages are unchanged.
- [Bluent.UI, v3 development] Accordion #469 preserves the existing Accordion/AccordionPanel parameters and methods, adds only the consumer-configurable HeadingLevel parameter, and implements a native accessible disclosure button with stable panel IDREFs and an independent HeaderAction sibling. Single/multiple expansion, DeferredLoading, RTL, focus/forced-colors and reduced-motion behavior are documented. Adds a 16-variant editable Figma fallback, complete /components/accordions showcase, canonical v3 reference, design/API contract, API/asset inventory, migration M58, task Skill and evidence log. This is unreleased work isolated to bluent-v3; the local Chrome/Edge Ã— Debug WebAssembly/Production-published InteractiveServer matrix passes 88/88; native Windows Contrast Themes, spoken AT, exact-head hosted CI and final review remain pending.

- [Bluent.UI, v3 development] NavList #466 preserves the current public parameters while replacing clickable wrapper navigation with a semantic `nav`/list structure, native disclosure buttons (`aria-expanded` / `aria-controls`), sibling route links, Escape focus return, and RTL/forced-colors/reduced-motion styling. The change is unreleased and isolated to `bluent-v3`.

- [Bluent.UI, v3 development] DropdownList #464 now synchronizes one-way scalar `Value` changes without requiring `ValueChanged`, validates provider-resolved values before replacing the selected snapshot, and cancels superseded virtualized active-item requests on rapid keyboard movement, filter change and disposal. No public parameter or callback is added; released 2.x reference and packages are unchanged. Focused regressions pass 10/10; Release solution build has 0 warnings/errors; full .NET suite passes 508/508; local Chrome/Edge Ã— WebAssembly/production InteractiveServer matrix passes 62/62. Exact-head hosted CI and design/parity review remain pending. See [M52](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and [DropdownList v3 reference](docs/v3/components/dropdown-list.md).
- [Bluent.UI.Demo, v3 development] Adds the dedicated `/components/dropdown-lists` showcase for provider-backed scalar/multi selection, external value hydration, presentational item content, filter/empty/clear options, whole-control attributes and Persian RTL. It uses existing APIs only and explicitly excludes unsupported per-option Disabled and type-ahead behavior. This is isolated unreleased v3 work.

Entries should identify affected packages when a change is not ecosystem-wide,
for example `[Bluent.UI.Charts]`. Breaking changes must start with
`**Breaking:**` and link to migration guidance.

### Added
- [Bluent.UI, v3 development] MessageBar preserves its existing enum and parameters, synchronizes external Dismissed transitions, and adds optional localized DismissButtonLabel. Warning/Danger use alert semantics; other intents use status; Actions and Dismiss remain outside the message live region. This is unreleased v3 task-branch work; no 2.x package was changed or published. See [MessageBar v3 reference](docs/v3/components/message-bar.md) and [migration M59](docs/v3/design/MIGRATION-IMPACT-LEDGER.md).

- [Bluent.UI, v3 development] TabList #465 adds panel-mode `tablist`/`tab`/`tabpanel` semantics, reciprocal ID references, roving keyboard focus (arrows, Home/End, manual Enter/Space activation, vertical and RTL handling), visible focus indication, and conditional panel focus stops (Tab enters the first focusable child when present; text-only panels remain focusable). Href items remain native route anchors with `aria-current`; icon-only anchors use `MenuLabel` as `aria-label` without changing the visible strip. Shared Overflow gains a TabList opt-in item container and stable cross-render-context item indexing so selecting an overflow MenuItem selects the original panel and restores focus through the owning Popover. Adds renderer tests, an expanded `/components/tablists` showcase, v3 reference/design contract, task Skill, migration M53 and Chrome/WebAssembly probe/evidence. Current local evidence: full Release solution build (0 warnings/errors), 514/514 tests and 31/31 Chrome/WebAssembly browser assertions, including keyboard re-entry and browser-emulated dark/forced-colors focus visibility. Penpot remains a DRAFT engineering proposal; native Windows contrast/spoken AT, Edge, production-published InteractiveServer and maintainer design acceptance remain outstanding. This is unreleased isolated v3 work; released 2.x source/docs/packages are unchanged.
- [Bluent.UI, v3 development] Dialog #459 preserves the existing `IDialogService`, four `DialogSize` values, `DialogAction` and MessageBox contracts while improving viewport clamping, body-only scrolling, action wrapping, reduced-motion handling and one-shot close animation completion. Adds a focused renderer regression test, expanded `/components/dialogs` Showcase (including the experimental #418 named-modal opt-in), editable three-board Penpot design, v3 API/design/inventory docs, migration M47 and a task Skill. This is unreleased isolated v3 work; released 2.x source/docs/packages are unchanged. Chrome 158 browser evidence is 31/31 on WebAssembly and 31/31 on production-published InteractiveServer. Exact-head CI for 90116ff5b10c5d143cb0efee47b24df1413332ba passed 13/13 workflows and 36/36 compatibility jobs; all four Dialog browser cells passed 31/31. Native Windows High Contrast Black is verified; keyboard transitions used DevTools events rather than physical hardware. Narrator Speech Recap is partial; NVDA/VoiceOver and physical keyboard testing remain unverified. PR #604 was squash-merged into bluent-v3 as 832278366c06a4220aa40ce784ace1bd71d48d2a; Issue #459 closed and Project #5 set to Done.
- [Bluent.UI, v3 development] Menu #461 preserves the existing `Trigger`, `Items` and `Placement` API while completing the root trigger/surface contract and RTL portal direction: managed Bluent Button disclosure state, one named `role=menu` MenuList inside the Popover surface, `aria-label` / `aria-labelledby` routing and fallback name, and root Enter/Space/ArrowDown/ArrowUp opening through the shared Popover handler. Shared Popover now copies the trigger's computed writing direction onto detached Menu surfaces before placement, preserving RTL logical start/end alignment. The dedicated real-browser probe covers WebAssembly and published InteractiveServer, fallback naming, placement, keyboard/focus lifecycle and browser-emulated Light/Dark/forced-colors. Local Chrome runs pass 40/40 each; the exact-head Chrome/Edge Ã— WASM/Server matrix passed 4/4 cells, with shared Popover and Button runtime workflows also green on source commit `956d161a`. Shared Popover real-Chrome coverage is 91/91 InteractiveServer and 122/122 WebAssembly. The dedicated `/components/menus` root showcase (including consumer-only grouping/divider examples for the separately owned #527/#526 components), source-backed v3 reference, Figma-backed design/API contract, M46 migration record and task Skill are included. `MenuList` (#462) and `MenuItem` (#517) remain separately owned; their APIs are not changed here. This remains unreleased isolated v3 task-branch work; released 2.x sources, docs, assets and packages are unchanged. See [Menu v3 reference](docs/v3/components/menu.md) and [design/API contract](docs/v3/design/MENU-DESIGN-AND-API-CONTRACT.md).
- [Bluent.UI, v3 development] Tooltip #456 keeps its existing five inherited parameters and all Placement/PopoverAppearance values while adding an internal tooltip-only lifecycle path: visible surfaces expose role=tooltip and a temporary trigger aria-describedby reference, Escape dismisses without focus restoration, pointer movement between trigger and surface is supported, dynamic parameter changes re-register the surface, and disposal removes owned listeners. The showcase now covers text/fragment content, all 12 placements, all three appearances, arrow on/off, live updates and RTL. Adds the v3 Tooltip reference, design/API contract, migration M43, tests and task Skill. This remains unreleased v3 task-branch work; released 2.x sources, docs and packages are unchanged.
- [Bluent.UI, v3 development] Stack #455 preserves the existing flex-layout API and adds optional axis-specific `HorizontalGap` / `VerticalGap` values that accept CSS lengths or Bluent spacing variables. Null values leave existing consumer gap classes in control. The `/components/stacks` showcase now covers direction, physical-axis alignment, wrap, overflow, reverse, fill, RTL, child keyboard order and inherited Tooltip. Adds the v3 component/design/API records, task Skill and migration impact M41. This is unreleased v3 task-branch work; released 2.x sources, docs and packages are unchanged.
- [Bluent.UI, v3 development] Spacer #454 retains the existing empty `div.flex-fill` flex-grow contract without adding component-specific API or theme tokens. Adds the `/components/spacers` showcase, source-backed v3 reference, migration impact M40 and task Skill. This is unreleased v3 task-branch work; released 2.x source, docs and packages are unchanged. The Figma design was visually reviewed and accepted under delegated technical review; no independent human sign-off or pixel-diff certification is claimed.
- [Bluent.UI, v3 development] Card #452 now exposes interaction-appropriate root semantics: static/composite group, keyboard-operable whole-card action, selectable checkbox and native anchor link. Enter/Space activation, disabled action/link behavior, tooltip keyboard discovery, RTL/focus/forced-colors/reduced-motion styling and self-contained Cards demo are included. Local validation: 427/427 Release tests, zero-warning/error solution build and 96/96 Chrome/Edge Ã— WebAssembly/production InteractiveServer browser assertions. This is unreleased v3 task-branch work; released 2.x sources, docs and packages are unchanged. See [Card v3 reference](docs/v3/components/card.md), [design/API contract](docs/v3/design/CARD-DESIGN-AND-API-CONTRACT.md) and [migration impact M38](docs/v3/design/MIGRATION-IMPACT-LEDGER.md).
- [Bluent.UI, v3 development] ButtonGroup #451 now defaults to `role="group"`, preserves the existing one-parameter ChildContent API and inherited base attributes, and uses logical direct-child edge styling that keeps child focus/actions and the existing split-button composition independent. A dedicated interactive `/components/button-groups` showcase, design/API contract, migration record and task Skill are added. This is isolated unreleased v3 work; released 2.x sources, docs, assets and packages are unchanged.
- [Bluent.UI, v3 development] Badge #445 retains the typed IconDefinition? + Text composition and existing parameter surface; adds BadgeColor.Severe while preserving Sever ordinal/class compatibility, makes inherited Tooltip keyboard-reachable only when tooltip content exists, marks the icon decorative, uses dir=auto for text and disables only the animated shadow under prefers-reduced-motion. The /components/badges showcase, production InteractiveServer fixture, focused renderer tests, migration record and browser evidence are included. This is unreleased v3 integration work; released 2.x packages/docs remain unchanged and #418 still owns the Danger text-foreground decision.

- [Bluent.UI, v3 development] Finalized Issue #418 opt-in Fluent 2 foundation contracts inside `[data-bui-v3-tokens]` (`_v3-token-contract.scss`): 9 public `bluent.color.*` aliases, 3 first-wave semantic text aliases, all 40 per-brand Dark foreground values (`>= 4.6:1`, min `4.6001:1` on opaque Dark `#292929`), Focus Option A (`data-bui-v3-focus-mode` / `data-bui-v3-focus-host` + `forced-colors: active` `Highlight`), and backward-compatible Portal/Dialog/Popover D4â€“D5 APIs with real-browser `Accessibility.getFullAXTree` + live refresh verification (83/83 per cell across Chrome/Edge Ã— WebAssembly/Published InteractiveServer). Unscoped legacy `--color*` themes and 2.x packages remain untouched; zero regressions across Components 01â€“14 (`#428â€“#441`). See [ISSUE418-COMPLETION-READINESS-2026-11-29.md](docs/v3/tokens/ISSUE418-COMPLETION-READINESS-2026-11-29.md).

- [Bluent.UI, v3 development] OtpField #441 is redesigned as a deliberate Bluent-specific multi-cell extension aligned with Fluent 2 TextField primitives: unified EffectiveLength, localized ARIA (en and fa-IR), Persian/Arabic-Indic digit normalization preserving leading zeros, single-owner Blazor JS interop with explicit sync() and dispose(), no synthetic init events or false pre-populated AutoSubmit, single-event keyboard/paste handling (Home/End/Backspace/Delete/arrows), and 320px responsive layout with disabled/invalid/forced-colors/reduced-motion states using component-local shipped CSS variables only. Verified with 317/317 .NET tests and 84/84 real-browser assertions across Chrome/Edge Ã— WebAssembly/InteractiveServer. Unreleased v3 task-branch work; migration impact recorded in [M28](docs/v3/design/MIGRATION-IMPACT-LEDGER.md).
- [Bluent.UI, v3 development] MaskedField #440 is being redesigned as a native InputBase-backed textbox with a bounded, documented regex-like mask grammar, formatted-string binding, caret/literal-aware editing, paste and selection handling, and explicit inherited BindValueEvent support (onchange default; use oninput for live updates). This is unreleased work on the isolated v3 task branch; released 2.x API/docs/packages are unchanged. Migration impact is recorded in [M27](docs/v3/design/MIGRATION-IMPACT-LEDGER.md), with the [v3 component record](docs/v3/components/masked-field.md) and [design/API contract](docs/v3/design/MASKEDFIELD-DESIGN-AND-API-CONTRACT.md).
- [Bluent.UI, v3 development] DateField supports typed `DateTime`/`DateOnly` values (nullable and non-nullable), Day/Month/Year precision, culture-aware parsing, inclusive Min/Max enforcement for text and picker selection, DateClass forwarding, localized/custom parsing feedback and a named non-modal calendar Popover with managed keyboard focus. Interactive examples cover all three sizes and addon composition; current-source Chrome/WebAssembly and production-published InteractiveServer probes pass 41/41 each, and hosted exact-head CI passes 13/13. See the [DateField #438 public API and acceptance matrix](docs/v3/quality/evidence/BLUENT-DATEFIELD-PUBLIC-API-COVERAGE-2026-11-28.md). This is unreleased v3 task-branch work; released 2.x source, docs and packages are unchanged.
- [Bluent.UI, v3 development] SelectField retains its direct ChildContent and inherited InputBase<TValue> field contract while using the browser-native single select for scalar values and native multiple listbox for array values. Native selected strings are converted to typed string[], int[], bool[], bool?[] and decimal[] (with lowercase boolean option values, empty-to-null nullable conversion and CurrentCulture decimal parsing); scalar and array paths both honor inherited BindValueEvent (onchange by default, oninput also covered). The showcase, production-published InteractiveServer fixture, focused renderer tests and task-specific source/browser evidence covers a 92/92 four-cell Chrome/Edge Ã— WebAssembly/InteractiveServer matrix plus de-DE/fa-IR published Server culture runs (138/138 across six sessions); evidence is recorded in SelectField #437, M25 and PR #568. This is unreleased v3 task-branch work; Penpot boards remain DRAFT and native OS/spoken assistive-technology acceptance is pending. Released 2.x packages are unchanged.
- [Bluent.UI, v3 development] RadioGroup keeps its existing typed `InputBase<TValue?>` binding and nested `Radio<TValue>` API while rendering native fieldset/legend groups, one shared native name per group, and an actual native value per option. Native browser Tab/Arrow/Space behavior, group isolation, EditContext validation rerendering, form submission, RTL, focus-visible and responsive styles are covered by focused renderer tests and a local Chrome/Edge Ã— WebAssembly/InteractiveServer matrix (104/104). This is isolated unreleased v3 task-branch work on #436. The three owned Penpot boards were initially DRAFT and are now AI REVIEWED after the user's explicit delegation of the remaining technical/design review (2026-11-19); this is not represented as human maintainer sign-off. A native Windows High Contrast/UIA smoke check is recorded, but spoken Narrator/NVDA/VoiceOver output remains unverified. The released 2.x source/packages are unchanged.

- [Bluent.UI, v3 development] Reworked NumericField on the existing `InputBase<TValue>` and shared Field contract: preserve signed/decimal/localized editing text, parse/format under one current culture, validate inclusive Min/Max and finite positive Step, implement Arrow/Home/End and pointer stepping, expose spinbutton range/value semantics, and add localized labels/resources plus a focused demo. This is isolated unreleased v3 task-branch work; its local Chrome/Edge Ã— WebAssembly/InteractiveServer browser probes pass 64/64 and .NET tests pass 93/93; six Penpot boards remain DRAFT, with visual parity and native AT acceptance pending. See [M22](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and the [NumericField v3 record](docs/v3/components/numeric-field.md).

- [Bluent.UI, v3 development] Added the native Blazor TextField implementation with the existing InputBase<string?> binding and validation contract, native input/textarea rendering, inherited field addons and size/binding options, caret/selection-preserving digit and character normalization, and distinct readonly/disabled/invalid/multiline styling with forced-colors and reduced-motion support. The six source-backed direct parameters remain unchanged; no public Appearance, HelperText, ErrorMessage or ReadOnly parameter was invented. The focused showcase and final exact-head Chrome/Edge Ã— WebAssembly/InteractiveServer matrix passed in all four cells; the final head passed 8/8 workflows and 28/28 checks. Native Windows High Contrast and direct Persian keyboard-layout/caret tests passed. This remains unreleased v3 work; the task-specific Penpot design was accepted under delegated review, while composition-based OS IME lifecycle, spoken Narrator output and the full #418 token foundation remain outstanding. See [M06](docs/v3/design/MIGRATION-IMPACT-LEDGER.md), the [TextField v3 reference](docs/v3/components/text-field.md), and [PR #562](https://github.com/vrassouli/Bluent/pull/562).

- [Bluent.UI, v3 development] Icon roots now receive a low-specificity 1em viewport for CSS-font, trusted inline SVG and image sources. Inherited font size controls the default dimensions; caller CSS and Style remain authoritative. The Icon showcase now demonstrates source kinds, Regular/Filled fallback, caller sizing, parent-owned action naming and decorative/informative usage. No public Size or Color API was added; released 2.x assets are unchanged.
- [Bluent.UI, v3 development] Checkbox retains its existing `bool`/`bool?` and `InputBase<TValue>` contract while adding native `input.indeterminate` synchronization for Mixed, isolating the decorative Required marker from the accessible name, and implementing the Fluent 2 30-state matrix plus six Bluent validation Error extensions. Native activation remains browser-owned; no public parameter, enum, binding or custom state-cycle API was added. Local Dev01 Chrome/Edge Ã— WebAssembly/InteractiveServer browser checks pass 88/88; focused render tests pass 112/112; Release library/SSR and Debug WASM builds pass with zero warnings/errors. Hosted exact-head CI, native OS contrast and spoken assistive-technology acceptance remain open. See [M07](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and the [Checkbox v3 record](docs/v3/components/checkbox.md).
- [Bluent.UI, v3 development] Label keeps the native `<label>` as its form-control association target and moves the optional Info action to a named sibling Button/Popover. The Info action receives a localized accessible name (or `InfoButtonAriaLabel` override), uses shared Popover Escape/focus cleanup, and supports links in its surface without a focus trap. Required/Disabled Label states remain visual only; the input owns real semantics. The required marker is hidden from the accessibility tree. The three approved Label semantic text roles are consumed with source fallbacks; no Label-only token family is added. This is isolated, unreleased v3 work; 2.x packages remain unchanged. See [M20](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and the [Label v3 reference](docs/v3/components/label.md).

- [Bluent.UI.Demo, v3 development] The Button showcase includes all twelve inherited tooltip placements, all **54** Appearance Ã— Size Ã— Shape combinations, direct `ToggledChanged` callback feedback, LTR/RTL Badge geometry, and paired Persian LTR/RTL samples. The live WASM suite passes **211/211** in Chrome and Edge; the separate published Production probe passes **84/84** across Chrome/Edge Ã— InteractiveServer/InteractiveWebAssembly, including Persian RTL direction and AX-name checks in both renderers. This is runtime evidence, not approval of pending tokens or full Button visual parity.

### Changed
- [Bluent.UI, v3 development] Link normalizes null/empty/whitespace destinations into the backward-compatible native button type=button action fallback; enabled destinations remain native anchors and optional OnClick is additive. Disabled navigation now removes href while exposing a named, sequentially focusable role=link with aria-disabled=true; disabled actions use a native disabled button. Both disabled paths suppress callbacks. Case-insensitive conflicts for component-owned destination, action type, disabled, click and disabled ARIA/focus attributes are ignored. Link also receives a visible keyboard focus-visible ring and forced-colors Highlight fallback. The public API is unchanged; this is unshipped v3 task-branch work and released 2.x packages are untouched. See [M21](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and the [Link v3 reference](docs/v3/components/link.md).

- **Breaking:** [Bluent.UI, v3 development] Replaces Checkbox-derived `Switch` with a dedicated Boolean `BluentInputComponentBase<bool>` setting control, native `input[type=checkbox][role=switch]` semantics and one stable setting-oriented `Label`. The unreleased v3 surface keeps normal `Value`/`ValueChanged` binding, introduces `SwitchLabelPosition.After/Before/Above`, and drops inherited Checkbox-only `UncheckedLabel`, `IndeterminateLabel`, `Circular`, `CheckboxSize`/`Size`, `Toggle()` and child-content APIs. Migrating v3 consumers should replace state-dependent labels with one stable name; use native `required` or consumer validators for actual validation rather than relying on the decorative `Required` marker. This is isolated unshipped v3 task-branch work; released 2.x source/API/packages remain unchanged. See [M23](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and the [Switch v3 reference](docs/v3/components/switch.md).

- [Bluent.UI, v3 development] Button now ships keyboard-only :focus-visible styling in the isolated v3 branch: a 2px brand/context-aware outline, an inset outline for split-button segments, and the system Highlight color under forced-colors. Explicitly colored host surfaces can inherit --bui-button-focus-ring-color; this is a CSS customization hook, not a new Razor parameter or a finalized global token. Live bundled-CSS checks pass Chrome 215/215 and Edge 215/215 in WebAssembly. Native Windows Contrast Themes and screen-reader acceptance remain open; released 2.x packages are unchanged.

- [Bluent.UI, v3 development] Button text wrappers use HTML `dir="auto"` so localized copy determines its writing direction independently from surrounding icon layout. This improves Persian/RTL text alignment without a public API addition; the v3-only markup change is unshipped and released 2.x packages are unchanged. See [M17 in the migration impact ledger](docs/v3/design/MIGRATION-IMPACT-LEDGER.md).
- [Bluent.UI, v3 development] Toggle Buttons with a populated Toggled value expose the current boolean state using aria-pressed. This is an additive accessibility/DOM change with no new public parameter; the isolated v3 PR and its migration/evidence notes are not a change to released 2.x packages.
- [Bluent.UI, v3 development] Popovers now dismiss on Escape and restore focus to their trigger after keyboard dismissal. Active document click/key listeners are cleaned up when the surface closes; this remains unshipped v3 work and does not change released 2.x packages.
- [Bluent.UI, v3 development] Button-managed dropdown triggers expose aria-haspopup="menu", a live aria-expanded state, and a stable aria-controls relation. Their persistent popup surfaces use a named role="menu" with role="menuitem" entries, disabled-item skipping, Arrow/Home/End/type-ahead navigation, Enter/Space activation, Escape dismissal with focus restoration, Tab and Shift+Tab dismissal that moves focus to a real keyboard-focusable element without a focus trap, and nested submenus. Component-owned popup ARIA values take precedence over conflicting caller attributes while unrelated attributes still pass through. The published Chrome/Edge Ã— InteractiveServer/InteractiveWebAssembly matrix passes 208/208 assertions, including RTL-aware submenu open/close arrows and opposite-direction key non-actions. Native Windows Contrast Themes and named screen-reader acceptance remain open. This is unshipped v3 work; released 2.x packages are unchanged. See [M15 in the migration impact ledger](docs/v3/design/MIGRATION-IMPACT-LEDGER.md).
- **Breaking:** [Bluent.UI, v3 development] Disabled Buttons that also specify `Href` render as native disabled buttons without `href`, and disabled click handling no longer invokes `ToggledChanged` or `OnClick`. DOM consumers must account for the anchor-to-button change. See [M14 in the migration impact ledger](docs/v3/design/MIGRATION-IMPACT-LEDGER.md). This change is unshipped v3 work; released 2.x packages are untouched.

### Deprecated

- None.

### Removed

- None.

### Fixed

- [Bluent.UI, v3 development] Button-owned Regular/Filled and dropdown indicator icons are excluded from accessible-name computation, so icon-plus-text names remain stable across state changes. Icon-only Buttons need a meaningful caller label; the split-menu trigger is named `Open menu`. This additive accessibility correction introduces no public API and does not change released 2.x packages. See [M16 in the migration impact ledger](docs/v3/design/MIGRATION-IMPACT-LEDGER.md).

### Security

- None.

## [2.1.2] - 2026-09-23

### Added



- None.

### Changed
- [Bluent.UI, v3 development] Link normalizes null/empty/whitespace destinations into the backward-compatible native button type=button action fallback; enabled destinations remain native anchors and optional OnClick is additive. Disabled navigation now removes href while exposing a named, sequentially focusable role=link with aria-disabled=true; disabled actions use a native disabled button. Both disabled paths suppress callbacks. Case-insensitive conflicts for component-owned destination, action type, disabled, click and disabled ARIA/focus attributes are ignored. Link also receives a visible keyboard focus-visible ring and forced-colors Highlight fallback. The public API is unchanged; this is unshipped v3 task-branch work and released 2.x packages are untouched. See [M21](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and the [Link v3 reference](docs/v3/components/link.md).

- None.

### Deprecated

- None.

### Removed

- None.

### Fixed

- `[Bluent.UI]` Use the selected neutral background token for non-active `NavList` item hover states.

### Security

- None.

## [2.1.1] - 2026-09-22

### Added



- None.

### Changed
- [Bluent.UI, v3 development] Link normalizes null/empty/whitespace destinations into the backward-compatible native button type=button action fallback; enabled destinations remain native anchors and optional OnClick is additive. Disabled navigation now removes href while exposing a named, sequentially focusable role=link with aria-disabled=true; disabled actions use a native disabled button. Both disabled paths suppress callbacks. Case-insensitive conflicts for component-owned destination, action type, disabled, click and disabled ARIA/focus attributes are ignored. Link also receives a visible keyboard focus-visible ring and forced-colors Highlight fallback. The public API is unchanged; this is unshipped v3 task-branch work and released 2.x packages are untouched. See [M21](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and the [Link v3 reference](docs/v3/components/link.md).

- None.

### Deprecated

- None.

### Removed

- None.

### Fixed

- `[Bluent.UI]` Serialize determinate `ProgressBar` widths with invariant culture so fractional percentages produce valid CSS under cultures such as `fa-IR`.

### Security

- None.

## [2.1.0] - 2026-09-21

### Added



- `[Bluent.UI]` Added 174 new strongly typed `FluentIcons` entries from Microsoft Fluent System Icons 1.1.341.

### Changed
- [Bluent.UI, v3 development] Link normalizes null/empty/whitespace destinations into the backward-compatible native button type=button action fallback; enabled destinations remain native anchors and optional OnClick is additive. Disabled navigation now removes href while exposing a named, sequentially focusable role=link with aria-disabled=true; disabled actions use a native disabled button. Both disabled paths suppress callbacks. Case-insensitive conflicts for component-owned destination, action type, disabled, click and disabled ARIA/focus attributes are ignored. Link also receives a visible keyboard focus-visible ring and forced-colors Highlight fallback. The public API is unchanged; this is unshipped v3 task-branch work and released 2.x packages are untouched. See [M21](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and the [Link v3 reference](docs/v3/components/link.md).

- `[Bluent.UI]` Refreshed the bundled Fluent System Icons Resizable CSS, metadata, and font assets from upstream commit `9cf8af0f95a555918a60b8147a2f33a6a1248442` so generated icon names and font codepoints stay synchronized.

### Deprecated

- None.

### Removed

- None.

### Fixed

- None.

### Security

- None.

## [2.0.2] - 2026-09-07

### Added



- None.

### Changed
- [Bluent.UI, v3 development] Link normalizes null/empty/whitespace destinations into the backward-compatible native button type=button action fallback; enabled destinations remain native anchors and optional OnClick is additive. Disabled navigation now removes href while exposing a named, sequentially focusable role=link with aria-disabled=true; disabled actions use a native disabled button. Both disabled paths suppress callbacks. Case-insensitive conflicts for component-owned destination, action type, disabled, click and disabled ARIA/focus attributes are ignored. Link also receives a visible keyboard focus-visible ring and forced-colors Highlight fallback. The public API is unchanged; this is unshipped v3 task-branch work and released 2.x packages are untouched. See [M21](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and the [Link v3 reference](docs/v3/components/link.md).

- None.

### Deprecated

- None.

### Removed

- None.

### Fixed

- `[Bluent.UI]` Fix `TabList` selection and panel synchronization so uncontrolled tabs select and show content on the first click, while externally supplied `SelectedIndex` values remain authoritative and interactive changes stay synchronized.

### Security

- None.

## [2.0.1] - 2026-09-07

### Added



- None.

### Changed
- [Bluent.UI, v3 development] Link normalizes null/empty/whitespace destinations into the backward-compatible native button type=button action fallback; enabled destinations remain native anchors and optional OnClick is additive. Disabled navigation now removes href while exposing a named, sequentially focusable role=link with aria-disabled=true; disabled actions use a native disabled button. Both disabled paths suppress callbacks. Case-insensitive conflicts for component-owned destination, action type, disabled, click and disabled ARIA/focus attributes are ignored. Link also receives a visible keyboard focus-visible ring and forced-colors Highlight fallback. The public API is unchanged; this is unshipped v3 task-branch work and released 2.x packages are untouched. See [M21](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and the [Link v3 reference](docs/v3/components/link.md).

- None.

### Deprecated

- None.

### Removed

- None.

### Fixed

- `[Bluent.UI]` Hide empty field start/end addon containers so controls without addon content no longer reserve unnecessary inline space.

### Security

- None.

## [2.0.0] - 2026-08-20

This release intentionally redesigns Bluent's icon API around strongly typed,
IntelliSense-discoverable icon definitions. Applications using icon-bearing
components must migrate from Fluent CSS-class strings to the typed icon model.
See the [1.0.368 â†’ 2.0.0 migration guidance](docs/compatibility/migration-and-upgrades.md#migrating-from-10368-to-200).

### Added



- `[Bluent.UI]` Added the strongly typed `IconDefinition`, `IconSource`,
  `IconSourceKind`, and `IconVariant` model for CSS, SVG, and image-backed icons.
- `[Bluent.UI]` Added the generated `FluentIcons` catalog so bundled Fluent
  icons can be selected through IntelliSense, for example `FluentIcons.Save`,
  without remembering CSS class naming conventions.
- `[Bluent.UI]` Added build-time generation of the Fluent icon catalog from the
  bundled `FluentSystemIcons-Resizable.json` metadata.
- Added typed-icon usage guidance covering Fluent icons, direct rendering,
  custom SVG/image sources, active variants, and migration from the string API.

### Changed
- [Bluent.UI, v3 development] Link normalizes null/empty/whitespace destinations into the backward-compatible native button type=button action fallback; enabled destinations remain native anchors and optional OnClick is additive. Disabled navigation now removes href while exposing a named, sequentially focusable role=link with aria-disabled=true; disabled actions use a native disabled button. Both disabled paths suppress callbacks. Case-insensitive conflicts for component-owned destination, action type, disabled, click and disabled ARIA/focus attributes are ignored. Link also receives a visible keyboard focus-visible ring and forced-colors Highlight fallback. The public API is unchanged; this is unshipped v3 task-branch work and released 2.x packages are untouched. See [M21](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and the [Link v3 reference](docs/v3/components/link.md).

- **Breaking:** `[Bluent.UI]` Icon-bearing component parameters now use
  `IconDefinition` instead of string CSS-class names. Regular and filled Fluent
  variants are grouped into one definition, and stateful components select the
  filled variant automatically when appropriate. See the
  [migration guidance](docs/compatibility/migration-and-upgrades.md#migrating-from-10368-to-200).
- **Breaking:** `[Bluent.UI]` Direct `<Icon>` rendering now uses `Value` and an
  optional `IconVariant` instead of polymorphic string content; icon source type
  is explicit rather than inferred from string contents. See the
  [migration guidance](docs/compatibility/migration-and-upgrades.md#migrating-from-10368-to-200).
- **Breaking:** `[Bluent.UI.Utilities]` MDI, hierarchy, and toolbar icon
  contracts now use the typed icon model, including `IMdiDocument.Icon` and
  document toolbar items. See the
  [migration guidance](docs/compatibility/migration-and-upgrades.md#migrating-from-10368-to-200).
- `[Bluent.UI]` Built-in component affordances now route through the typed icon
  abstraction instead of embedding Fluent CSS class names directly.

### Deprecated

- None.

### Removed

- **Breaking:** `[Bluent.UI]` Removed the legacy string-icon surface including
  separate active-icon/class parameters where the regular/filled relationship
  is now represented by `IconDefinition`, and removed the obsolete
  `SvgGenerator`. See the
  [migration guidance](docs/compatibility/migration-and-upgrades.md#migrating-from-10368-to-200).

### Fixed

- None.

### Security

- None.

## [1.0.368] - 2026-08-17

Applications should update directly installed Bluent packages together. This
release preserves the documented minified static-asset paths and requires no
public API migration.

### Added



- A standalone OrderDesk production-pattern reference application with
  customer and order workflows, validation, confirmation, feedback, filtering,
  charting, a lifecycle diagram, light/dark themes, and RTL.
- Ten canonical, task-oriented Bluent examples backed by a standalone
  compilable WebAssembly consumer.
- CI validation that builds documentation examples and proves invalid sample
  references produce a focused compiler failure.
- A repeatable AI-readiness benchmark workspace with preserved prompts and
  responses, structured scoring, ten compiled generated samples, and a dated
  Sprint 4 comparison report.

### Changed
- [Bluent.UI, v3 development] Link normalizes null/empty/whitespace destinations into the backward-compatible native button type=button action fallback; enabled destinations remain native anchors and optional OnClick is additive. Disabled navigation now removes href while exposing a named, sequentially focusable role=link with aria-disabled=true; disabled actions use a native disabled button. Both disabled paths suppress callbacks. Case-insensitive conflicts for component-owned destination, action type, disabled, click and disabled ARIA/focus attributes are ignored. Link also receives a visible keyboard focus-visible ring and forced-colors Highlight fallback. The public API is unchanged; this is unshipped v3 task-branch work and released 2.x packages are untouched. See [M21](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and the [Link v3 reference](docs/v3/components/link.md).

- Expanded canonical Drawer guidance and compiler validation to prevent
  application-owned `DrawerContent` naming collisions.

### Deprecated

- None.

### Removed

- None.

### Fixed

- `[Bluent.UI]` and `[Bluent.UI.Diagrams]` Prevented generated, unminified
  stylesheets from being packed as consumer-owned `contentFiles`, which could
  make .NET 10 static-web-asset compression fail when multiple referenced
  Razor libraries used Bluent.

### Security

- None.

## [1.0.367] - 2026-07-26

No version-specific consumer migration is required. Applications should
continue to update directly installed Bluent packages together to keep their
versions aligned.

### Added



- Deterministic, artifact-first release validation with protected NuGet
  publication and changelog-derived release notes.
- Reproducible Interactive Server, Interactive WebAssembly, Interactive Auto,
  and static SSR compatibility probes.

### Changed
- [Bluent.UI, v3 development] Link normalizes null/empty/whitespace destinations into the backward-compatible native button type=button action fallback; enabled destinations remain native anchors and optional OnClick is additive. Disabled navigation now removes href while exposing a named, sequentially focusable role=link with aria-disabled=true; disabled actions use a native disabled button. Both disabled paths suppress callbacks. Case-insensitive conflicts for component-owned destination, action type, disabled, click and disabled ARIA/focus attributes are ignored. Link also receives a visible keyboard focus-visible ring and forced-colors Highlight fallback. The public API is unchanged; this is unshipped v3 task-branch work and released 2.x packages are untouched. See [M21](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and the [Link v3 reference](docs/v3/components/link.md).

- Replaced run-number-based package publication with an explicit SemVer release
  workflow and an artifact-only dry-run path.
- Established a zero-warning Release build baseline and durable package,
  documentation, workflow, and focused accessibility quality gates.
- Updated render-mode guidance with build and runtime evidence instead of
  unverified compatibility placeholders.

### Deprecated

- None.

### Removed

- None.

### Fixed

- Corrected the packaged README screenshot URL for NuGet.org and added release
  validation that rejects relative or untrusted README image sources.
- Kept pull-request artifact dry runs deterministic after release finalization
  by using the latest dated release notes when `Unreleased` is empty.

### Security

- None.

## [1.0.366] - 2026-07-25

This version was published by the legacy `master`-push workflow before the
protected release workflow was merged. It has no corresponding repository tag
or GitHub Release.

### Added



- Enterprise demo scenarios for customer profiles, operations dashboards, and confirmation workflows.
- Demo showcase context and a verified screenshot gallery for high-value component pages.
- Project vision and outcome-based public roadmap.
- Apache License 2.0 at the repository level.
- Contribution guide, code of conduct, changelog, and release policy.
- Repository-based project relaunch tracking.
- AI readiness and discoverability initiative tracked in Issue #363.

### Changed
- [Bluent.UI, v3 development] Link normalizes null/empty/whitespace destinations into the backward-compatible native button type=button action fallback; enabled destinations remain native anchors and optional OnClick is additive. Disabled navigation now removes href while exposing a named, sequentially focusable role=link with aria-disabled=true; disabled actions use a native disabled button. Both disabled paths suppress callbacks. Case-insensitive conflicts for component-owned destination, action type, disabled, click and disabled ARIA/focus attributes are ignored. Link also receives a visible keyboard focus-visible ring and forced-colors Highlight fallback. The public API is unchanged; this is unshipped v3 task-branch work and released 2.x packages are untouched. See [M21](docs/v3/design/MIGRATION-IMPACT-LEDGER.md) and the [Link v3 reference](docs/v3/components/link.md).

- Improved demo navigation, responsive drawer behavior, theme and RTL presentation, and GitHub Pages deployment.
- Repositioned Bluent as a Blazor-native toolkit for modern business applications.
- Rewrote and verified the repository README.
- Improved NuGet package descriptions, tags, repository links, project links, license metadata, and package README metadata.

### Deprecated

- None.

### Removed

- None.

### Fixed

- Dialogs opened from another dialog now stack above the parent instead of closing it, and modal overlays close only their own top layer.
- Corrected invalid NuGet `RepositoryUrl` values.
- Corrected the `Bluent.UI.Utilities` package description, which previously referred to `Bluent.UI.MDI`.
- Cleared stale `TabList` link selection when navigation activates an item in another tab list.

### Security

- None.

## Release History

Versions before `1.0.366` predate the adoption of this changelog. Their package
history remains available on NuGet, but the repository has no historical tags
or GitHub Releases from which complete release notes can be reconstructed.

Future releases will add a dated section here and move the relevant entries from `Unreleased`.

[Unreleased]: https://github.com/vrassouli/Bluent/compare/v2.1.2...Dev
[2.1.2]: https://github.com/vrassouli/Bluent/compare/v2.1.1...v2.1.2
[2.1.1]: https://github.com/vrassouli/Bluent/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/vrassouli/Bluent/compare/v2.0.2...v2.1.0
[2.0.2]: https://github.com/vrassouli/Bluent/compare/v2.0.1...v2.0.2
[2.0.1]: https://github.com/vrassouli/Bluent/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/vrassouli/Bluent/compare/v1.0.368...v2.0.0
[1.0.368]: https://github.com/vrassouli/Bluent/compare/v1.0.367...v1.0.368
[1.0.367]: https://github.com/vrassouli/Bluent/compare/9056d1c5b3b9f0d714854da0a1712efa55fd3ed8...v1.0.367
