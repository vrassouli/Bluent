# Issue #751 — NavList Compact Mode Vertical Text Wrapping Evidence

- **Issue:** `#751` (`NavList: Compact mode stretches NavItem height (~156px) due to invisible text wrapping vertically`)
- **Task branch:** `v3/issue-751-navlist-compact` (base: `origin/bluent-v3` at `97be820d`)
- **Verification date:** `2026-12-25` (AI-performed verification)

## Root Cause Analysis

In `src/Bluent.UI/Styles/Components/_nav-list.scss`, `.bui-nav-list .bui-nav-item .content .text` sets `flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; white-space: normal;` so long labels wrap cleanly in expanded mode.

In compact mode (`.bui-nav-list.compact .bui-nav-item .content .text`), only `max-width: 0; opacity: 0;` was applied. Because `overflow-wrap: anywhere` and `white-space: normal` remained active without `overflow: hidden` or `max-height: 0`, the browser wrapped the invisible text one character per line inside the zero-width box, stretching `.bui-nav-item .content` vertically (e.g., `~156px` instead of `40px`).

## Source Fix

- Updated `.bui-nav-list.compact .bui-nav-item .content .text` in `src/Bluent.UI/Styles/Components/_nav-list.scss` to:
  - `flex: 0 0 0; max-width: 0; max-height: 0; opacity: 0; overflow: hidden; white-space: nowrap;`
- Kept the `.text` element in the DOM (avoiding `display: none`) so screen readers and assistive technologies still receive the item's accessible name.
- Recompiled `src/Bluent.UI/Styles/Components/components.css` via Sass and regenerated `src/Bluent.UI/wwwroot/bluent.ui.components.min.css` via `dotnet build -c Release -warnaserror`.
- No public API or Razor markup changes.

## Verification Results (AI-Performed)

1. **Real-browser verification (`Chrome/159.0.8154.113` and `Edg/159.0.4402.78`, WebAssembly & published InteractiveServer):**
   - `/components/nav-lists` (Compact navigation section):
     - Visible compact `NavItem` `.content` heights measure `40px` in both LTR and RTL (never stretched to `~156px`) (**PASS**)
     - Compact `.text` nodes collapse to `0px × 0px` with `white-space: nowrap`, `overflow: hidden`, `opacity: 0`, `max-width: 0px`, `max-height: 0px` while preserving `textContent` (`Overview`, `Components`) (**PASS**)
     - Non-compact `NavList` items continue to render visible text and normal single-line height (`40px`) (**PASS**)
   - `0` console errors / `0` uncaught page exceptions across all 4 browser/render-mode matrices.
2. **Release solution build & test suite:**
   - `dotnet build Bluent.sln -c Release -warnaserror`: **0 warnings, 0 errors**.
   - `dotnet test Bluent.sln -c Release --no-build`: **1108/1108 passed**.
3. **Repo quality contract scripts:**
   - `check_v3_docs_contract.py`, `check_v3_skill_contract.py`, `check_markdown_links.py`, `git diff --check`: **PASS**.

## Retained Artifacts (`browser-local/`)

- `chrome-webassembly-report.json`, `edge-webassembly-report.json`
- `chrome-interactiveserver-report.json`, `edge-interactiveserver-report.json`
- `chrome-webassembly-navlist-compact-ltr.png`, `chrome-webassembly-navlist-compact-rtl.png`
- `edge-webassembly-navlist-compact-ltr.png`, `edge-webassembly-navlist-compact-rtl.png`
- `chrome-interactiveserver-navlist-compact-ltr.png`, `chrome-interactiveserver-navlist-compact-rtl.png`
- `edge-interactiveserver-navlist-compact-ltr.png`, `edge-interactiveserver-navlist-compact-rtl.png`
