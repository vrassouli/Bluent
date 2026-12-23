# Issue #483 — PropertyEditor quality evidence

> Evidence is scoped to the task branch and build state. Local renderer tests do not prove browser layout, native OS contrast or spoken assistive technology.

## Source of truth

- Issue: https://github.com/vrassouli/Bluent/issues/483
- Branch: `v3/issue-483-propertyeditor`
- Intended PR base: `bluent-v3`
- Canonical component: `docs/v3/components/property-editor.md`
- Design/API contract: `docs/v3/design/PROPERTYEDITOR-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/PROPERTYEDITOR-API-ASSET-INVENTORY.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M72
- Penpot file: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Penpot page: `051a1ecc-751a-80d6-8009-1726412a584a`
- Boards: `051a1ecc-751a-80d6-8009-1726413f9dbb`, `051a1ecc-751a-80d6-8009-1726cb721c08`, `051a1ecc-751a-80d6-8009-1726cf62896d`

## Implemented review items

- Reflection contract: public instance getters only; excludes indexers and `[Browsable(false)]`; category/display metadata; default `General` ordering and cached property metadata.
- Editor mapping: string/date-like, numeric, bool, enum, registered derived, custom provider, complex nested and collection paths.
- Root propagation: explicit `EditorRootObject` wins; nested/custom editors otherwise receive the original root `Object`.
- Command lifecycle: only the root subscribes to `CommandManager.CommandExecuted`; disposal unsubscribes. No JS interop or DOM listener is owned by PropertyEditor.
- Collection safety: generic collection support; indexed undo preserving position/reference identity; null entries; ordered move restriction; readonly guard; fail-fast behavior under external mutation.
- UI semantics: null root, no browsable property, null nested object, null collection and empty collection render separate states. Read-only properties use output semantics. Editable labels point to the editor control where supported.
- Theme/responsive/RTL: logical SCSS, wrapping rows/labels, narrow reflow, forced-colors system values. No new global tokens.
- Performance boundary: reflection metadata is cached by type; the built-in generic collection editor renders all rows and has no virtualization/paging/remote-provider contract. The opt-in demo registers a custom `IPropertyEditorProvider` for its 80-item approver sample; the custom editor uses fixed 64px `Virtualize` summaries, async request cancellation, empty/error/retry and disposal, with its variable-height `PropertyEditor` detail outside the virtualized rows. This is a consumer extension demonstration, not built-in support or a benchmark.

## Local verification

Focused command tests:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~PropertyEditorCollectionCommandTests
~~~

Focused renderer/API tests:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~PropertyEditorRenderSemanticsTests
~~~

Library/demo/scss:

~~~powershell
dotnet build src/Bluent.UI/Bluent.UI.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
npm run build:scss --prefix src/Bluent.UI
~~~

### Recorded local checkpoint (2026-12-13)

- Collection command tests: **19/19 passed** on the latest focused run.
- PropertyEditor HtmlRenderer/API tests: **8/8 passed**, including Razor generic-constraint regression and `fr-FR` decimal formatting for read-only values.
- Compiled public CLR contract: **25/25 regression tests passed**; canonical snapshot now records 140 component types, 854 component properties / 203 methods and 8 shared bases. PropertyEditor adds seven renderer-helper properties and one root lifecycle method; combined DockPanel M70, MediaQuery M71 plus PropertyEditor M72 totals are 854/203. The candidate was structurally compared before adoption; six reviewed existing types changed only by one lifecycle member and seven additive renderer properties. No type/member removal, existing signature mutation, base/constructor/event change.
- Shared aggregate API ledger (Issue #418) regression: **8/8 passed** after updating its cumulative total expectation to the reviewed 854-property / 203-method snapshot; its Dialog/Popover contracts remain unchanged.
- `Bluent.UI` Release build: **0 warnings / 0 errors** on the final source state.
- `Bluent.UI.Demo.Pages` Release build: **0 warnings / 0 errors** on the final source state.
- WASM Debug and Release demo builds: **0 warnings / 0 errors**. SSR and Interactive Client Release builds succeed with only the environment-only `NU1900` vulnerability feed warning because `api.nuget.org` is unreachable from the build host.
- Sass build: **passed**. Sass/Bootstrap deprecation warnings remain upstream and pre-existing; compilation completes and output assets are produced.
- Full solution Release suite after rebasing onto DockPanel #482: **713/713 passed**, 0 failed, 0 skipped.

## Browser and accessibility evidence

The actual WebAssembly demo was exercised in headless Chrome through the local host using `scripts/quality/probe_v3_propertyeditor.mjs`.

- Browser: **Chrome/158.0.8127.108**, WebAssembly Debug host, route `/components/property-editors`.
- Viewports: desktop **1440 × 1000** and mobile **390 × 844**.
- Result: **34/34 browser assertions passed**, with no uncaught runtime/console exceptions recorded.
- Exercised: initial reflection rendering; 43 label-to-control ID associations; distinct null-root/no-properties states; Persian RTL; Light/Dark theme token switching and persistence; collection add/undo/redo; selection and nested detail editing; async error and retry; both SetPropertyValue overloads; both CreateSetPropertyValueCommand overloads; Do; direct and command-factory collection add/remove; reorder; opt-in 80-item virtualized list (9 visible rows, measured 64px row height, 5120px virtual scroll extent); navigation to and selection of item 80; keyboard Tab focus visibility (2px outline); 390px mobile reflow without horizontal overflow; and forced-colors emulation with semantic system colors.
- Screenshots and machine-readable report: `browser/chrome-wasm-report.json` and the `browser/*.png` files in this directory.
- The custom demo provider intentionally re-keys its `Virtualize` instance on collection snapshots so Add/Undo/Redo and retry replace stale virtualized ranges; the built-in PropertyEditor enumerable editor remains eager and has no built-in virtualization/paging contract. The measured 80-row scroll extent is a behavior/layout observation, not a throughput or memory benchmark.

Limits: the browser run is a local WebAssembly Debug run, not a published InteractiveServer/SignalR run. Forced-colors was emulated by Chromium, not verified against native Windows Contrast Themes. The `fr-FR` HtmlRenderer regression verifies CurrentCulture formatting for a read-only decimal. The implementation uses existing child input controls for editable numeric/text parsing. No spoken Narrator/NVDA/VoiceOver session or manual human designer sign-off is claimed. All three Penpot boards now carry `AI REVIEWED · ACCEPTED`; this records the delegated engineering/design review and is not represented as an independent human design signature. The maintainer accepted the reusable Component Lab platform contract as an independent prerequisite on 2026-11-02 (recorded in #421); the shared platform is integrated through PR #557. #421 remains In progress only for the wider 66-family ledger (18 representative pilots / 16 browser specimens / 0 accepted families). This PropertyEditor issue has separate issue-specific evidence and does not add a 19th pilot or change those counters; the remaining global ledger is not a substitute for PropertyEditor's own acceptance.

## AI review record

Review criteria: public API and reflection behavior; collection command integrity; nested root/read-only propagation; CommandManager subscription/disposal; field label/output semantics; responsive/RTL/forced-colors stylesheet; Penpot anatomy/responsive/accessibility boards; demo coverage; migration and package-release isolation.

Reviewer: delegated AI engineering/design review. No independent human reviewer or designer signature is represented. No pixel-diff certification is claimed. The local browser report and screenshots are committed with the task. PR #648 targets `bluent-v3`; exact-head hosted CI must be rerun after this rebase and final evidence update.

## Merge reconciliation (2026-12-23)

GitHub confirms PR #648 merged into `bluent-v3` on 2026-12-13 as `ea787390f185f4b63492eddc85a02c9735e92ef1`. Final PR head `bddfe1fb7ce4c0d134c4f27e1f046743e6cb22ee` has 64 successful hosted check-runs, zero failures, zero pending and one intentional unrelated DataPager skip. The local component-specific browser evidence remains Chrome/WebAssembly Debug 34/34, not a PropertyEditor-specific published InteractiveServer/SignalR or Edge matrix. The earlier note saying exact-head CI must rerun after rebase is superseded by this final CI result. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver remain unverified; v3 is integrated to `bluent-v3` only, not released as NuGet.
