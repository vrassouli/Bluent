# DockContainer title contrast — Issue #662 evidence

Status: implementation in progress on `v3/issue-662-dockcontainer-contrast` (target `bluent-v3`).

## Design provenance

- Owned Penpot file: **Bluent v3 Design System**.
- Page 135: `d4e4783c-f3fd-80a3-8009-1fcaf672f447`.
- Editable #662 engineering design board: `7a328fe9-730b-808a-8009-1ffc2d210d13`.
- [Open the design page](https://penpot.matemcp.com/?screen=workspace&team-id=b64f6665-c9ab-80b5-8008-c3c17dfc1705&file-id=b64f6665-c9ab-80b5-8008-c4ac99d9d000&page-id=d4e4783c-f3fd-80a3-8009-1fcaf672f447).
- The board is an AI-reviewed engineering draft; it is not an independent human designer signature or pixel-diff baseline.

## Intended behavior

The built-in title foreground is `--colorNeutralForeground1` over the existing `--colorNeutralBackground2` surface. Expected default neutral pairings are Light `#242424` over `#fafafa` (14.87:1) and Dark `#ffffff` over `#1f1f1f` (16.48:1). The style does not override caller-supplied `HeaderContent`.

## Runtime evidence

**Production-published Demo.SSR · Chrome 159.0.8154.112 · 2026-12-20**

The dedicated CDP probe is `scripts/quality/probe_v3_dockcontainer_contrast.mjs`, invoked by `scripts/quality/run_v3_dockcontainer_contrast.sh`. It uses the actual published DockPanels SSR DOM and injects the freshly generated `bluent.ui.theme.default.min.css` and `bluent.ui.components.min.css` bundles into the page for computed-style evaluation. This is necessary because the local `MapStaticAssets` host returned empty stylesheet rule sets for the linked `_content/Bluent.UI/*.css` URLs in this local run; the report records that distinction in `styleInjection.nativeLinks`.

- **9/9 assertions passed**, 0 failures, 0 browser runtime errors, 0 HTTP failures.
- Five visible DockContainer titles (three independent areas plus the nested/other two demo containers) all resolved to the expected theme pair.
- Light LTR: foreground `rgb(36, 36, 36)` on header `rgb(250, 250, 250)`, **14.87:1** for all five titles.
- Dark RTL: foreground `rgb(255, 255, 255)` on header `rgb(31, 31, 31)`, **16.48:1** for all five titles.
- Dark RTL also passed at 390px and 320px. The shell had no local horizontal overflow at either width.
- More actions remained keyboard-focusable and did not alter the title foreground.
- Four screenshots: `browser-production/chrome-dockcontainer-light-1440.png`, `chrome-dockcontainer-dark-rtl-1440.png`, `chrome-dockcontainer-dark-rtl-390.png`, `chrome-dockcontainer-dark-rtl-320.png`. Full JSON: `browser-production/chrome-report.json`.
- The probe cleaned its own Chrome process/profile; report cleanup shows `remaining=0`.

**Explicit local runtime limits:** the `#dockpanel-server-ready` marker remained `false` in this environment, so this is a computed CSS test against production-published SSR markup, not an InteractiveServer/SignalR interaction test. The browser-emulated 320/390px sizes are responsive viewport emulation, not physical-device tests. Edge is not installed on this MacBook, so the local four-cell browser matrix could not be completed. Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver output and a human designer signature were not captured.

## Build and test evidence

- SCSS build: PASS.
- `DockPanelRenderSemanticsTests`: **8/8 PASS**.
- `Bluent.UI` Release build: **0 warnings / 0 errors**.
- `Bluent.UI.Demo.Pages` Release build: **0 warnings / 0 errors**.
- `check_v3_dockcontainer_contrast.py`: PASS; confirms 20 theme CSS files (10 Light / 10 Dark) supply both semantic roles and the direct title rule contains no hard-coded color.
- `test_v3_dockcontainer_contrast.py`: **3/3 PASS**.
- `check_v3_docs_contract.py`: PASS, 0 findings.
- `check_v3_skill_contract.py`: PASS, 0 errors.
- `check_markdown_links.py`: PASS, 663 Markdown files checked.
- `audit_v3_public_inventory.py --check`: PASS, 140 source candidates / 66 retrieval families; no public inventory change.
- Full `Bluent.sln` Release build with `-warnaserror`: **0 warnings / 0 errors**.
- Full Release solution test run: **1,080/1,080 passed**, 0 failed, 0 skipped.
- `git diff --check`: PASS.

## Review disposition

The CSS implementation and all locally executable acceptance checks pass. No blocking source/API, theme-token, renderer-test, build, responsive viewport, or computed-contrast finding remains in the tested scope. The open residual evidence items are the local InteractiveServer readiness marker/SignalR path, Edge availability on this MacBook, native Windows Contrast Themes, spoken screen-reader output, independent human design sign-off and pixel-diff certification. Those are reported as limits, not represented as passes.

## Explicit limits

Do not infer native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver acceptance, or independent human design approval from browser emulation or this Penpot engineering draft.
