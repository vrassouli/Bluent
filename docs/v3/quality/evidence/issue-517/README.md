# MenuItem #517 — verification ledger

## Implementation checkpoint — 2026-12-09

- Branch: `v3/issue-517-menuitem`, based on `bluent-v3` after MenuList #462 PR #611 merged as `d68c3335449bc3fa793ee9c1ed28f0497bf6fe0f`.
- Focused MenuItem HtmlRenderer tests: **7/7 passed**.
- Menu and MenuList renderer regression tests: **9/9 passed**.
- Full Release solution test suite: **505/505 passed**.
- Release solution, Bluent.UI and Demo.Pages builds with `--warnaserror`: **0 warnings / 0 errors** for each.
- Sass output regenerated; tracked component CSS and minified distributed CSS updated through the repository build pipeline.
- Docs contract: **0 findings**; Skills contract: **0 errors**; Markdown links: **338 files**; public API inventory check: pass; `git diff --check`: clean.
- Popover JS bundle/source sync: pass; bundle regression tests **32/32**; foundation compatibility **8/8**.

## Real browser evidence — 108/108

The existing `scripts/quality/probe_v3_menuitem_submenu_viewport.mjs` was extended to exercise the #517 item contract, and is already included in `.github/workflows/v3-menu-runtime-contract.yml` for Chrome/Edge × WASM/Server. Final local Dev01 runs using real CDP pointer and keyboard input passed:

| Browser / render mode | Assertions | Failures | Screenshots | Cleanup |
|---|---:|---:|---:|---|
| Chrome / Debug WebAssembly | 27/27 | 0 | 6 | passed |
| Edge / Debug WebAssembly | 27/27 | 0 | 6 | passed |
| Chrome / production-published InteractiveServer | 27/27 | 0 | 6 | passed |
| Edge / production-published InteractiveServer | 27/27 | 0 | 6 | passed |
| **Total** | **108/108** | **0** | **24** | **all cleanup assertions true** |

Each cell retains one machine-readable `menuitem-submenu-viewport.json` report under `runtime/<cell>/`. In every report, `browserStopped`, `browserParentStopped`, `browserProfileStopped` and `appStopped` are `true`. The profile cleanup excludes its own PowerShell PID, verifies no process retains the exact unique `--user-data-dir`, and removes the isolated temporary profile. No ordinary user browser profile is touched.

Assertions cover:

- Disabled leaf exposes `role=menuitem`, `tabindex=-1`, `aria-disabled=true`, no active href/anchor and no native disabled leakage.
- A focused disabled leaf cannot activate through real CDP pointer click, Enter or Space and does not invoke its callback.
- Checked remains a visual marker on a normal menuitem, with no `aria-checked` or checkbox/radio role.
- Enabled Href remains a native anchor with menuitem role and safe `target`/`rel`/accessible-name behavior.
- Disabled submenu exposes truthful `aria-haspopup`, `aria-expanded`, `aria-controls` and `aria-disabled`; pointer click, ArrowRight, Enter, Space and hover cannot open it.
- Nested submenu geometry remains inside 320px, 390px and 1200px viewports in LTR and RTL after the entry transition has settled.

The initial probe measured the surface during its CSS entrance transform, producing a transient 5px false overflow in two RTL samples. The probe now waits for the transition to settle before measuring; all final cells pass. Root-menu setup uses a real CDP pointer click and waits for the final `aria-expanded=true` state, including InteractiveServer.

## Remaining acceptance limits

- These are local real-browser results. Exact-head GitHub Actions on the pushed PR must repeat the four cells before merge.
- Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver output and pixel-diff certification are not claimed. A browser DOM/ARIA inspection is not spoken screen-reader acceptance.
- No independent third-party human designer sign-off is claimed; the editable Penpot Page 81 boards and delegated 2026-12-07 design/API decision are recorded in the component contract.
- No stable `Dev`/`main`, 2.x package, release or deployment is changed. MenuItem v3 remains unreleased until an accepted PR is merged into `bluent-v3`.