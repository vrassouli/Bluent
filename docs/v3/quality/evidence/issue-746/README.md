# Issue #746 — DataGrid Frozen Header Horizontal Scroll Alignment Evidence

- **Issue:** `#746` (`[v3/Bug] DataGrid frozen header loses alignment after horizontal scroll`)
- **Parent epic:** `#416`
- **Related work:** `#424` (migration compatibility), `#474` (DataGrid root), `#508` (DataGridColumn)
- **Task branch:** `v3/issue-746-datagrid-frozen-header` (base: `origin/bluent-v3` at `1b111fd666d3b0e6ed73decfa91a54a8b63ec9b6`)
- **Verification date:** `2026-12-24` (AI-performed verification)

## Root Cause Analysis

In Bluent v3, `DataGrid` renders a single virtualized `.rowgroups` stream in both `.header` and `.content`, with `.data-row` styled as `display: flex; width: max-content; min-width: 100%;` and frozen cells styled as `position: sticky; inset-inline-start: <offset>px`. `DataGrid.ts` synchronizes horizontal `scrollLeft` from `.content > .rowgroups` to `.header > .rowgroups` via `ScrollSync`.

In `src/Bluent.UI/Styles/Components/_data-grid.scss`, `.bui-data-grid > .header > .rowgroups` retained `display: flex;` (a leftover from the 2.x split frozen/main rowgroup layout), whereas `.bui-data-grid > .content > .rowgroups` uses block layout (`display: block`). Because `.header > .rowgroups` was a row flex container, its single `.data-row` child (with default `flex-shrink: 1` and `min-width: 100%`) was shrunk by Flexbox to the scrollport width (`clientWidth`) instead of expanding to its `max-content` width, even though its non-shrinking `.cell` children overflowed visually. Since CSS `position: sticky` constrains a sticky element within its containing block (`.data-row`), the frozen header cell had no horizontal travel inside `.data-row` and scrolled out of the viewport along with `.data-row` in both LTR and RTL.

## Source Fix

- Removed the stray `display: flex;` from `.bui-data-grid > .header > .rowgroups` in `src/Bluent.UI/Styles/Components/_data-grid.scss`.
- Recompiled `src/Bluent.UI/Styles/Components/components.css` (`npm run build:scss`) and regenerated `src/Bluent.UI/wwwroot/bluent.ui.components.min.css` (`dotnet build --configuration Release`).
- No public API changes, no markup changes to the single virtualized row stream, and no changes to `ScrollSync` lifecycle or disposal.

## Regression Coverage & Verification Results

1. **Automated browser regression probe (`scripts/quality/probe_v3_datagrid.mjs`):**
   - Added `verifyFrozenHeaderAlignment` exercising real horizontal scroll and `ScrollSync` on the multi-frozen-column grid (`Name` 120px + `Last name` 120px, total 850px) across **4 viewport/direction matrices**: `desktop-ltr` (`1440x1100`), `desktop-rtl` (`1440x1100`), `narrow-ltr` (`390x844`), and `narrow-rtl` (`390x844`).
   - Verified in both **WebAssembly** (`run_v3_datagrid.ps1`) and published **InteractiveServer** (`run_v3_datagrid_server.ps1`) on:
     - **Google Chrome `159.0.8154.113`**: **PASS** — `deltaX = 0` for both frozen columns and all 4 scrollable columns across all 4 matrices; `headerRowWidth = bodyRowWidth = 850`; 0 console errors / 0 page exceptions.
     - **Microsoft Edge `159.0.4402.78`**: **PASS** — `deltaX = 0` for both frozen columns and all 4 scrollable columns across all 4 matrices; `headerRowWidth = bodyRowWidth = 850`; 0 console errors / 0 page exceptions.
2. **Paired OrderDesk migration consumer (`/orders`, local pack `3.0.0-issue746`):**
   - Verified on **Chrome `159.0.8154.113`** and **Edge `159.0.4402.78`** across `narrow-ltr` (`390x844`, `scrollLeft = 200`), `narrow-rtl` (`390x844`, `scrollLeft = -200`), `desktop-ltr` (`1440x1100`), and `desktop-rtl` (`1440x1100`):
     - `narrow-ltr`: frozen `Order` header `x = 25`, body cell `x = 25` (`deltaX = 0`); all 5 columns `deltaX = 0`.
     - `narrow-rtl`: frozen `Order` header `x = 230`, body cell `x = 230` (`deltaX = 0`); all 5 columns `deltaX = 0`.
     - `desktop-ltr` & `desktop-rtl`: all 5 columns `deltaX = 0`; 0 console errors / 0 page exceptions.
3. **Unit & Release solution tests:**
   - Focused DataGrid tests (`--filter "FullyQualifiedName~DataGrid"`): **25/25 passed**.
   - Full Release solution test suite (`dotnet test --configuration Release --no-restore`): **1105/1105 passed** (0 failures, 0 warnings).

## Retained Artifacts (`browser-local/`)

- `chrome-webassembly-data-grid.json`, `edge-webassembly-data-grid.json`
- `chrome-interactiveserver-data-grid.json`, `edge-interactiveserver-data-grid.json`
- `orderdesk-after-frozen-header-chrome-edge.json`
- Frozen-scroll alignment screenshots for Chrome & Edge (`*-data-grid-frozen-*.png`, `orderdesk-after-*-narrow-*.png`)
