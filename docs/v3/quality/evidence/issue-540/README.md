# Issue #540 — MdiTabList reorder evidence

**Status:** implementation and delegated AI review are complete. The task is rebased on the current `bluent-v3` integration head and has an open PR; it is not yet merged or released.

## Design provenance and visual review

- Authoritative artifact: Penpot **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, revision **1482**.
- Page 101: `0d7c2902-eb0f-8016-8009-1de839744f52` — MdiTabList reorder contract · #540.
- Boards: anatomy/API `0d7c2902-eb0f-8016-8009-1de839a26ef4`; state matrix `0d7c2902-eb0f-8016-8009-1de8a3e439a1`; RTL/Overflow/accessibility `0d7c2902-eb0f-8016-8009-1de8a64c54e7`.
- The editable design was revised to match the shipped API and controls: `Reorderable`, controlled `TabOrder`, and `TabOrderChanged`; separate Move earlier/Move later actions outside the semantic tablist; no in-tab drag affordance, insertion marker, or drop target; boundary, committed-move and controlled-order states; More selects the document and the independent controls operate on the selected stable TabId.
- Exported the anatomy/API board from Penpot and visually inspected its layout after the revision. This is an AI-performed design review, not human designer sign-off or independent design approval.

## Completed checks

- [x] Stable-ID order helper tests: requested IDs, duplicate IDs, unknown IDs and opening-sequence fallback.
- [x] Public API reflection test confirms additive opt-in API and legacy defaults.
- [x] Focused MDI/TabList tests: **17/17**.
- [x] Full Release solution build: **PASS, 0 warnings / 0 errors**.
- [x] Full Release solution tests after rebasing on the current v3 head: **972/972**.
- [x] JS and SCSS builds; Utilities, Demo Pages, SSR and InteractiveWebAssembly Release builds all pass with warnings-as-errors.
- [x] v3 docs/Skill contracts (0 findings/errors), Markdown link audit (602 files), public API inventory (66 rows), and `git diff --check`.
- [x] Production InteractiveServer / Chrome: **28/28**, zero runtime errors and zero HTTP failures.
- [x] Production InteractiveWebAssembly / Chrome: **28/28**, zero runtime errors and zero HTTP failures.
- [x] 12-cycle open/close lifecycle soak (3 warm-up, 9 measured) on both renderers.
- [x] Penpot anatomy/API export reviewed; API and reorder controls aligned with implementation.
- [x] Pointer drag/drop removed from #540 after the native gesture did not pass runtime verification; it is not advertised as shipped behavior.
- [ ] Microsoft Edge matrix: Edge is not installed on the connected MacBook; no Edge result is claimed.
- [ ] Native Windows Contrast Themes and spoken assistive-technology verification. Browser emulation is not equivalent to OS contrast or spoken AT.

## Runtime matrix

| Renderer | Browser | Result | Captured at | Report / screenshots |
|---|---|---|---|---|
| Production InteractiveServer | Chrome 159.0.8154.112 | PASS 28/28 | 2026-12-19T06:49:45.476Z | `chrome-production-interactive-server-reorder-report.json`; `chrome-production-server-mdi-reorder-*.png` |
| Production InteractiveWebAssembly | Chrome 159.0.8154.112 | PASS 28/28 | 2026-12-19T06:50:44.032Z | `chrome-production-interactive-webassembly-reorder-report.json`; `chrome-wasm-*.png` |
| Production InteractiveServer | Edge | Not run — Edge not installed | — | Not available |
| Production InteractiveWebAssembly | Edge | Not run — Edge not installed | — | Not available |

Both final Chrome reports identify the task implementation commit `19c26f25cdcbb44dc8c8eaf8b679478cdf76de0a` in their `sourceCommit` fields. Exact source snapshot SHA-256 and the post-rebase AI review are recorded in `AI-REVIEW.md`.

## Branch / PR / release boundary

- Task branch: `v3/issue-540-mditablist-reorder`.
- Rebased integration base: `bluent-v3` head `70cb723b`; the #540 migration entry is M106, following intervening M103–M105 entries.
- PR: [#708 — feat(mdi): add accessible tab reordering](https://github.com/vrassouli/Bluent/pull/708), targeting `bluent-v3`.
- No changes to `Dev`, `main`, stable branches or released 2.x assets.
- No issue closure or Done transition until the refreshed PR is accepted and merged into `bluent-v3`.
