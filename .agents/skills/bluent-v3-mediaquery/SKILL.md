# Bluent v3 MediaQuery — Issue #484 task Skill

> Unreleased task-branch implementation for Bluent v3. Do not use this as a released 2.x consumer reference; released consumers should follow `docs/components/media-query.md`.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/484
- Canonical v3 reference: `docs/v3/components/media-query.md`
- Design/API contract: `docs/v3/design/MEDIAQUERY-DESIGN-AND-API-CONTRACT.md`
- API/assets: `docs/v3/design/MEDIAQUERY-API-ASSET-INVENTORY.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md` (M71)
- Owned Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`; page `1af586cb-2d33-8029-8009-173384a712ae`; board `1af586cb-2d33-8029-8009-173384d852bc` (AI REVIEWED · DESIGN ACCEPTED (DELEGATED); not human sign-off).
- Component: `src/Bluent.UI/Components/MediaQueryComponent/MediaQuery.cs`
- Interop: `src/Bluent.UI/Interops/MediaQueryInterop.cs`
- JS: `src/Bluent.UI.Scripts/src/MediaQuery/MediaQuery.ts`
- Showcase: `/components/media-queries`
- Tests: `tests/RegexSampleGeneratorTest/MediaQueryRenderSemanticsTests.cs`, `scripts/quality/probe_v3_mediaquery_js.mjs`

## Consumer contract

- Package `Bluent.UI`; namespace `Bluent.UI.Components`.
- Preserve `OnChange : EventCallback<Breakpoints>` and injected public `DomHelper : IDomHelper`.
- Preserve `Breakpoints`: `Xs=0`, `Sm=576`, `Md=768`, `Lg=992`, `Xl=1200`, `Xxl=1400`.
- Emits the initial largest matching breakpoint after interactive browser rendering, then one callback for each distinct breakpoint transition.
- Thresholds are inclusive; Xs is the fallback below 576px.
- No ChildContent, arbitrary media expression, container query, orientation query, styling, loading/error/empty, data provider, or virtualization API exists.
- Consumer owns responsive content, data and content accessibility. This observer emits no DOM.

## Lifecycle and ownership

- Static SSR/prerender does not invoke browser interop; start only after interactive render.
- JS registers six `MediaQueryList` listeners and removes all six on disposal.
- Dispose JS object/module and `DotNetObjectReference`; tolerate disconnected Interactive Server teardown and ignore late callbacks.
- Keep callback transitions ordered and suppress duplicates within the same active breakpoint.
- RTL does not reverse physical viewport thresholds; theme/density/forced-colors/reduced-motion do not alter this non-visual utility's calculation.

## Verification

```sh
npm --prefix src/Bluent.UI.Scripts run build
node scripts/quality/probe_v3_mediaquery_js.mjs
BLUENT_CDP_PORT=<dedicated Chrome DevTools port> node scripts/quality/probe_v3_mediaquery_runtime.mjs Server
BLUENT_CDP_PORT=<dedicated Chrome DevTools port> node scripts/quality/probe_v3_mediaquery_runtime.mjs WASM
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~MediaQueryRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
```

`Bluent.UI.csproj` must copy generated ESM/global bundles from `Bluent.UI.Scripts/dist` into `Bluent.UI/wwwroot` in both Debug and Release; stale Release assets can make browser module imports fail even when source builds. Treat local fake-query results, HtmlRenderer tests, builds, real-browser runtime, visual parity, native OS contrast and spoken AT as different evidence classes. Do not claim browser/render-mode coverage until the production-published Chrome/Edge × WebAssembly/InteractiveServer matrix has actually run. The Penpot page and board are AI REVIEWED · DESIGN ACCEPTED (DELEGATED); this is not independent human design approval or pixel-diff evidence. Do not publish/release or merge into stable `Dev`/`main`.

## Merge reconciliation (2026-12-23)

PR #647 merged into `bluent-v3` on 2026-12-13 (merge commit `d0a0d3ff7454f089f4c09c8b98543d81cb03b39f`). Final PR head `9267f713b7581222dd6697d4965dedfb4702fe6c` passed 67 hosted checks with zero failures and one unrelated DataPager skip. The task-branch wording at the top of this Skill records its pre-merge checkpoint; the code is integrated to the unreleased v3 branch, not published as a NuGet package.
