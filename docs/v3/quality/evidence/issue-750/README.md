# Issue #750 — DateField Trigger Button Height Alignment Evidence

- **Issue:** `#750` (`DateField: trigger button height (48px) mismatches .bui-field height (32px) in default Medium size`)
- **Task branch:** `v3/issue-750-datefield-height` (base: `origin/bluent-v3` at `97be820d`)
- **Verification date:** `2026-12-25` (AI-performed verification)

## Root Cause Analysis

In `src/Bluent.UI/Styles/Components/_field.scss`, `.bui-field` uses `box-sizing: border-box`, `border-width: 1px`, and `min-height: var(--fui-text-field-min-height)` where `--fui-text-field-min-height` resolves to `32px` (default Medium), `24px` (`.small`), and `40px` (`.large`), with `.end-addon` sizing to `min-width: var(--fui-text-field-min-height); height: 100%`.

In `src/Bluent.UI/Styles/Components/_calendar.scss`, `.bui-button.datefield-calendar-trigger` hardcoded `width: 48px` and heights of `46px` (Medium), `38px` (Small), and `54px` (Large). Because the trigger button sits inside `.end-addon`, its oversized height stretched `.bui-field` to `48px` (Medium), `40px` (Small), and `56px` (Large), breaking horizontal form-row alignment with sibling field components (`TextField`, `TimeField`, `NumericField`, `SelectField`, `MaskedField`).

## Source Fix

- Updated `.bui-button.datefield-calendar-trigger` in `src/Bluent.UI/Styles/Components/_calendar.scss` to align trigger geometry with `.bui-field` vertical dimensions (outer field height minus 2px border):
  - Base width token: `var(--fui-text-field-min-height, 32px)`
  - Medium (`:not(.small):not(.large)`): `32px × 30px` -> `32px` outer `.bui-field`
  - Small (`.small`): `24px × 22px` -> `24px` outer `.bui-field`
  - Large (`.large`): `40px × 38px` -> `40px` outer `.bui-field`
- Recompiled `src/Bluent.UI/Styles/Components/components.css` via Sass and regenerated `src/Bluent.UI/wwwroot/bluent.ui.components.min.css` via `dotnet build -c Release -warnaserror`.
- No public API, Razor markup, or calendar popup behavior changes.

## Verification Results (AI-Performed)

1. **Real-browser verification (`Chrome/159.0.8154.113` and `Edg/159.0.4402.78`, WebAssembly & published InteractiveServer):**
   - `/components/date-fields`:
     - Default Medium (`#datefield-day-bounded`): `.bui-field` height `32px`, trigger `32px × 30px` (**PASS**)
     - Explicit Medium (`#datefield-year-mode`): `.bui-field` height `32px`, trigger `32px × 30px` (**PASS**)
     - Small (`#datefield-month-mode`): `.bui-field` height `24px`, trigger `24px × 22px` (**PASS**)
     - Large RTL Persian (`#datefield-dateonly-fa`): `.bui-field` height `40px`, trigger `40px × 38px` (**PASS**)
     - Large with calendar matches Large without calendar (`#datefield-no-calendar`, `40px`) (**PASS**)
   - `/components/text-fields`:
     - Default Medium `DateField` (`32px`) matches sibling Medium `TextField` (`32px`) (**PASS**)
   - `0` console errors / `0` uncaught page exceptions across all 4 browser/render-mode matrices.
2. **Release solution build & test suite:**
   - `dotnet build Bluent.sln -c Release -warnaserror`: **0 warnings, 0 errors**.
   - `dotnet test Bluent.sln -c Release --no-build`: **1108/1108 passed**.
3. **Repo quality contract scripts:**
   - `check_v3_docs_contract.py`, `check_v3_skill_contract.py`, `check_markdown_links.py`, `git diff --check`: **PASS**.

## Retained Artifacts (`browser-local/`)

- `chrome-webassembly-report.json`, `edge-webassembly-report.json`
- `chrome-interactiveserver-report.json`, `edge-interactiveserver-report.json`
- `chrome-webassembly-date-fields.png`, `edge-webassembly-date-fields.png`
- `chrome-interactiveserver-date-fields.png`, `edge-interactiveserver-date-fields.png`
