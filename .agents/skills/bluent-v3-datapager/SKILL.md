# Bluent v3 DataPager — task Skill (#476)

> **Status:** implementation, design review, hosted CI and runtime acceptance complete. PR [#631](https://github.com/vrassouli/Bluent/pull/631) merged into `bluent-v3` on 2026-12-12 as `de9b8379df5b02123aac3cd50e48c730ac742c1f`. The v3 source remains unreleased as a NuGet package; the existing [2.x DataPager reference](../../../docs/components/data-pager.md) remains authoritative for released consumers. Do not use this task Skill as evidence of a released v3 package/API.

## Source of truth

1. [Canonical v3 DataPager reference](../../../docs/v3/components/data-pager.md) — exact public parameters, behavior, localization and ownership.
2. [Design/API contract](../../../docs/v3/design/DATAPAGER-DESIGN-AND-API-CONTRACT.md) — editable Penpot boards, decisions and parity criteria.
3. [Issue #476](https://github.com/vrassouli/Bluent/issues/476) — scope and acceptance.
4. [Issue evidence](../../../docs/v3/quality/evidence/issue-476/README.md) — reviewed checkpoints and explicit evidence limits.
- **Primary editable design source:** Penpot — `Bluent v3 Design System` (`fileId=b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page `87 · DataPager anatomy, states & accessibility · #476 · AI REVIEWED` (`pageId=f7ee29a8-1f36-8010-8009-162983595365`).
- Board 1 — `#476 · DataPager anatomy & public API` (`f7ee29a8-1f36-8010-8009-1629cfeca6f2`).
- Board 2 — `#476 · DataPager states, themes & responsive behavior` (`f7ee29a8-1f36-8010-8009-1629e623b8db`).
- Board 3 — `#476 · DataPager accessibility, keyboard & lifecycle contract` (`f7ee29a8-1f36-8010-8009-1629e90a594d`).
- The three Penpot boards are editable, exported and visually inspected. Board 2 explicitly states `MaxPageButtons = clamp(..., 1, 100)`. The earlier Figma fallback boards remain a historical alternate, not the current source of truth. The design is AI-authored and AI-reviewed, not an independent human designer signature or pixel-diff certification.

## Branch and ownership boundaries

- Work only on `v3/issue-476-datapager`, created from `bluent-v3`; the PR base is `bluent-v3` only.
- Never merge to `Dev`, `main`, stable/2.x, publish NuGet, or deploy from this task.
- Preserve the 18 direct public parameters and their existing types/defaults. Consult the canonical reference instead of adding an imagined page-size, total-records, fetch, loading, empty/error or virtualization parameter.
- DataPager owns the bounded page-number window and navigation controls. The consuming page/DataGrid owns querying, data acquisition, page size, cancellation, refresh, counts and result-state presentation.

## Public and behavioral contract

Direct parameters: `ButtonShape`, `ShowFirstPage`, `ShowPreviousPage`, `ShowNextPage`, `ShowLastPage`, `FirstPageText`, `PreviousPageText`, `NextPageText`, `LastPageText`, `NextButtonIcon`, `PreviousButtonIcon`, `FirstButtonIcon`, `LastButtonIcon`, `PageCount`, `Page`, `PageChanged`, `MaxPageButtons`, `PageQueryParameter`.

- Empty/whitespace `PageQueryParameter` selects callback mode. With `PageChanged`, the parent owns `Page`; await the callback and do not mutate the parameter. Without a callback, local navigation state is allowed while `Page` remains input-only.
- A non-empty `PageQueryParameter` selects URL mode. Use that exact query key, preserve unrelated/repeated pairs and fragments, keep native anchors for active navigation, and do not invoke `PageChanged`.
- In URL mode, a disabled first/previous/next/last boundary must remain a native disabled button (not an anchor without a usable href). The shared Button implementation enforces this when `disabled` is present.
- Non-positive `PageCount` renders no navigation landmark. Positive page counts normalize the current page into `1..PageCount` without changing the parent parameter.
- `MaxPageButtons` is clamped to `1..100`; compute using wide arithmetic so `int.MaxValue` page counts cannot overflow. Backfill the visible window at either end.
- The root is a named native `nav`; preserve consumer `aria-label` / `aria-labelledby`. Exactly one page control has `aria-current="page"`. Icon-only boundary buttons receive localized names; visible text is retained.
- Use existing Button/ButtonGroup behavior, native keyboard activation and focus, visible shared focus styles, wrapping layout, logical RTL composition and mirrored directional icons. Do not add a roving-tabindex/arrow-key model.
- Embedded localizer resources cover English and `fa-IR`; keep them embedded in `Bluent.UI` and verify through the actual resource manager as well as renderer doubles.

## Verification commands

```sh
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~DataPagerRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj -c Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/generate_v3_component_lab_queue.py --check
python scripts/quality/check_v3_component_lab.py
node --check scripts/quality/probe_v3_datapager.mjs
pwsh -NoProfile -File scripts/quality/run_v3_datapager.ps1 -Browser Chrome
pwsh -NoProfile -File scripts/quality/run_v3_datapager_server.ps1 -Browser Chrome
```

Run the full Release solution build and tests, then local Chrome/Edge × WebAssembly/production-published InteractiveServer checks on the same source head. The #476-only job in `.github/workflows/v3-compatibility-browsers.yml` executes a Windows 2×2 matrix and stores per-cell JSON/screenshots. Record deep-link/history, keyboard, RTL/LTR, 320/390/768/1440px, theme, browser forced-colors emulation, JS/console diagnostics and cleanup. Browser media emulation is not native Windows Contrast Themes. Do not claim screen-reader speech, native OS high contrast, or WCAG certification without actually running those environments.

## Acceptance rule

The focused HtmlRenderer suite (20/20 at the initial implementation checkpoint) and library/demo builds are useful local evidence only. The task is not accepted until the full solution suite/build, real four-cell browser/runtime matrix, exact-head hosted CI, Penpot-to-code parity review, public API/docs/Skill/migration checks, AI technical/accessibility acceptance and an open PR with evidence are complete. Never count #476 as a 19th shared #421 representative pilot; keep `taskEvidence` separate from the shared 18-pilot/16-browser-specimen counters.


## Browser evidence and CI remediation (2026-12-12)

- Retained local Chrome `159.0.8154.58` CDP evidence: `docs/v3/quality/evidence/issue-476/browser-local/chrome-webassembly-datapager.json` and `chrome-interactiveserver-datapager.json`, each **23/23**. The paired PNGs retain initial, 320px, dark-token and browser forced-colors-emulation views. Both local modes recorded zero console errors, uncaught runtime exceptions and failed resources; 320/390/768/1440 CSS-pixel widths passed without overflow. Local artifacts intentionally record `commit: "local"`, not a hosted SHA.
- Windows run #49016427186: Chrome and Edge WebAssembly passed. Both production InteractiveServer browser probes exceeded the old 15-second callback wait, but their failure diagnostics captured `Current page: 11 of 200` and no JS/runtime/resource errors. The DataPager probe now applies a 60-second wait for InteractiveServer event/query transitions and retains 15 seconds for WebAssembly. Rerun the exact-head 2×2 matrix before calling it green.
- The generic compatibility matrix in the same workflow exposed that `probe_v3_compatibility_runtime.mjs` consumes `CHROME_PATH` while the workflow only set `BLUENT_BROWSER_PATH`; the general browser-selection step now sets both. The general compatibility 2×2 must also be green on the pushed head.
- BundlerMinifier can skip an existing generated `bluent.ui.components.min.css` even when source CSS changed. Both task runners remove that generated output before build/publish; do not remove this freshness guard.
- Browser forced-colors/reduced-motion media emulation and Chromium AX-tree names are not native Windows Contrast Themes or spoken screen-reader acceptance. Do not claim WCAG certification or a human designer approval.


## Production static-web-assets ordering fix (2026-12-12)

- Do not delete `src/Bluent.UI/wwwroot/bluent.ui.components.min.css` and then immediately publish a consuming host. BundlerMinifier can regenerate the CSS during the host's publish build, but by then the Static Web Assets manifest has already computed the RCL asset set; the file is omitted from `wwwroot/_content/Bluent.UI/` and the browser receives HTTP 404.
- Both `run_v3_datapager.ps1` and `run_v3_datapager_server.ps1` now remove the generated output, explicitly Release-build `src/Bluent.UI/Bluent.UI.csproj`, fail if the bundle was not regenerated, and only then build/publish the consuming host. Preserve this ordering.
- This was reproduced and corrected locally: separate `dotnet build Bluent.UI` followed by SSR `dotnet publish` placed `bluent.ui.components.min.css` (187,769 bytes) and the theme CSS under the published `wwwroot/_content/Bluent.UI/`; the generated `Bluent.UI.Demo.SSR.staticwebassets.endpoints.json` references the component asset.
- Windows Chrome/production InteractiveServer run on synthetic merge commit `21d8cd711df23ab36a5b5e771e576bf57e582bd2` passed all 22 functional/interaction/viewport/theme/AX assertions with zero console errors or page exceptions; only the CSS 404 resource assertion failed. Validate this precise static asset fix with the next exact-head 2×2 Windows DataPager matrix.


## Final hosted acceptance checkpoint (2026-12-13)

- Exact task branch head `e138f17081e25d869d81f5b2053175f81bcb0072`; hosted PR run [#49023053971](https://github.com/vrassouli/Bluent/actions/runs/49023053971), synthetic merge commit `6a808dd7474cc22def49fe35ccca3eed02d0de42`: all four DataPager Windows cells succeeded, **23/23 each, 92/92 total**. Chrome `158.0.8127.108`; Edge `158.0.4370.61`.
- Four hosted JSON reports and sixteen screenshots are retained under `docs/v3/quality/evidence/issue-476/browser-windows/`. All reports show zero console errors, uncaught page exceptions and failed resources. All 320/390/768/1440 CSS-pixel widths passed; tests cover real CDP pointer hit-testing, Enter, parent-owned callback state, URL query preservation, native disabled buttons/anchors, RTL, dark tokens, forced-colors/reduced-motion emulation and Chromium AX named navigation landmarks.
- The generic compatibility Chrome/Edge × Server/WASM matrix passed 4/4. All **68/68 PR checks** were SUCCESS at this checkpoint, including Release build/tests, docs, Skills, token, public census, package boundary, Component Lab, interaction source, real browser lab and Firefox/WebKit portal checks.
- Root causes are retained chronologically above: test timeout too short; then component CSS was regenerated too late for Static Web Assets manifest; also `CHROME_PATH` was missing in the generic workflow. The 60s Server wait, pre-host `Bluent.UI` Release build/asset existence guard and dual browser env exports remediate them.
- PR #631 has since merged into `bluent-v3` on 2026-12-12 (merge commit `de9b8379df5b02123aac3cd50e48c730ac742c1f`). This is v3 source integration, not a released package; do not publish or merge to any 2.x branch.
- Browser forced-colors/reduced-motion and AX-tree checks are emulation/DOM diagnostics, not native Windows Contrast Themes, spoken screen-reader certification, WCAG certification or a human design approval.
