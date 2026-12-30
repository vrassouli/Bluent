# Bluent v3 TileLayout — Issue #481 task Skill

> **Merged into the unreleased v3 integration branch.** PR [#643](https://github.com/vrassouli/Bluent/pull/643) merged into `bluent-v3` on 2026-12-13 (merge commit `839357aab37f0dc64b9881ff72cdf05b27aaca37`); evidence closeout PR [#645](https://github.com/vrassouli/Bluent/pull/645) merged the same day (merge commit `22dd0743a90fbee339795233d8f4440fda8940de`). The v3 NuGet package remains unreleased; the existing 2.x [TileLayout reference](../../../docs/components/tile-layout.md) remains authoritative for released consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/481
- Parent: https://github.com/vrassouli/Bluent/issues/416
- Canonical v3 component record: `docs/v3/components/tile-layout.md`
- Design/API contract: `docs/v3/design/TILELAYOUT-DESIGN-AND-API-CONTRACT.md`
- Public API/asset inventory: `docs/v3/design/TILELAYOUT-API-ASSET-INVENTORY.md`
- Migration impact: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M69
- Evidence: `docs/v3/quality/evidence/issue-481/README.md`
- Owned Penpot: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 91 `051a1ecc-751a-80d6-8009-170ae376d857`; boards `051a1ecc-751a-80d6-8009-170ae3c72dc9`, `051a1ecc-751a-80d6-8009-170ae5f03f71`, `051a1ecc-751a-80d6-8009-170ae993531b`.
- Source: `src/Bluent.UI/Components/TileLayoutComponent/TileLayout.razor(.cs)`.
- Styles: `src/Bluent.UI/Styles/Components/_tile-layout.scss`.
- Demo: `/components/tile-layouts`, `src/Bluent.UI.Demo.Pages/Pages/Components/TileLayouts.razor`.
- InteractiveServer host: `/compatibility/tile-layouts-server`, `src/Bluent.UI.Demo.SSR/Components/Pages/TileLayoutsServerProbe.razor`.
- InteractiveWebAssembly host: `/compatibility/tile-layouts-wasm`, `src/Bluent.UI.Demo.Interactive.Client/Pages/TileLayoutsWebAssemblyProbe.razor`.
- Focused tests: `tests/RegexSampleGeneratorTest/TileLayoutRenderSemanticsTests.cs`.

## API boundaries

Preserve the exact direct parameter surface:
- `ChildContent : RenderFragment?`
- `CellMinWidth : string`, default `300px`
- `CellGap : string`, default `1rem`

The component inherits common `Id`, `Class`, `Style` and `AdditionalAttributes` from `BluentUiComponentBase`. Do not add `Columns`, `Density`, breakpoint, per-child span, selection, callback, item-provider, loading/empty/error, drag/reorder, virtualization or keyboard-grid APIs without a separately approved issue/decision.

## Behavior and ownership

- Root remains one generic `div.bui-tile-layout` using CSS Grid `auto-fill` and `minmax(min(100%, var(--tile-cell-width)), 1fr)`.
- Keep `--tile-cell-width` and `--tile-cell-gap` names and defaults.
- `min-inline-size: 0`, `max-inline-size: 100%` and `box-sizing: border-box` keep the root/track inside a narrower containing block while preserving normal wrapping.
- No JS interop, subscriptions, disposal, callback, event or interactive render mode is needed.
- No ARIA grid/list/listbox role, tab stop, active-descendant state or keyboard handler is added. Child components own native names, state, semantics, actions and keyboard behavior.
- Consumer owns remote data, loading/empty/error, selection and state. A large ChildContent set is not virtualization.
- RTL follows the host `dir`; use logical sizing and do not mirror DOM or source order.
- No component-owned color, focus decoration or motion; child controls own their interactive states and theme/forced-colors semantics.
- **Generated CSS asset:** `BuildBundlerMinifier2022` may incremental-skip `wwwroot/bluent.ui.components.min.css` even after `components.css` changes. Before the final Release build/browser publish, remove only that generated minified file and rebuild `Bluent.UI`; verify the resulting minified asset contains the current `.bui-tile-layout` rule. Keep the merged output with all styles from the current `bluent-v3` base (do not resolve the whole minified asset by keeping a stale task/base version).

## Verification

```bash
npm --prefix src/Bluent.UI run build:scss
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~TileLayoutRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
```

Run real-browser checks of the dedicated showcase and record runtime mode/browser/viewport. Include 320px and desktop, LTR and RTL, multiple CSS lengths, 6/18/48 rendered children, nested content and native child keyboard order. Inspect horizontal overflow and computed grid tracks. Distinguish browser-emulated forced-colors/reduced-motion from native OS contrast, DOM/AX from spoken AT, and visual review from pixel-diff certification.

## Release boundary

Task branch `v3/issue-481-tile-layout`; PR base `bluent-v3` only. Do not change stable `Dev`/`main`, 2.x docs/packages/assets, publish NuGet, create releases or deploy. v3 task merges do not imply stable v3 release.
