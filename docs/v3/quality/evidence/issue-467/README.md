# Breadcrumb #467 — validation evidence

**Branch:** `v3/issue-467-breadcrumb`
**Base:** `bluent-v3`
**Status:** implementation in progress; unreleased

## Design

Owned Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), Page 83 (`a447c3e1-4964-807c-8009-126f24aecbf9`).

- Anatomy/API board: a447c3e1-4964-807c-8009-126f24dec4f4
- States/RTL/layout board: a447c3e1-4964-807c-8009-126f27bf6f00
- Accessibility/theme/ownership board: a447c3e1-4964-807c-8009-126f2c15c1ac

Three editable board exports were visually inspected in Penpot. Their status remains **DRAFT · DESIGN PROPOSAL**; this is not a recorded independent human designer approval or pixel-diff acceptance.

## Completed local checks

| Check | Command / matrix | Result |
|---|---|---|
| Focused renderer/API contract | `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~BreadcrumbRenderSemanticsTests` | Passed **7/7** |
| Sass build | `npm run build:scss --prefix src/Bluent.UI` | Exit 0; existing Dart Sass/Bootstrap deprecation warnings remain. |
| Bluent.UI Release build | `dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror` | 0 warnings / 0 errors |
| Demo.Pages Release build | `dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror` | 0 warnings / 0 errors |
| Full Release solution | `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` | 0 warnings / 0 errors |
| Full Release tests | `dotnet test Bluent.sln --configuration Release --no-build --no-restore` | Passed **515/515** |
| V3 docs, Skill, Markdown links and public API inventory guards | `check_v3_docs_contract.py`, `check_v3_skill_contract.py`, `check_markdown_links.py`, `audit_v3_public_inventory.py --check` | All pass; no findings/errors |
| Real-browser runtime matrix | `pwsh -NoProfile -File scripts/quality/run_v3_breadcrumb.ps1` with Chrome/Edge × WebAssembly/production SSR | **4/4 cells; 12/12 assertions per cell; 48/48 total; 0 failures** |

Each browser cell covers the six named `nav` landmarks and ordered lists, localized landmark names, single-line horizontal overflow, Small/Medium/Large sizing (24/32/40px), long hierarchy overflow, RTL chevron mirroring, native Tab traversal, 320px layout without page-level horizontal overflow, Chromium accessibility-tree landmark names, the existing #511 current-item gap, and absence of unexpected console/HTTP/network errors.

The current-page assertion is deliberately a **known-gap check**, not an accessibility pass: the current source renders an `a` without an `href` attribute and without `aria-current`. #511 owns the child item correction.

## Browser artifacts

Four JSON reports and eight desktop/320px PNG captures are retained under `runtime/`:

- `chrome-webassembly.json`, `chrome-server.json`
- `edge-webassembly.json`, `edge-server.json`
- `chrome-{webassembly,server}-{desktop,narrow-320}.png`
- `edge-{webassembly,server}-{desktop,narrow-320}.png`

The `Server` matrix cell is the production-published static SSR host; it is not an Interactive Server acceptance claim. The WebAssembly host was built and run in Debug for the browser probe.

## Remaining acceptance gates

- Coordinate and integrate #511's non-link current item, `aria-current="page"`, decorative separator accessibility and child focus styling.
- Spoken screen-reader validation (NVDA, Narrator and/or VoiceOver), plus native Windows Contrast Themes; the Chromium AX tree is diagnostic and does not replace spoken AT or native OS testing.
- Independent human design-owner acceptance and any required design parity/pixel-diff review.
- Exact-head hosted CI, delegated review and maintainer acceptance/merge into `bluent-v3`.

No claim is made for native OS contrast acceptance, spoken screen-reader output, pixel-diff certification, blanket WCAG conformance or release readiness. The 2.x `docs/components/breadcrumb.md` and released package assets are unchanged.
