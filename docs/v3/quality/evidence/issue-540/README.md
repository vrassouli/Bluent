# Issue #540 — MdiTabList reorder evidence

**Status:** implementation, delegated AI review, editable design alignment and Chrome production runtime checks are complete. The task remains on its isolated v3 branch; it is not merged or released.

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
- [x] Full Release solution tests: **944/944**.
- [x] JS and SCSS builds; Utilities, Demo Pages, SSR and InteractiveWebAssembly Release builds all pass with warnings-as-errors.
- [x] v3 docs/Skill contracts (0 findings/errors), Markdown link audit (588 files), public API inventory (66 rows), and `git diff --check`.
- [x] Production InteractiveServer / Chrome: **28/28**, zero runtime errors and zero HTTP failures.
- [x] Production InteractiveWebAssembly / Chrome: **28/28**, zero runtime errors and zero HTTP failures.
- [x] 12-cycle open/close lifecycle soak (3 warm-up, 9 measured).
- [x] Penpot anatomy/API export reviewed; API and reorder controls aligned with implementation.
- [x] Pointer drag/drop removed from #540 after the native gesture did not pass runtime verification; it is not advertised as shipped behavior.
- [ ] Microsoft Edge matrix: Edge is not installed on the connected MacBook; no Edge result is claimed.
- [ ] Native Windows Contrast Themes and spoken assistive-technology verification. Browser emulation is not equivalent to OS contrast or spoken AT.

## Runtime matrix

| Renderer | Browser | Result | Report / screenshots |
|---|---|---|---|
| WebAssembly | Chrome 159.0.8154.112 | PASS 28/28 | `chrome-production-interactive-webassembly-reorder-report.json`; `chrome-wasm-*.png` |
| WebAssembly | Edge | Not run — Edge not installed | Not available |
| Production InteractiveServer | Chrome 159.0.8154.112 | PASS 28/28 | `chrome-production-interactive-server-reorder-report.json`; `chrome-production-server-*.png` |
| Production InteractiveServer | Edge | Not run — Edge not installed | Not available |

Both browser reports were captured from the uncommitted task working tree while Git HEAD still identified the base commit `83b359784d7803d9b6f06d595b302c4dd3b51b52`. Their `sourceCommit` fields are therefore the base-HEAD marker, **not** a claim that the task changes were committed at that SHA. The exact pre-commit working-tree source snapshot SHA-256 is recorded in `AI-REVIEW.md`.

## Branch / release boundary

- Branch: `v3/issue-540-mditablist-reorder`, based on and targeting `bluent-v3`.
- No changes to `Dev`, `main`, stable branches or released 2.x assets.
- No issue closure or Done transition until reviewable PR checks pass and the PR is accepted/merged into `bluent-v3`.
