# Issue #483 — PropertyEditor quality evidence

> Evidence is scoped to the task branch and build state. Local renderer tests do not prove browser layout, native OS contrast or spoken assistive technology.

## Source of truth

- Issue: https://github.com/vrassouli/Bluent/issues/483
- Branch: `v3/issue-483-propertyeditor`
- Intended PR base: `bluent-v3`
- Canonical component: `docs/v3/components/property-editor.md`
- Design/API contract: `docs/v3/design/PROPERTYEDITOR-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/PROPERTYEDITOR-API-ASSET-INVENTORY.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M70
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
- Compiled public CLR contract: **24/24 regression tests passed**; canonical snapshot now records 853 component properties / 203 methods. The candidate was structurally compared before adoption; six reviewed existing types changed only by one lifecycle member and seven additive renderer properties. No type/member removal, existing signature mutation, base/constructor/event change.
- Shared aggregate API ledger (Issue #418) regression: **8/8 passed** after updating its cumulative total expectation to the reviewed 853-property / 203-method snapshot; its Dialog/Popover contracts remain unchanged.
- `Bluent.UI` Release build: **0 warnings / 0 errors** on the final source state.
- `Bluent.UI.Demo.Pages` Release build: **0 warnings / 0 errors** on the final source state.
- WASM Debug and Release demo builds: **0 warnings / 0 errors**. SSR and Interactive Client Release builds succeed with only the environment-only `NU1900` vulnerability feed warning because `api.nuget.org` is unreachable from the build host.
- Sass build: **passed**. Sass/Bootstrap deprecation warnings remain upstream and pre-existing; compilation completes and output assets are produced.
- Full solution Release suite: **703/703 passed**, 0 failed, 0 skipped.

## Browser and accessibility evidence

The actual WebAssembly demo was exercised in headless Chrome through the local host using `scripts/quality/probe_v3_propertyeditor.mjs`.

- Browser: **Chrome/158.0.8127.108**, WebAssembly Debug host, route `/components/property-editors`.
- Viewports: desktop **1440 × 1000** and mobile **390 × 844**.
- Result: **22/22 browser assertions passed**, with no uncaught runtime/console exceptions recorded.
- Exercised: initial reflection rendering; 22 label-to-control ID associations; distinct null-root/no-properties states; Persian RTL; Light/Dark theme token switching and persistence; collection add/undo/redo; selection and nested detail editing; async error and retry; opt-in 80-item virtualized list (9 visible rows, measured 64px row height, 5120px virtual scroll extent); navigation to and selection of item 80; keyboard Tab focus visibility (2px outline); 390px mobile reflow without horizontal overflow; and forced-colors emulation with semantic system colors.
- Screenshots and machine-readable report: `browser/chrome-wasm-report.json` and the `browser/*.png` files in this directory.
- The custom demo provider intentionally re-keys its `Virtualize` instance on collection snapshots so Add/Undo/Redo and retry replace stale virtualized ranges; the built-in PropertyEditor enumerable editor remains eager and has no built-in virtualization/paging contract. The measured 80-row scroll extent is a behavior/layout observation, not a throughput or memory benchmark.

Limits: the browser run is a local WebAssembly Debug run, not a published InteractiveServer/SignalR run. Forced-colors was emulated by Chromium, not verified against native Windows Contrast Themes. The `fr-FR` HtmlRenderer regression verifies CurrentCulture formatting for a read-only decimal. The implementation uses existing child input controls for editable numeric/text parsing. No spoken Narrator/NVDA/VoiceOver session or manual human designer sign-off is claimed. All three Penpot boards now carry `AI REVIEWED · ACCEPTED`; this records the delegated engineering/design review and is not represented as an independent human design signature. Dependency #421 (shared Storybook-style demo/coverage ledger) is still In progress in Project #5; this component PR does not close or modify that dependency.

## AI review record

Review criteria: public API and reflection behavior; collection command integrity; nested root/read-only propagation; CommandManager subscription/disposal; field label/output semantics; responsive/RTL/forced-colors stylesheet; Penpot anatomy/responsive/accessibility boards; demo coverage; migration and package-release isolation.

Reviewer: delegated AI engineering/design review. No independent human reviewer or designer signature is represented. No pixel-diff certification is claimed. The local browser report and screenshots are committed with the task; exact commit, hosted CI report and PR URL will be appended after the PR is created.
