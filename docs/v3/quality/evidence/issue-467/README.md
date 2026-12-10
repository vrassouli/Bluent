# Breadcrumb #467 — validation evidence

**Branch:** `v3/issue-467-breadcrumb`
**Base:** `bluent-v3`
**Status:** implementation in progress; unreleased

## Design

Owned Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), Page 83 (`a447c3e1-4964-807c-8009-126f24aecbf9`).

- Anatomy/API board: `a447c3e1-4964-807c-8009-126f24dec4f4`
- States/RTL/layout board: `a447c3e1-4964-807c-8009-126f27bf6f00`
- Accessibility/theme/ownership board: `a447c3e1-4964-807c-8009-126f2c15c1ac`

Three editable board exports were visually inspected in Penpot. Their status remains **DRAFT · DESIGN PROPOSAL**; this is not a recorded independent human designer approval or pixel-diff acceptance.

## Completed local checks

| Check | Command / matrix | Result |
|---|---|---|
| Focused renderer/API contract | `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~BreadcrumbRenderSemanticsTests` | Passed **7/7** |
| Sass build | `npm run build:scss --prefix src/Bluent.UI` | Exit 0; existing Dart Sass/Bootstrap deprecation warnings remain. |
| Bluent.UI Release build | `dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror` | 0 warnings / 0 errors |
| Demo.Pages Release build | `dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror` | 0 warnings / 0 errors |
| Full Release solution | `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` | 0 warnings / 0 errors |
| Full Release tests | `dotnet test Bluent.sln --configuration Release --no-build --no-restore` | Passed **515/515** on the follow-up head. |
| V3 docs, Skill, Markdown links and public API inventory guards | `check_v3_docs_contract.py`, `check_v3_skill_contract.py`, `check_markdown_links.py`, `audit_v3_public_inventory.py --check` | Passed on the follow-up head. |
| Real-browser runtime matrix | Chrome/Edge × WebAssembly/production static SSR using `run_v3_breadcrumb.ps1` | **4/4 cells; 18/18 assertions per cell; 72/72 total; 0 failures** |

Each browser cell covers: named `nav` landmarks and ordered lists; localized landmark naming; single-line horizontal overflow; Small/Medium/Large sizing (24/32/40px); long hierarchy overflow; RTL chevron mirroring; native Tab traversal; a 2px `:focus-visible` ring with 2px offset; unclipped focus-ring geometry at the leading and trailing scroll limits plus top/bottom edges; Light/Dark token changes; browser-emulated forced-colors system Highlight; reduced-motion transition suppression; 320px layout without page-level horizontal overflow; Chromium accessibility-tree landmark names; the existing #511 current-item gap; and no unexpected Console/HTTP/network errors. The edge geometry check moves the horizontal scrollport to each limit and verifies the visible focused-link ring; no programmatic focus-scroll behavior is claimed.

The current-page assertion is deliberately a **known-gap check**, not an accessibility pass: the current source renders an `a` without an `href` attribute and without `aria-current`. #511 owns the child item correction.

## Browser artifacts

Four JSON reports and twenty-eight desktop/state/focus-edge/320px PNG captures are retained under `runtime/` (seven PNGs per browser/mode):

- `chrome-webassembly.json`, `chrome-server.json`
- `edge-webassembly.json`, `edge-server.json`
- Per browser/mode: `desktop.png`, `desktop-dark.png`, `forced-colors.png`, `reduced-motion.png`, `narrow-320.png`, `focus-leading.png`, `focus-trailing.png`

The `Server` matrix cell is the production-published static SSR host; it is not an InteractiveServer acceptance claim. The WebAssembly host is built/run in Debug for the browser probe. Forced-colors and reduced-motion are browser-emulated media features. They do not prove native Windows Contrast Themes or system-wide accessibility settings.

## Remaining acceptance gates

- Coordinate and integrate #511's non-link current item, `aria-current="page"`, decorative separator accessibility and child focus styling.
- Spoken screen-reader validation (NVDA, Narrator and/or VoiceOver), plus native Windows Contrast Themes; the Chromium AX tree is diagnostic and does not replace spoken AT or native OS testing.
- Independent human design-owner acceptance and any required design parity/pixel-diff review.
- Exact-follow-up-head hosted CI for the new focus-edge commit, independent PR review, and maintainer acceptance/merge into `bluent-v3`. The previous committed head `c5b01b6e` passed all 9/9 hosted workflows; the new local follow-up head has not yet been pushed or run through hosted CI.

The shared Tooltip configuration remains an inherited base parameter. Its pointer-trigger runtime is owned by shared Tooltip/Popover code and was not claimed as a verified Breadcrumb-specific behavior in this change. The demo shows icon and target support without implying Tooltip runtime acceptance.

No claim is made for native OS contrast acceptance, spoken screen-reader output, pixel-diff certification, blanket WCAG conformance or release readiness. The 2.x `docs/components/breadcrumb.md` and released package assets are unchanged.
