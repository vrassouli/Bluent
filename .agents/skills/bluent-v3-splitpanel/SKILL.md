# Bluent v3 SplitPanel · Issue #480 task Skill

The SplitPanel implementation was merged into the unreleased `bluent-v3` branch by PR #640 (merge commit `ad5a88fe`). The large-data demo follow-up is on `v3/issue-480-virtualized-demo`, also targeting `bluent-v3`. Do not apply this Skill as a claim about the released 2.x API.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/480
- Canonical v3 reference: `docs/v3/components/split-panel.md`
- Design/API contract: `docs/v3/design/SPLITPANEL-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/SPLITPANEL-API-ASSET-INVENTORY.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M68
- Penpot file: Bluent v3 Design System, page 90 `051a1ecc-751a-80d6-8009-16d4003d00c8`; boards `051a1ecc-751a-80d6-8009-16d4006c138c`, `051a1ecc-751a-80d6-8009-16d42f4a281b`, `051a1ecc-751a-80d6-8009-16d42f4f5f7c`.
- Source: `src/Bluent.UI/Components/SplitPanelComponent/`; styles `src/Bluent.UI/Styles/Components/_split-panel.scss`.
- Demo: `/components/split-panels`; tests `tests/RegexSampleGeneratorTest/SplitPanelRenderSemanticsTests.cs`.

## Contract

- Retain Header, Footer, StartSide, EndSide, Top, Bottom, Start, End and Center region fragments.
- Center is always flexible and never a separator target.
- Eight `ResizeMode` parameters default to Auto; Fixed renders no separator; Resizable explicitly enables one.
- Preserve eight nullable `*MaxSize` properties. Add eight nullable `*MinSize` properties, all integer CSS-pixel values.
- Null means no explicit bound. Clamp with `MinSize ?? 0` and `MaxSize ?? int.MaxValue`. Negative bounds and min greater than max throw `InvalidOperationException` during parameter setting.
- Drag, keyboard and public SetSize use the same clamping function. Missing MaxSize must not freeze resizing to the initially measured dimension.
- Pointer drag is pointer-id scoped. Pointer-up and pointer-cancel both end the active gesture. Register/unregister using shared DomHelper.
- Each interactive, measured splitter exposes accessible separator semantics and a named tab stop. Do not expose an unmeasured splitter with a false `aria-valuenow`.
- Keyboard: ArrowLeft/Right for vertical dividers, ArrowUp/Down for horizontal; Shift + Arrow is 10 px; Home to effective min; End to a configured max. Bottom/Footer and RTL Start/End reverse appropriately.
- Suppress browser scroll defaults only for Arrow/Home/End on the separator. Preserve native Tab and activation behavior. Detach the host-scoped JS listener during disposal.
- Keep logical inline CSS, `:focus-visible` and forced-colors focus indication. Keep English and `fa-IR` resources aligned.
- Do not invent data providers, virtualization, loading/empty/error parameters, collapse/persist state or new public direction/snap APIs. Such behavior belongs to region child content or a separately reviewed issue.
- Static SSR renders the initial layout. InteractiveServer and InteractiveWebAssembly provide resize handlers. Teardown tolerates JSDisconnectedException.
- Preserve the current public `SetSize(SplitArea,int)` signature and enum identity; `SplitArea` currently lives in an `Internal` namespace and should be tracked rather than relocated accidentally.

## Verification

Run:

```powershell
npm run build --prefix src/Bluent.UI.Scripts
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~SplitPanelRenderSemanticsTests
npm run build:scss --prefix src/Bluent.UI
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
python scripts/quality/test_v3_compiled_contract.py -v
python scripts/quality/test_v3_splitpanel_asset_contract.py -v
python scripts/quality/test_v3_splitpanel_demo_contract.py -v
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
```

After the Sass build and library Release build, verify `wwwroot/bluent.ui.components.min.css` with `python scripts/quality/test_v3_splitpanel_asset_contract.py -v`; run `python scripts/quality/test_v3_splitpanel_demo_contract.py -v` to guard the 10,000-record region composition and production browser probe. These checks also catch stale incremental BundlerMinifier output. Real browser checks should cover pointer drag and clamping, keyboard arrows and defaults, Home/End, RTL, 320/390 px reflow, Light/Dark and browser forced-colors. Distinguish emulated browser contrast from native OS contrast and do not claim spoken AT without an actual listening run.

This is a task retrieval aid. Do not treat AI design/review as an independent designer signature or maintainer approval.

## Retained issue #480 review and production browser evidence

- AI-performed review record: `docs/v3/quality/reviews/issue-480.md`.
- Production browser evidence and rerun instructions: `docs/v3/quality/evidence/issue-480/README.md`. The same runner verifies the 10,000-record `Virtualize` composition in the Demo Center region (20 DOM rows initially and the final 20 after scrolling).
- `scripts/quality/run_v3_splitpanel_server.ps1 -Browser Both` runs the isolated production-published `InteractiveServer` check in Chrome and Edge; the December 13, 2026 follow-up passed 23/23 in each browser with zero runtime and HTTP errors. The same run verifies the 10,000-record virtualized Center-region list stays at 20 DOM rows initially and advances to IDs 9,981–10,000 at the end of scrolling.
- The probe verifies 320px and 390px layouts after restoring the RTL Start panel to its declared minimum, as well as reduced motion. Browser-emulated forced-colors is not native Windows Contrast Themes, and no spoken screen-reader output is claimed.
