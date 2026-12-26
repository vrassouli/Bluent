# Bluent v3 development changelog

> This file tracks unreleased development on the isolated bluent-v3 integration line. It is not a published package changelog. These entries do not imply that a stable v3 NuGet package is available.

## Unreleased

### SplitPanel / DockPanel (#769) — workspace-level floating overlay

- Separate `SplitPanelContainer` into a normal CSS Grid layout layer (`Center`, `Header`, `Footer`, `StartSide`, `EndSide`, and pinned regions) and a `SplitPanelContainer`-owned floating overlay layer for floating `DockContainer` regions (`Start`, `End`, `Top`, `Bottom`), removing floating panels from Grid track sizing so `Center` retains its full workspace geometry.
- Anchor floating overlays to the workspace content grid area (`grid-row: 2 / span 3; grid-column: 2 / span 3`) using logical CSS positioning (`inset-inline-start`, `inset-inline-end`, `inset-block-start`, `inset-block-end`) so `Header`, `Footer`, and persistent `StartSide`/`EndSide` rails remain outside the overlay in both LTR and RTL without global portals or new global z-index tokens.
- Track Pinned and Floating dimensions independently inside `SplitPanelContainer`, preserving `*MinSize`/`*MaxSize` clamping across pointer and keyboard resizing and restoring each mode's dimension across Pinned/Floating transitions without altering `Center` or neighboring Grid tracks.
- Add deterministic multi-overlay stacking (`--zIndexFloatingContainer` + `--bui-floating-z-offset`) with bring-to-front on pointer down, focusin, pointer resize, and keyboard resize while keeping exposed `Center` surfaces directly interactive.
- Isolate nested dock hosts by breaking the cascading `SplitPanel` inside `DockContainer` child content, synchronize `DockName` switches from `IDockService` without mutating `[Parameter] DockMode`, and clear floating/resize/size state on disposal.
- Preserve all existing public APIs (`SplitPanelContainer`, `DockContainer`, `DockPanel`, `DockBar`, `IDockService`, `SplitArea`) and standalone non-SplitPanel floating fallback. Add unit/renderer regression tests, production InteractiveServer Chrome/Edge browser verification (22/22 each), canonical docs/design contracts, and retained evidence.
- This is unreleased `bluent-v3` work only. No 2.x API, package, branch, or release is changed.

### ContextMenu (#768) — native context invocation and touch fallback

- Add the unreleased v3 `ContextMenu` composition component with required `ChildContent` and `Items` slots. It reuses Popover positioning/lifecycle and MenuList/MenuItem semantics rather than introducing a second menu system.
- Use the native `contextmenu` event for mouse and keyboard invocation. Add a cancellable Pointer Events long-press fallback for touch browsers, with movement, release, cancellation, multi-touch, scroll, blur and disposal handling; suppress the synthetic click after a successful long press.
- Preserve editable controls' native context menus, route accessible naming to MenuList, and support the existing portal/theme, RTL, Escape, focus-restoration and nested-submenu contracts.
- Add the dedicated ContextMenus showcase, API/behavior documentation, Penpot design reference through VHD-Penpot, source/compiled inventory records and focused regression coverage.
- This is unreleased `bluent-v3` work only. No 2.x API, package or release is changed.

### Release readiness and package strategy (#427)

- Define the v3 `beta`, `rc`, and `stable` release channels alongside 2.x maintenance isolation (`Dev` freeze `#24813649` and `bluent-v3` PR-only integration `#24813657`) in `docs/v3/RELEASE-STRATEGY.md`.
- Audit all five lockstep NuGet packages (`Bluent.UI.Core`, `Bluent.UI`, `Bluent.UI.Charts`, `Bluent.UI.Diagrams`, `Bluent.UI.Utilities`), verify `release_tools.py` + `check_v3_nuget_boundary.py` via a local `3.0.0-beta.1` dry-run pack, and document pre-GA metadata enhancements, `CHANGELOG.md` curation rules, docs/demo version selection, OrderDesk #424 migration proof, Go/No-Go gates, and rollback/unlisting procedures.
- Unreleased documentation and dry-run evidence only; no NuGet publication, release tag, or `Dev`/`main`/2.x change.

### Calendar (#666) — Persian Jalali localization

- Render Persian-script Jalali month names, full weekday names and compact weekday labels when the supplied culture is Persian and uses PersianCalendar; enforce Saturday-first ordering for this combination.
- Use the explicit localized names in full accessible date labels as well as visible Calendar headings and weekday headers.
- Preserve the active calendar's date arithmetic and keep non-Persian cultures/calendars on their existing DateTimeFormat localization path. No public API or migration change.

### Rect (#538) — independent API contract and shared resize-origin fix

- Preserve the existing nine direct Rect parameters, in-place RectElement lifecycle and SVG model; add no public API or package assets.
- Add a standalone v3 reference, API inventory, editable Penpot Page 134 proposal, task Skill, migration M115 and focused geometry/interaction regressions. Reuse the existing /components/basic-shapes showcase.
- Capture the initial pointer-down origin in shared ElementSelection, preventing the first movement from being dropped during resize for all IHasUpdatablePoints models.
- Unreleased v3 task work only; existing 2.x source/docs/assets/packages and stable branches/releases remain unchanged.

### Line (#537) — independent API contract and hit-testing acceptance

- Preserve the existing seven-parameter Line API and reuse DrawingCanvas/ElementHost for geometry hosting, focus, selection and keyboard semantics; add no Line-specific API or assets.
- Add a standalone v3 Line reference, design/API contract, API inventory, task Skill, focused renderer/API tests and issue evidence. Reuse the current Basic Shapes live showcase because it already exposes all seven Line parameters with live updates and Dark/RTL examples.
- Correct Line hit-testing to use finite-segment distance with a 12 CSS-pixel screen-space slop adjusted for canvas scale plus half the SVG stroke width. Preserve selected-first order and the existing Circle/Rect hit paths; 23 focused Line tests and the full Release solution suite (1,057) pass; the Edge/Chrome × WebAssembly/production-published InteractiveServer matrix passes 68/68 with zero runtime or network failures.

### ToolbarDivider (#529) — inherited API routing and semantic separator contract

- Preserve the no-direct-parameter public API. Forward inherited Id/Class/Style and safe attributes to the primary separator; protect component-owned role/orientation/focus semantics.
- Keep Overflow rendering delegated to decorative MenuDivider and avoid reusing the primary consumer ID in the overflow representation.
- Add owned Penpot Page 121 design boards, standalone reference/API inventory, migration M101, focused primary/overflow renderer tests and toolbar demo examples.
- Add browser-emulated forced-colors CanvasText border fallback. This is unreleased v3 work; existing 2.x source/docs/assets/packages remain unchanged.


### ActionCardGroup (#525) — independent public contract and showcase

- Preserve the existing ChildContent-only CLR API and component-owned semantic group root; no new public parameter, enum, dependency, JS module or global token is added.
- Add an independent group-focused showcase with native action/link/disclosure composition, a separate HeaderAction, caller ARIA/data attributes and Persian RTL.
- Add the canonical v3 component reference, Fluent-aligned editable Penpot/API contract, source API/asset inventory, M93 migration note, focused renderer tests, task Skill and retained browser evidence. The new demo is also mounted in a production InteractiveServer compatibility route.
- Published Chrome/Edge × WebAssembly/InteractiveServer local browser validation passes 48/48 assertions with zero runtime/network errors. This remains unreleased v3 work on the isolated task branch; existing stable 2.x source, docs, assets and packages are unchanged.


### DrawingCanvas (#510) — standalone consumer contract and responsive showcase

- Preserve the existing DrawingCanvas public API and reuse the runtime implementation completed by #488; reuse FitToViewportAsync and viewport observation delivered by #503 / PR #677.
- Add the independent canonical consumer reference, design/API contract, API/asset inventory, task Skill, migration M85 and evidence ledger. Explicitly document the ownership boundary between DrawingCanvas, Diagram and Circle/Line/Rect.
- Extend /components/drawing-canvases with a named Fit toolbar action, polite outcome status, opt-in delete keyboard capability and responsive inspector/canvas layout. Release resources by detaching the demo's CommandManager and custom-tool event subscriptions.
- Add a focused public Fit signature/default regression while retaining the existing DrawingCanvas renderer/lifecycle and Fit geometry suites. No public CLR API is added; released 2.x assets and docs remain unchanged.

### CardHeader (#512) — source-backed composition contract and focused showcase

- Preserve the five existing direct parameters (Image, Header, Description, Action, ContextualAction) and inherited base behavior; do not invent size, appearance, click or selection API on the header.
- Add dedicated CardHeader renderer/reflection coverage and a focused /components/card-headers InteractiveAuto showcase for optional slots, contextual actions, inherited Card variants and Persian RTL composition; its content is reused by the production InteractiveServer probe.
- Record the native editable Penpot page 105 design/API boards, source/API inventory, canonical reference, task Skill, migration M84 and issue evidence. Card remains the owner of surface and root interaction semantics; independent Action controls use a static/composite parent Card.
- This is unreleased bluent-v3 work only; existing 2.x docs, source, assets, packages, Dev/main and deployments remain unchanged.


### Basic Shapes (#489) — Circle, Line and Rect live parameter composition

- Preserve the existing Circle, Line and Rect public component APIs and SVG semantics. The shared Diagram/DrawingCanvas/ElementHost behavior and dynamic model synchronization remain owned by #488; no duplicate infrastructure, public API or JavaScript is added here.
- Add the interactive `/components/basic-shapes` showcase with 22 controls for the public direct parameters, including live geometry/style changes, plus responsive layout, RTL, Light/Dark and keyboard-focus coverage.
- Add source-backed v3 component documentation, design/API and API/asset inventories, a task-specific Skill, regression coverage and migration record M83. Basic Shapes #489 is M82; Chart Dataset #509 remains M81; AccordionPanel #507 remains M80.
- This is unreleased bluent-v3 development only. Stable 2.x documentation, sources, packages, Dev/main branches, releases and deployments are unchanged.

### MdiTab / MdiTabList (#492) — multi-document lifecycle and accessible tab actions

- Preserve the existing public MDI component/service API while making document lifecycle and CommandManager subscriptions safe across parameter replacement, missing parent cascades and disposal.
- Correlate tabs and document events by stable TabId, avoid mutating caller-owned dynamic parameters, and dispatch state notifications through the Blazor renderer.
- Render close actions as siblings to native tab controls, preserve tab/Overflow identity and focus behavior, remeasure Overflow on child changes, and add English/Persian accessible labels.
- Add the multi-document MDI showcase and Production acceptance route, canonical v3 docs, Penpot-backed design/API review record, API inventory, M79 migration entry, task Skill and retained browser evidence. This remains unreleased v3 work; released 2.x source, docs and packages are unchanged.

### ToolbarButtons (#493) — CommandManager state, lifecycle and icon-only naming

- Preserve the existing Save/Undo/Redo helper API while refreshing all three buttons from CommandManager command and save-point notifications. Undo/Redo now immediately reflect Reset().
- Marshal helper notifications through the Blazor renderer dispatcher, switch subscriptions safely when a document supplies a new CommandManager, and dispose event subscriptions deterministically.
- Use the caller-localized Tooltip as the accessible label fallback for icon-only helpers, without adding public parameters.
- Add a dedicated interactive document editor showcase, Persian RTL example, canonical v3 reference, Penpot-backed design/API contract, source/asset inventory, M78 migration note, task Skill and retained evidence. This is unreleased v3 work; legacy 2.x assets remain unchanged.

### Gauge (#487) — dynamic SVG configuration and meter accessibility

- Preserve Gauge's existing consumer API while applying live configuration changes to the SVG instance; value-only changes keep the current instance and animation policy.
- Render a named host-owned meter with range/current-value ARIA, expose resolved FormatValue through aria-valuetext, and mark the SVG itself decorative. Validate finite range/value, positive radius and threshold colors.
- Apply existing Fluent palette/neutral tokens, responsive SVG sizing and deterministic theme/interop disposal. Add the dynamic Gauge builder and source-backed reference, design/API contract, API inventory and evidence record.
- This is unreleased v3 work. Existing 2.x docs, source and package assets remain unchanged.

### HierarchyTreeBrowser (#491) — named Tree root and refresh lifecycle

- Forward safe unmatched attributes to the shared Tree root so consumers can provide the required accessible name while Tree retains ownership of structural roles and focus behavior.
- Prevent stale asynchronous child-provider results from replacing newer data after overlapping loads, collapse or disposal; snapshot recursive refresh registrations while awaiting child providers.
- Add a dedicated v3 hierarchy-tree showcase, canonical reference, Penpot-backed design/API contract, API/asset inventory, migration entry, task Skill and retained evidence. `HierarchyItemBrowser` remains separately routed to #539; legacy 2.x docs and packages are unchanged.
- This is unreleased v3 development; browser/render-mode and hosted exact-head acceptance are still tracked separately.

### AudioCapture (#485) — microphone lifecycle and MIME correctness

- Preserve the existing public AudioCapture parameter and callback surface while making `Format` a preferred MediaRecorder MIME type, falling back safely when unavailable and reporting the actual encoder MIME on recorded audio.
- Improve MediaRecorder capability detection, internal permission/device/runtime failure classification, track disposal, async getUserMedia/disposal races, object URL revocation and disconnected-circuit cleanup.
- Add polite status messaging, English/fa-IR resources, responsive native playback styling, an expanded audio-capture showcase, canonical v3 documentation, design/API inventory, task Skill and retained issue evidence.
- This is unreleased v3 work only; existing 2.x consumer docs and assets are unchanged.


### DockPanel (#482) — named dock areas and synchronized Pinned/Floating surfaces

- Correct registration moves, active-panel ownership and service cleanup; make DockBar and DockContainer event subscriptions renderer-dispatched and disposal-safe.
- Synchronize Pinned/Floating mode across same-name containers while retaining the existing IDockService surface and original DockAreaUpdateEventArgs(string) CLR constructor. Add only the additive DockContainer.DockModeChanged binding callback and event mode payload overload.
- Add named group/region semantics, icon-only toggle names, localized More/Close/mode labels, logical RTL positioning, reduced-motion and forced-colors styling.
- Expand the workspace demo with independent navigation/inspector/diagnostics dock areas, nested docks, dynamic registration/disposal, host theme/RTL/density switches, and a Virtualize feed inside DockPanel content.
- The delegated AI review reconciled all four owned Penpot page 92 boards with the implementation: anatomy/API ownership, Pinned/Floating and lifecycle, native toggle/group and labelled-region semantics, keyboard behavior, RTL, neutral theme tokens, focus, forced-colors and reduced motion. The boards remain DRAFT in Penpot; no independent human designer sign-off or pixel-diff certification is claimed. Pre-integration verification recorded focused renderer/service tests 7/7, full Release solution build with 0 warnings/errors, 678 tests, production Chrome 33/33 and Edge 33/33. After syncing the current `bluent-v3` base, Release solution build again passed with 0 warnings/errors, all 683 tests passed, and Chrome/Edge production probes were rerun at 33/33 each. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver were not performed.
### Wizard (#479) — guided multi-step workflows

- Preserve the existing Wizard/WizardStep direct public parameters. Improve progress to semantic ordered-list markup with a single current-step marker, native optional title buttons and stable named/focusable panels.
- Await parent-owned CurrentStepChanged and Next/Previous callbacks before committing navigation; reconcile dynamic step insertion/removal and active-panel focus. Correct initialization when CurrentStep is non-zero before nested steps register.
- Rework Horizontal/Vertical progress layouts using logical Fluent semantic tokens, responsive reflow, RTL, focus-visible, reduced-motion and forced-colors behavior. Add English/fa-IR progress labels and a dedicated demo.
- Document the v3 Orientation visual migration and DeferredLoading child-subtree lifetime. No validator, completion-state, persistence, provider, routing or keyboard API is added; existing 2.x docs and packages remain untouched.
- Focused `WizardRenderSemanticsTests`: 15/15; full Release solution: 647/647 tests and 0 warnings / 0 errors. Production Chrome InteractiveServer and InteractiveWebAssembly local browser probes: 30/30 assertions each, with full AX trees and desktop/mobile screenshots. Edge, native Windows contrast, spoken AT and hosted exact-head CI remain separate acceptance gates.

### Calendar (#478) — date grid semantics and awaited adjacent-month selection

- Preserve the existing Calendar<TValue> direct parameter and CalendarMode surfaces. Add no provider, event collection, virtualization, loading/error or density API.
- Await MonthChanged after switching the visible month and before committing a date selected from an adjacent-month cell; same-month updates remain silent. Restore standalone grid focus only after the parent-controlled SelectedDateChanged callback completes.
- Place selected state on the date gridcell, keep native day buttons free of aria-pressed, and expose full weekday and year-choice names.
- Expand the calendar showcase, source-backed v3 reference, design/API contract, migration note, task Skill and retained local evidence. Chrome/Edge × WebAssembly/production InteractiveServer adjacent-month and keyboard-focus tests pass 54/54 locally (13 per WebAssembly cell, 14 per Server cell including SignalR HTTP 101).
- The canonical Penpot file is Bluent v3 Design System (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page 92, with four editable DRAFT boards. Delegated AI parity review compared the boards with the implementation and live demo across anatomy/API ownership, Pinned/Floating lifecycle, keyboard/ARIA, RTL, Light/Dark, desktop/390px, focus, tokens and reduced motion. This is not independent human designer sign-off or pixel-diff certification. Exact-head hosted CI on `f4e0e66420313033348b7fa703cdc45328e4c614` passed all 14 workflows; Compatibility Browsers finished 29 successful jobs and one issue-scoped DataPager skip, including the successful Chrome/WASM retry. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver were not performed. This is unreleased v3 work; stable 2.x files/packages remain unchanged.

### DataPager (#476) — bounded navigation, callback ownership and URL semantics

- Preserve the existing 18 direct parameters while correcting parent-owned asynchronous callback navigation, local uncontrolled state and exact configurable URL query-key behavior. Preserve repeated unrelated query pairs and fragments; keep native anchors and native disabled boundary buttons.
- Bound page-number rendering to 1–100, normalize page positions, use wide arithmetic for extreme page counts, and expose a named navigation landmark with exactly one `aria-current="page"` plus localized icon-only names.
- Add the callback/URL/boundary/RTL/custom-label/custom-icon/zero-page/Int32-maximum showcase, canonical reference, Penpot design/API contract, task Skill, M65 migration record and dedicated issue evidence. No page-size, total-items, data-fetch, loading, empty/error or virtualization API is added.
- Focused renderer tests: 20/20; full Release solution: 623/623 tests and 0 warnings / 0 errors. Windows Chrome/Edge × WebAssembly/production InteractiveServer: 92/92 assertions across four cells; generic browser compatibility matrix 4/4; 68/68 PR checks passed. Hosted JSON reports and 16 screenshots are retained under `docs/v3/quality/evidence/issue-476/browser-windows/`.
- Unreleased v3 task-branch work only; the released 2.x DataPager reference and package remain unchanged. Browser forced-colors/reduced-motion and Chromium AX inspection are emulated/diagnostic, not native OS contrast, spoken screen-reader or WCAG certification.


### DataList (#475) - collection/provider-backed virtualized selection

- Preserve the existing DataList-owned parameters and `RefreshDataAsync()` method. Add a mutually exclusive collection/provider contract, cancellation-aware range loading, localized loading/empty/error states, and stable selection snapshots. Retain the legacy `SelectedData`/`SelectedItem` behavior and the inherited `IAsyncDisposable` contract; no public DataList API member is added.
- Add named listbox/option versus static list/listitem semantics, fixed 56px virtualized rows, and absolute-index Home/End/ArrowUp/ArrowDown navigation across a 1,000-record provider. Non-selectable rows may host native actions; selectable option templates remain presentational.
- Add the collection/provider demo, canonical v3 reference, design/API contract, task Skill, migration M66 and runtime evidence. On the rebased head, Release build is clean, the compiled CLR export snapshot passes without API changes, and 632/632 .NET tests pass. Chrome/Edge local checks cover selection, keyboard boundaries, provider retry, RTL and responsive overflow. Native Windows Contrast Themes, spoken assistive technology and production InteractiveServer/hosted exact-head acceptance remain separate gates. Released 2.x packages are unchanged.

### Tree (#477) — hierarchy semantics, keyboard focus and checkbox state

- Preserve the source-backed Tree / TreeItem parameter and callback surfaces, including the SharedContext CascadingParameter and the existing compiled CLR contract. Add a named role=tree root, treeitem / group hierarchy semantics, level/position metadata, branch-only expanded state and a single roving Tab stop without inventing aria-selected.
- Add tree-owned ArrowUp/Down, ArrowLeft/Right (RTL-aware), Home/End, Enter, Space-in-checkbox-mode and locale-aware type-ahead behavior. Keep focus, activation/navigation and checkbox state distinct; preserve native Href/Target links and existing cascade modes.
- Await checkbox propagation and item callbacks, reject drag/drop onto self/descendants, reconcile parent/DnD registrations and restore focus after collapse, expansion rendering and dynamic active-node removal. Queue child focus until the expanded child group is visible.
- Correct no-checkbox row geometry, add RTL/keyboard demo coverage, the canonical v3 reference, API/asset inventory, design contract, task Skill, Migration M64 and retained four-cell browser evidence. Reduced-motion disables Tree expander transitions and animations; no new public selection/provider/async-loader/density API is introduced.
- Local Chrome/Edge × WebAssembly/production-published InteractiveServer matrix passes 98/98 assertions (25/25 per WebAssembly cell; 24/24 per Server cell). Focused Tree HtmlRenderer/API tests pass 7/7; full Release solution tests pass 603/603 with 0 warnings / 0 errors. Native OS Contrast Themes, spoken AT, independent human design sign-off and built-in accessible virtualization are not claimed; exact-head hosted CI and PR acceptance remain pending.

### Toast (#470) — transient feedback, announcement semantics and bounded stacks

- Preserve the three existing `IToastService.ShowAsync` overloads, the public `Toast` component parameter surface, and the public `ToastConfiguration` `Duration` / `Placement` surface. Carry the string configurator intent internally and project root announcement semantics through existing `Toast.AdditionalAttributes`; no new public component/configuration API is added.
- Pre-render 24 stable polite `role=status` slots (four per placement) for None/Info; render Success/Warning/Error as sibling `role=alert` nodes outside the empty polite slots, with atomic announcements. This prevents a single urgent message from being observed by both live regions. Preserve focus and non-modal behavior; pause auto-dismiss on pointer hover and keyboard focus; make animation completion and close result one-shot.
- Marshal service events through the Blazor renderer dispatcher, complete pending tasks deterministically when there is no container / on disposal, and cap each placement at four visible Toasts (oldest same-placement item completes with null when evicted).
- Rework stacks to 16px flex gap, logical RTL placement, responsive 380px maximum width, semantic neutral theme surfaces, reduced motion and forced-colors support. Expand `/components/toasts`, add the canonical v3 reference, API/asset inventory, Figma-backed draft design contract, migration M60 and task Skill.
- Preserve the source's legacy 2500ms direct/configuration and 3500ms string-configurator defaults; Fluent 2's approximately seven-second passive recommendation remains a documented design deviation pending decision. No stable 2.x docs/assets, package, release or deployment is changed.
### Overflow (#472) — shared adaptive composition lifecycle

- Preserve Overflow as a public abstract composition base; keep the consumer API with Toolbar / ToolbarButton / ToolbarDivider and TabList / Tab.
- Retain and dispose the host ResizeObserver and menu MutationObserver through an idempotent JS cleanup call. Dispose the JS instance before releasing its .NET object reference and module.
- No direct public API, variant, service, token or 2.x release change is introduced. This is an unreleased v3 task-branch change.

### NavList (#466) — semantic navigation and nested disclosure

- Preserve the existing direct and inherited `NavList` / `NavItem` public API. Replace the private clickable `div` hierarchy with a named native `nav`, semantic nested lists, native route anchors and separate native disclosure buttons (`aria-expanded` / `aria-controls`); route links and disclosure controls remain siblings when a group also has a destination.
- Add root-scoped Escape handling with nearest-group collapse, nested focus restoration, focus-out collapse and explicit async disposal of the JS listener/module/callback reference. Keep natural browser focus order; do not introduce menu roles, roving tabindex, a focus trap or a NavList-owned overlay.
- Expand `/components/nav-lists` with route, nested, compact, disabled, item-action, RTL and Drawer-owned navigation scenarios. The Drawer fixture exercises modal ownership, initial focus, and `AutoCloseDrawer` behavior.
- Local evidence: focused renderer **8/8**, Chrome/WASM **19/19**, merged List #468 Chrome/WASM **20/20**, headed macOS keyboard **13/13 trusted key events**, headed Chrome Drawer auto-close **pass** (250ms fade-out/animationend, dialog removal and launcher focus restoration), reduced-motion fallback **pass**, JS/Sass builds, public inventory/API contracts, package boundary, interaction primitives, docs/Skill contracts and Release builds for Bluent.UI/Demo.Pages/Demo/SSR all pass; builds are **0 warnings / 0 errors**. Chrome emulation also confirms the Dark + Forced Colors focus outline resolves to system `Highlight`.
- Shared Popover: harden asynchronous focus restoration with a monotonic generation token so delayed hide acknowledgements from older surfaces cannot steal focus after a newer surface opens and closes. Local Chrome Popover runtime: WASM **124/124 × 3**, production InteractiveServer **93/93**; the previously failing Windows exact-head job must be rerun.
- Update the Popover bundle contract and mutation tests for the Map-backed focus generation guard. Exact Node 24 CI rebuild is reproducible with zero dist diff; bundle contract **33/33** and Label contract **11/11** pass.
- Cross-feature integration: after merging List #468, register both `ListKeyboard` and `NavListKeyboard` in the shared script entry point, rebuild the ESM/global outputs, and synchronize the generated `wwwroot` package bundles. Revalidated NavList **19/19**, List **20/20** and Popover **124/124 WASM / 93/93 InteractiveServer** against the synchronized package assets.
- Exact-head hosted CI, Penpot maintainer sign-off and native OS Contrast Themes/spoken AT remain open. No stable 2.x/Dev source, NuGet publication, release or deployment is changed.
### List (#468) — semantic modes, selection keyboard and navigation

- Preserve the ItemsList/ListItem public parameters while introducing explicit listbox/option semantics for Single and Multiple, and native ul/li/a or ul/li/button semantics for navigation and None mode.
- Add roving focus, Arrow/Home/End/Space behavior, stable SelectedItemsChanged snapshots, accessible names, theme/RTL/focus/reduced-motion/forced-colors styling, and a scoped keyboard scroll guard.
- Preserve DataList and DropdownList internal composition; adapt HierarchyItemBrowser; add controlled-selection showcase and renderer/browser regression coverage.
- Local Chrome/Edge × WebAssembly/production InteractiveServer matrix: 80/80 assertions; no console/network failures. Native Windows Contrast Themes, spoken screen-reader acceptance and independent human design sign-off remain unverified.

### BreadcrumbItem (#511) — current-page semantics and decorative separators

- Preserve the existing Title, Href, Target and Icon API. Ancestor destinations stay native anchors; a null/empty Href now renders a non-interactive current item with aria-current="page" on its owning list item.
- Hide separator list items and redundant icons from the accessibility tree. Correct the separator class spelling; inherit size, direction and root focus/scroll behavior from Breadcrumb #467.
- Record three editable Penpot Page 84 boards as AI REVIEWED · ACCEPTED after delegated source/design/API parity review; add the v3 child reference, design/API contract, source inventory, migration M54, task Skill, renderer regressions and LTR/RTL showcase. Native Windows 11 + Edge + production InteractiveServer High Contrast on the combined preview passes 17/17; native spoken NVDA/Narrator/VoiceOver remains untested. The child package stylesheet is reproducibly minified by BundlerMinifier.


### Breadcrumb (#467) — edge-safe focus indicator and scrollable trail

- Reserve a 5px scrollport inset on every edge, with compensating block-axis margins, so the 2px focus outline plus 2px offset remains visible at the first and last horizontal scroll positions.
- Verify focused-link ring geometry at both scroll limits in Chrome and Edge across WebAssembly and production-published static SSR. Preserve the existing public API and native link/Tab behavior; no custom keyboard JavaScript or overflow-menu API is added.
- Browser matrix: 18/18 assertions in each of four cells (72/72 total), with 28 PNG captures and four JSON reports. Child current-page and separator semantics are now supplied by #511, merged into bluent-v3 by PR #617; spoken AT, independent design approval and PR #616 review remain outstanding.
### DropdownSelect (#463) — selected-value disclosure and multi-value synchronization

- Retain the existing DropdownSelect/DropdownList public parameter surface; render a native Button trigger that remains a stable component instance across empty/single/multiple selection, and let the shared Popover own disclosure and dismissal lifecycle.
- Keep trigger, selected Tags and clear actions as sibling controls; localize the clear/trigger accessible names in English and fa-IR. Honor CanClear/HideClear for both single and multi selections.
- Hydrate initial and externally changed DropdownList.Values through ItemProvider and emit detached callback snapshots. DropdownList now owns named listbox/option semantics and Blazor-managed Arrow/Home/End/Page/Enter/Space navigation through its virtualized items; generic DropdownSelect fragments remain consumer-owned.
- Add logical RTL, focus-visible, disabled/invalid, forced-colors and reduced-motion styling using existing tokens. Trigger/clear keep the Button brand focus ring; the listbox uses a matching token with dark-theme fallback. Base field height remains 32px with no public Size/Density API.
- Add the owned Penpot Page 80 design review (four editable AI-reviewed boards), v3 component reference, design/API contract, complete source-audited API/callback/type/asset inventory, M49 migration record, task Skill, focused 7/7 renderer tests and `/components/dropdown-selects` showcase. Full Release solution build passes with 0 warnings/errors; full tests pass 494/494; docs/Skill/link guards pass. Chrome/Edge × WebAssembly/production-published InteractiveServer browser matrix passes 208/208, with all 12 placement values measured in centered LTR and scoped RTL. Shared Menu runtime regression passes 160/160. Native Windows High Contrast Black and White each pass 38/38; NVDA 2026.3.2 passes 39/39 with 13 captured speech-engine utterances and 5/5 required control announcements. Exact-head GitHub Actions on `e9e3df811fb02b3e6df6081ff5cb4c901a4af3e4` passed 14/14 workflows, including 36/36 compatibility jobs. Narrator/VoiceOver, physical hardware-keyboard testing, exhaustive viewport-edge/clipping/scroll permutations and pixel-diff certification are not claimed. PR #610 is ready for Review against `bluent-v3`; work remains unreleased and isolated to `v3/issue-463-dropdownselect`, with stable 2.x unchanged.
### Drawer (#460) — Fluent-aligned surface composition and opt-in modal accessibility

- Preserve the existing DrawerPosition/DrawerSize values and IDrawerService overloads. Add explicit AccessibleName/AccessibleDescription, localized CloseButtonLabel, opt-in EnableModalKeyboard, InitialFocusTargetId and ReturnFocusTargetId configuration.
- Extend DrawerContent with a FooterContent slot; keep header/footer fixed while the body scrolls. Preserve Overlay and Drawer as sibling surfaces and use the shared #418 Dialog/Drawer modal owner for Escape, Tab/Shift+Tab containment, background inertness and nested focus ownership.
- Correct axis-specific geometry: Start/End Full uses viewport inline size; Top/Bottom Full uses viewport block size. Medium/Large side sizing is 592/940px. Add logical RTL positioning, responsive in-flow behavior, reduced-motion and forced-colors accommodations.
- Add the canonical v3 Drawer reference, design/API contract, source-checked public API/asset inventory, task Skill, interactive accessible-modal/footer/nested/portalled Popover/overflow/Dark-RTL demo and focused renderer tests. Surface AccessibleName is always an explicit aria-label; the visible DrawerContent heading is not inferred as the surface name. The compiled CLR baseline update is restricted to Drawer (+6 parameters, +2 methods) and DrawerContent (+2 parameters); no previous public member or shared base changed. Its exact-shape regression and canonical checker pass on the Release assemblies. The 18-test compiled-contract regression suite passes, and the canonical Release metadata check confirms 140 types / 825 component properties / 200 methods. Local checkpoint: full Release solution build 0 warnings/0 errors, full solution tests 487/487, focused Drawer HtmlRenderer tests 11/11, Demo.Pages Release build 0 warnings/0 errors, v3 docs/Skills contracts 0 findings, Overlay regression 6/6, Sass compilation, JavaScript syntax and diff check pass. A partial pre-fix Chrome/Debug WebAssembly run validated the named modal and Tab/Shift+Tab containment, then exposed close-label/callback defects; both were fixed and covered by renderer regressions. A targeted post-fix Chrome/Debug WASM smoke on 2026-12-07 verified the named dialog surface, fixed header/footer and long scroll body, explicit close, detached Popover dismissal before its parent, nested Drawer close while preserving its parent, and scoped Dark/RTL Drawer Escape dismissal. The typed object? callback removed the prior runtime exception; diagnostics still reported one unidentified network 404 without a Blazor/JS exception. Final Tab/Shift+Tab and active-element focus-return assertions, Edge, native high-contrast, spoken AT and pixel-diff remain outstanding. Exact-head hosted CI and final PR review also remain outstanding. The Penpot page title is AI REVIEWED, but the three boards remain DESIGN DRAFT; no independent human design signature or pixel-diff certification is claimed. This is unreleased work on v3/issue-460-drawer; stable 2.x sources/packages are unchanged.

### MenuItemGroup (#527) — named structural grouping for Menu commands

- Preserve the source-backed required Title and optional ChildContent API, plus inherited Bluent base behavior; render one named role=group wrapper without a focus stop, item role or independent keyboard handler.
- Keep MenuList as the sole owner of parent menu traversal; grouped MenuItem descendants remain in DOM-order navigation and existing item/Popover behavior is unchanged.
- Add English and Persian RTL group demos, the auditable API-to-demo coverage matrix, canonical reference, design/API and asset inventories, migration M100, task Skill, focused renderer tests and retained dual-render-mode browser evidence.
- Release verification: focused tests 4/4; full Release solution 0 warnings/errors and 924/924 tests; Demo.Pages and Demo.SSR builds also pass with warnings as errors; Chrome InteractiveWebAssembly and production InteractiveServer probes each pass 55/55. Docs contract, Skills contract, 573 Markdown links and public component inventory pass. Exact-head hosted CI passed 12/12 workflows (63 successful checks, 4 intentional skips, 0 failures/pending). Squash-merged into unreleased bluent-v3 via PR #695 as f63807a59540e612ce706520a317322db0ae3405 on 2026-12-18; stable 2.x remains unchanged. Native OS contrast, spoken AT, human designer sign-off and pixel-diff certification are not claimed.
### MenuList (#462) — list navigation, language-aware typeahead and focus visibility

- Keep the single existing `ChildContent` public parameter and inherited base contract; preserve the one named `role="menu"` node and route-level ownership split between Menu #461, MenuList #462, MenuItem #517 and shared Popover mechanics.
- Use the current direct menuitem DOM sequence (excluding nested lists and hidden/inert entries); disabled menuitems remain focusable in v3 traversal but are guarded against activation by the #517 item contract. This is an intentional v3 keyboard-sequence change; stable 2.x is unchanged.
- Normalize typeahead to NFC and locale-aware lowercase, resolve accessible labels instead of decorative glyphs, map Arabic Yeh/Kaf to Persian Yeh/Kaf only in `fa`, and preserve the 700ms buffer/repeated-character behavior.
- Synchronize scoped `lang` as well as `dir` through detached Popover surfaces; add MenuList `:focus-visible` and browser forced-colors `Highlight` styling without adding a public token or density API.
- Local focused Chrome Production-host evidence: 128/128 assertions across InteractiveServer and InteractiveWebAssembly for the managed Button dropdown. Edge, all host compositions, native Windows Contrast Themes, spoken AT and pixel-diff parity are not claimed; see the #462 evidence ledger. This work remains unreleased on `v3/issue-462-menulist`.

- Local focused Chrome Production-host evidence: 152/152 assertions (76 per renderer) across InteractiveServer and InteractiveWebAssembly for the managed Button dropdown, including live child mutation and typeahead repeat/timeout cases. Edge, all host compositions, native Windows Contrast Themes, spoken AT and pixel-diff parity are not claimed; see the #462 evidence ledger. This work remains unreleased on `v3/issue-462-menulist`.### Overlay (#458) — full-viewport scrim

- Preserve the direct `ChildContent` and `OnClick` API and inherited Bluent base surface; do not turn the scrim into a modal/focus/keyboard owner.
- Replace the hard-coded background with the existing `--colorBackgroundOverlay` token (Light 40% black / Dark 50% black), retaining viewport coverage, stacking, fade timing and reduced-motion behavior.
- Document root click bubbling from ChildContent; demonstrate consumer-owned `@onclick:stopPropagation` and a named modal Dialog with opt-in accessible name/description, Escape and focus return in `/components/overlays`. Drawer semantics/focus/Escape remain separately tracked in #460.
- Add the canonical v3 record, Figma design/API contract, API/asset inventory, migration entry M45, task Skill and source/renderer regression tests. This work remains unreleased and isolated to `v3/issue-458-overlay`; Chrome/WASM verification is 21/21 and exact-head hosted CI on `029d4fdc` is 49/49. The Figma board includes editable responsive/RTL/forced-colors specimens; its Segoe UI/Inter typography mismatch is recorded for independent human visual review. Targeted native High Contrast/NVDA evidence is scoped in the evidence README; independent design approval remains open.

### Popover (#457) — anchored contextual surface

- Preserve the existing public Blazor API, 12 placements, three appearances and explicit caller-owned surface semantics; correct the missing-service diagnostic to name `IPopoverService`.
- Expand `/components/popovers` with interactive coverage for all placements, optional arrow, trigger-width matching, bounded structured content and nested surfaces; add the canonical v3 record, design/API contract, complete public API/event/type/asset inventory, migration M44 and task Skill.
- Add four editable Penpot Page 76 boards for anatomy/API, placements/appearance, interaction/accessibility and theme/responsive/RTL; delegated AI/agent self-review is complete and all four carry AI REVIEWED · DESIGN ACCEPTED status. This is not an independent human designer signature or pixel-diff certification.
- Acceptance evidence: Release solution build 0 warnings/0 errors; full solution tests 467/467; focused Popover tests 9/9; JavaScript bundle 26/26; foundation compatibility 5/5; Docs/Skills/link contracts passed. Real Chrome/Edge browser evidence is 394/394 with 18 validated PNG captures. Native Windows High Contrast Black/White passed with the detached Popover open; NVDA 2026.3.0.58174 Speech Viewer confirmed trigger expanded/collapsed, detached grouping, Switch name/on/off and Escape focus restoration. Windows and NVDA settings were restored. Exact-head GitHub Actions on 31f618de2cf38796ba309ffa2a14f188bb00722d: 56/56 success, zero failures. See docs/v3/quality/evidence/issue-457/acceptance-2026-12-06/README.md. No stable 2.x change or package release is included.
### Stack (#455) — flex layout and axis-specific spacing

- Preserve the existing orientation, physical-axis alignment, Fill, Wrap, Reverse, Overflow, child-content, inherited common and Tooltip contracts.
- Add nullable `HorizontalGap` / `VerticalGap` parameters for CSS `column-gap` / `row-gap`, accepting theme spacing variables or CSS lengths. Null values preserve existing consumer utility-class gap behavior.
- Add the `bui-stack` flex root styling and explicit normal row direction; keep RTL host-owned, keep Reverse explicit, and avoid generated roles or composite keyboard behavior.
- Expand `/components/stacks` into an interactive parameter playground with token gaps, wrap, overflow, RTL, child keyboard order and Tooltip. Add the canonical v3 record, design/API contract, task Skill and migration entry M41.
- Focused renderer tests pass 11/11, including culture-invariant CSS values and conditional Tooltip focusability. Chrome production-published InteractiveServer and WebAssembly probes pass at 320px with no viewport overflow and clean final diagnostics. Edge was unavailable; dark/forced-colors, native OS contrast, spoken AT and exact-head hosted CI remain separate acceptance gates. This is merged into `bluent-v3` but remains unreleased; stable 2.x sources and packages are unchanged.

### Card (#452) — composition and native interaction semantics

- Preserve the existing direct API, enum values, child slots and inherited component surface. Distinguish static/composite group, whole-card button-like action, selectable checkbox and native anchor semantics; `Href` takes precedence over button/checkbox interaction.
- Add document-level Enter/Space activation, disabled action/link safeguards, tooltip keyboard discovery, component-owned root semantic attributes, focus-visible/RTL/Dark/reduced-motion/forced-colors styling, and keep contextual child actions available to keyboard and assistive-technology navigation.
- Add the `/components/cards` gallery, production InteractiveServer fixture, canonical component record, Figma fallback design/API contract, task Skill and migration entry M38. Demo preview artwork uses inline SVG to remain self-contained in WebAssembly and published Server hosts.
- Local evidence (2026-12-05): 10/10 focused renderer tests, 427/427 full solution tests, 0-warning/error full Release build, and Chrome/Edge × WebAssembly/production InteractiveServer 96/96 browser assertions. Four JSON reports and twenty PNG captures are stored under `docs/v3/quality/evidence/BLUENT-CARD-*`.
- Browser forced-colors is emulation, not native Windows Contrast Themes; Chromium AX-tree is not spoken AT. Screenshots are diagnostic, not pixel-diff certification; Figma boards remain Draft. No independent human design sign-off or stable 2.x changes are claimed. Exact-head hosted CI awaits the task PR.

### ProgressBar (#449) — determinate range semantics and accessible task progress

- Preserve the existing Value, Message, Icon, Color, Size and Indeterminate parameters/enums; add no task lifecycle, delay, busy, overlay or cancellation API.
- Expose truthful role=progressbar min/max/now semantics; visible Message names the range and message-less use requires a consumer aria-label/aria-labelledby. Indeterminate omits aria-valuenow and percentage width; icon is decorative and the component remains non-interactive.
- Clamp visual and accessible determinate values consistently (NaN → 0; infinities to range endpoints) and serialize with invariant culture. Add RTL logical fill/motion, reduced-motion one-cycle and forced-colors system palette/track outline behavior.
- Add a live value/color/size/indeterminate playground, semantic-state examples, RTL Persian composition, canonical docs/design record, task Skill and migration entry M39.
- Local evidence: focused HtmlRenderer 17/17; full Release solution build 0 warnings / 0 errors; full solution tests 425/425; Chrome/Edge × WebAssembly/production-published InteractiveServer 48/48 (12 per cell), four JSON reports and twenty PNG captures. Browser-emulated Forced Colors is not native Windows Contrast Themes; spoken AT is not claimed. Exact-head hosted CI is pending the task PR; no stable 2.x change or release is included.
### Spinner (#448) — indeterminate activity and accessible status

- Preserve the existing Appearance, LabelPosition and Size enums/defaults and optional Label; retain all eight sizes and four label positions without introducing delay, progress, overlay, busy or cancellation APIs.
- A non-empty visible Label names role=status through aria-labelledby; the ring is decorative. An unlabeled Spinner stays visual-only and the host owns any needed announcement and aria-busy region.
- Add reduced-motion static-ring and forced-colors system-color fallbacks, logical layout/dir=auto, a live public-parameter playground, canonical v3 component/design records and migration entry M35.
- Focused HtmlRenderer tests: 6/6; full Release solution build: 0 warnings / 0 errors; full solution tests: 409/409. Chrome/Edge × WebAssembly/production-published InteractiveServer local browser matrix: 48/48, with four JSON reports and twenty PNG captures. Browser-emulated forced-colors is not native Windows Contrast Themes; spoken AT and independent human/pixel-diff design acceptance are not claimed. Exact-head hosted CI remains pending the PR; no released 2.x changes are claimed.
### Tag (#447) — Fluent 2 dismissal and InteractionTag semantics

- Preserve the existing Tag parameters; add DismissButtonAriaLabel and localized English/Persian dismissal names.
- Use a single native button for a dismiss-only Tag, one native button for a primary-action-only Tag, and two sibling buttons for the combined InteractionTag; retain consumer ownership of collection removal.
- Add logical RTL styling, wrapping (no truncation), Tooltip-aware focus behavior, disabled handling, reduced-motion/forced-colors CSS accommodations, and the owned Penpot page 69 proposal.
- Add the /components/tags showcase, InteractiveServer fixture, canonical docs/API contract, task Skill and migration entry M34. Validation: 16/16 focused HtmlRenderer tests, 403/403 full solution tests, 14/14 compiled API contract tests, 112/112 Chrome/Edge × WebAssembly/InteractiveServer browser assertions and clean docs/Skill/link guards. The compiled CLR census records the additive DismissButtonAriaLabel parameter as the only Tag API delta. Native OS contrast, spoken AT and independent human Penpot sign-off remain unclaimed; exact-head hosted CI awaits the PR.


### Avatar (#446) — identity fallback and accessible interaction

- Render one identity layer at a time with Blazor-owned image-error fallback: loaded image, explicit/name-derived initials, typed icon, then neutral empty marker.
- Derive a root accessible name from aria-labelledby, aria-label, Name or displayed Initials; keep nested image/icon content decorative.
- Use a native button only for OnClick/Popover, require an accessible name for interactive instances, and retain a keyboard focus path for inherited Tooltip.
- Add InitialsSeparator while retaining InitialsSeperator as an obsolete compatibility alias. Preserve all 14 legacy size values, Circle/Square, Color/AutoColor behavior and existing Popover ownership.
- Add the source-owned Penpot page 68, canonical v3 component record, API/migration contract, showcase, focused renderer tests and Chrome/Edge x WebAssembly/InteractiveServer evidence.
- No Presence/Activity API, global token addition, stable 2.x change, package publication or deployment.

### RangeSlider (#443) — dual-thumb numeric interval

- Preserve the ValueRange<TValue> model and existing Min/Max/Value/ValueChanged/ThumbSize signatures; add Step, orientation, size, disabled, endpoint labels/value text and optional visible output.
- Implement stable lower/upper identities, non-crossing clamp-at-equality behavior, dependent per-thumb ARIA ranges, keyboard and pointer operation, RTL/vertical semantics, localized default endpoint names and explicit JS/pointer cleanup.
- Add semantic token styling, Medium/Small hit-target minimums, browser-emulated Forced Colors and reduced-motion support, plus five interactive examples and a production-published InteractiveServer fixture.
- Add canonical docs, task Skill, migration entry M30 and dedicated evidence. Native OS/screen-reader certification, EditContext/form validation support and broad Component Lab completion are not claimed.
- No 2.x, Dev/main, stable v3 release, NuGet publication or deployment changes are part of #443.

### Slider (#442) — single-value control

- Preserve the generic numeric Min, Max, Value, ValueChanged and ThumbSize API and add optional Step, Disabled, Label, ValueText, ShowValue, Orientation and Size.
- Add pointer geometry based on viewport-relative client coordinates, RTL-aware horizontal movement, vertical behavior, keyboard Arrow/Home/End handling, semantic slider ARIA, disabled focus behavior and disposable pointer/keyboard listeners.
- Add a current-culture visual value output while retaining invariant numeric aria-valuenow, plus browser-emulated Forced Colors and reduced-motion styling.
- Add an interactive WebAssembly showcase and a production-published InteractiveServer fixture.
- No 2.x source/package changes, stable v3 release, NuGet publication, or Dev/main merge is part of this entry. The two-thumb RangeSlider remains separate issue #443.

### FileSelect (#444) — native browser file selection and aggregate-cap behavior

- Preserve the existing FileSelect public parameter/callback/method shape and SelectedFile(IBrowserFile) model; do not add a public Multiple parameter.
- Enforce MaxFiles cumulatively across picker openings and removal/reselection. Reject an over-capacity incoming batch atomically, preserve prior selections and show localized accessible feedback; retain single-file replacement semantics and make non-positive limits zero capacity.
- Await selected/removed callbacks in a deterministic order, provide copied final OnChange snapshots, filename-specific localized remove names, and logical focus restoration.
- Add a dedicated /components/file-selects showcase, an expanded Component Lab synthetic-file workflow, English/Persian resources, canonical v3 reference, Fluent composition/API crosswalk, task Skill and migration entry M31.
- Local evidence: focused renderer/contract tests 21/21; Release library and Demo.Pages builds 0 warnings/errors; Chrome/Edge × WebAssembly/production-published InteractiveServer Component Lab matrix 4/4. The browser probe injects deterministic synthetic files into the real Blazor InputFile event; it does not exercise the native OS picker, spoken AT or consumer upload endpoint security.
- No stable v3 package, 2.x source/package change, Dev/main merge, NuGet publication or deployment is part of #444.

## 2026-12-05 — ActionCard (#453; in progress, unreleased)

- Rework ActionCard interaction around native primary buttons, native navigation links and an independent disclosure control when actions/links coexist with expanded content; keep HeaderAction outside interactive descendants.
- Correct IsExpandedChanged to deliver the next Boolean value and retain deferred panel content after first expansion.
- Add group semantics, tooltip keyboard reachability, disabled-link behavior, focus-visible, reduced-motion and forced-colors styling, a source-backed demo and focused renderer tests.
- Add four editable Penpot boards labelled AI REVIEWED · DESIGN ACCEPTED under delegated task review, including the source-backed single-size/no-density-variant decision; add canonical v3 component/design records, migration entry M42 and task-specific Skill. Native Windows Contrast Themes on Windows 11 Pro build 28000 / Chrome / production InteractiveServer passed 8/8 checks. Local Chrome/Edge × WebAssembly/Production InteractiveServer probes passed 64/64 assertions, with 20 integrity-checked screenshots. All 13 exact-head hosted CI workflows and all reported jobs passed; PR #594 was squash-merged into `bluent-v3` at `1e52484e` on 2026-12-05; Issue #453 is Closed and Project #5 is Done. Spoken Narrator/NVDA/VoiceOver, independent human designer signature and pixel-diff certification are not claimed; screenshots are diagnostic captures from a Windows High Contrast Black host.
### Breadcrumb (#467) — single-line hierarchy navigation

- Preserve the existing direct API: ChildContent and BreadcrumbSize (Small, Medium, Large, default Medium); do not introduce Fluent React-only props such as item collections or overflow-menu configuration.
- Keep a named nav landmark containing an ordered list; let consumers localize the landmark name through the inherited AdditionalAttributes surface.
- Keep the trail on one line and allow horizontal scrolling when it exceeds its inline container; preserve native link Tab/Enter interaction and the existing RTL chevron behavior.
- Expand /components/breadcrumbs with accessible landmark naming, all three sizes, long-trail/narrow-width and Persian RTL examples. Add the source API inventory, design/API contract, task Skill, focused root-render tests and migration record M53.
- The child-item non-link current state, separator accessibility and per-item semantics are implemented by sibling #511 and merged into bluent-v3. Root layout, focus-safe scrollport and root RTL remain owned by #467. No automatic route matching, arrow-key navigation, functional overflow menu, new global token, stable 2.x change or release is included.

- **#467 follow-up:** add a visible 2px `:focus-visible` ring to Breadcrumb links, a system `Highlight` fallback for forced-colors, and reduced-motion transition suppression. Expand the demo with native item icons and `Target`, and expand the real-browser matrix with focus/theme/forced-colors/reduced-motion assertions. The shared inherited Tooltip API remains documented but is not claimed as independently browser-verified by this family task.

### Toolbar (#473) — v3 task-branch implementation in progress

- Add role="toolbar" / aria-orientation and a one-Tab-stop roving-focus model. Horizontal/vertical arrow navigation, Home/End, RTL visual order and focus repair when an item moves into Overflow are scoped to the Toolbar root.
- Preserve the public Toolbar API. Icon-only primary commands use MenuLabel as aria-label fallback only when no visible Text or caller aria-label / aria-labelledby exists.
- Give ToolbarDivider semantic separator role/orientation matching the visual axis; keep its Overflow representation as MenuDivider.
- Expand /components/toolbars with named horizontal/vertical/RTL toolbars, adaptive overflow, dropdown, toggle, disabled and native-link examples. Add the source-grounded v3 reference, design/API contract, API inventory, M61 migration, evidence and task Skill.
- Unreleased on v3/issue-473-toolbar; no stable 2.x branch, package, release or deployment is changed.


## Unreleased



### Rect (#538) — independent API contract and shared resize-origin fix

- Preserve the existing nine direct Rect parameters, in-place RectElement lifecycle and SVG model; add no public API or package assets.
- Add a standalone v3 reference, API inventory, editable Penpot Page 134 proposal, task Skill, migration M115 and focused geometry/interaction regressions. Reuse the existing /components/basic-shapes showcase.
- Capture the initial pointer-down origin in shared ElementSelection, preventing the first movement from being dropped during resize for all IHasUpdatablePoints models.
- Unreleased v3 task work only; existing 2.x source/docs/assets/packages and stable branches/releases remain unchanged.
 — Issue #486 Chart composition

- Refresh the Charts script package to Chart.js 4.6.3 and Vite 7.3.8; restore the missing SVG Gauge TypeScript source and remove unused build plugins.
- Improve live Dataset ordering/reconciliation and dynamic Legend/Tooltip/Scale updates without changing the public Blazor API.
- Resolve per-canvas Fluent 2 theme defaults and respect Forced Colors / Reduced Motion preferences.
- Expand the Charts demo with mixed-series updates, Scatter points and an equivalent HTML data table.

### TreeItem (#520) — independent child-component contract and showcase

- Preserve the existing TreeItem public API and its role as a child row inside Tree; Tree remains the sole owner of the root tree semantics, roving focus, keyboard navigation and shared DnD context.
- Add an independently discoverable TreeItem reference, design/API contract, API/asset inventory, task Skill and issue evidence. The owned Penpot page 110 contains editable anatomy, state/theme/responsive, and keyboard/ARIA/lifecycle boards plus native row-state variants.
- Add /components/tree-items with branch/leaf, template, native link, checkbox-mode and Persian RTL examples; add focused TreeItem attribute/API regression coverage. Do not introduce a standalone treeitem widget, new selection model, provider, virtualization, density API, keyboard handler, JS module or new public parameter.
- Record migration M87. This is unreleased bluent-v3 work only; stable Dev/main, existing 2.x source/docs/assets, packages, tags and deployments remain unchanged.


## Unreleased


### Rect (#538) — independent API contract and shared resize-origin fix

- Preserve the existing nine direct Rect parameters, in-place RectElement lifecycle and SVG model; add no public API or package assets.
- Add a standalone v3 reference, API inventory, editable Penpot Page 134 proposal, task Skill, migration M115 and focused geometry/interaction regressions. Reuse the existing /components/basic-shapes showcase.
- Capture the initial pointer-down origin in shared ElementSelection, preventing the first movement from being dropped during resize for all IHasUpdatablePoints models.
- Unreleased v3 task work only; existing 2.x source/docs/assets/packages and stable branches/releases remain unchanged.
 — Issue #536 YScale

- Document the existing vertical value-axis child and its inherited Display/Text API without adding a new public parameter or changing the ChartScale serialized contract.
- Add focused YScale regression/render tests for key `y`, same-instance updates, title omission/restoration, duplicate-key rejection, X/Y coexistence, disposal and the no-standalone-DOM boundary.
- Add an owned Penpot YScale design, independent API/asset inventory, Persian RTL/numeric Scatter demo notes and production InteractiveServer/WebAssembly verification.
