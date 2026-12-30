# NavList #466 — evidence log

> Task branch: `v3/issue-466-navlist` → `bluent-v3`. This ledger separates local builds/tests, real-browser evidence, hosted CI, design review and native assistive-technology evidence.

## Current completion checkpoint — 2026-12-11

### Design and API

- Approved working file: [Bluent v3 Design System (Figma)](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc). Penpot was unavailable for this session; the repository workflow explicitly authorizes this Figma fallback.
- Editable boards on page `00 · Foundation research (#417)` (`0:1`): [Anatomy / API / semantics](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=298-3) (`298:3`); [States / themes / responsive](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=298-45) (`298:45`); [Keyboard / accessibility / ownership](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=298-89) (`298:89`). Each board is marked **DELEGATED DESIGN ACCEPTED** after comparison with source/API and interaction behavior. This is task-level delegated AI acceptance, not independent human designer sign-off or pixel-diff certification.
- Direct API is source-checked and unchanged: `NavList` exposes `ChildContent`, `Compact`, `CollapsedWidth`; `NavItem` exposes `Text`, `Icon` (`IconDefinition?`), `Href`, `Match`, `ChildContent`, `Options`, `Expanded`, `ExpandedChanged`, `AutoCloseDrawer`.

### Local verification

- `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror`: **PASS, 0 warnings / 0 errors**.
- `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore`: **544/544 PASS**.
- Release builds for `Bluent.UI`, Demo.Pages, Demo and Demo.SSR: **PASS, 0 warnings / 0 errors**.
- JS ESM/global bundle and Sass builds: **PASS**; regenerated package assets match source outputs.
- Quality contracts: docs **0 findings**; Skills **7 files reviewed / 0 errors**; Markdown-link check **PASS**; interaction source contract **36/36**; Popover foundation compatibility **8/8**; Popover bundle contract **34/34**; shipped JS/CSS consistency check **PASS**; `git diff --check` **PASS**.
- Local package boundary: tests passed; package was inspected locally only. No NuGet publication or upload was performed.

### NavList browser and interaction evidence

- Local Chrome / Blazor WebAssembly NavList probe: **19/19** assertions. It covers native anchors/disclosures, named navigation landmark, nested Escape/focus return, valid `aria-controls` references, Drawer semantics, RTL and 320px/390px overflow.
- Headed Chrome using macOS system keyboard: **13 trusted key events** — seven sequential Tab destinations, Enter/Space disclosure toggles, and nested Escape/focus restoration. This is keyboard evidence on macOS, not Windows/native screen-reader acceptance.
- Drawer lifecycle: headed Chrome verifies Drawer-owned Escape dismissal, default `AutoCloseDrawer` route dismissal after the normal 250ms fade-out/`animationend`, dialog removal, same-document fragment navigation and launcher focus restoration. Reduced-motion/zero-animation fallback is separately verified.
- Theme/accessibility probe: five named navigation landmarks in the Chromium accessibility tree; Light/Dark, RTL, reduced-motion and combined Dark + forced-colors emulation; focused disclosure outline resolves to system `Highlight`. This is browser emulation, not native OS contrast certification.
- Existing NavList reports and screenshots remain alongside this ledger: `chrome-wasm-interactions.*`, `chrome-wasm-native-keyboard-headed.*`, `chrome-wasm-theme-accessibility.json`, `chrome-wasm-theme-forced-colors.png`, `chrome-wasm-drawer-autoclose-headed.json`, `chrome-wasm-drawer-escape-headed.json`, and `chrome-wasm-drawer-zero-motion.json`.

### Shared Popover async focus regression fixed

- The previous Windows Chrome/WASM Interaction Source Contract run exposed a delayed InteractiveServer hide acknowledgement that could leave focus on a neighboring trigger after a Popover had closed.
- `src/Bluent.UI.Scripts/src/Popover/Popover.ts` now associates pending focus repair with an exact trigger and monotonically increasing generation. After the server acknowledgement and Blazor rerender, the repair reconciles `aria-expanded` and restores focus only if the active element drifted away due to render/lifecycle work. Trusted pointer, keyboard or click input cancels the repair, so it never intentionally overrides a subsequent user action. The generation and user-intent guards have mutation-tested contract coverage.
- Real Chrome runtime after this fix: **WebAssembly 124/124** and **production InteractiveServer 93/93**, zero failed assertions. Separate local run reports and diagnostic screenshots are retained under `runtime/popover-regression/wasm/` (124/124) and `runtime/popover-regression/server/` (93/93). These reports were generated from the final source working tree; they do not represent hosted GitHub Actions.

### Evidence limits and remaining hosted gate

- Native Windows High Contrast / Contrast Themes and spoken Narrator, NVDA or VoiceOver output were **not run** for #466. Do not infer native OS or spoken screen-reader acceptance from browser forced-colors emulation or AX snapshots. No blanket WCAG conformance claim is made.
- Exact-head hosted GitHub Actions must be green on the final pushed PR head. Older runs on predecessor SHAs are historical only and cannot satisfy this gate.
- Work remains isolated to `bluent-v3`; no `Dev`, `main`, stable/v2.x source, NuGet publication, stable release or deployment is included.

## Reproduction commands

```bash
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore
python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
python3 scripts/quality/test_v3_interaction_primitives.py
python3 scripts/quality/test_v3_popover_js_bundle.py
python3 scripts/quality/test_v3_popover_foundation_compatibility.py
python3 scripts/quality/check_v3_popover_js_bundle.py
```
