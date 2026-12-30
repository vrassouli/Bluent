# MenuItem #517 — verification ledger

## Final merged-head verification — 2026-12-09

- Implementation branch: `v3/issue-517-menuitem`, based on `bluent-v3` after MenuList #462 PR #611 merged as `d68c3335449bc3fa793ee9c1ed28f0497bf6fe0f`. PR #612 then merged this implementation on 2026-12-09 as `ce77f1eab84f202693ad9dc4a7dec5cf4077dd49` from exact head `c21089ad44355f5ff191f5f4824a6ae86fb058dc`; Issue #517 is closed/completed.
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

## Acceptance limits after merge

- Exact-head GitHub Actions for `c21089ad44355f5ff191f5f4824a6ae86fb058dc` passed **13/13 workflows**; all four Chrome/Edge × WASM/production InteractiveServer cells passed 27/27 assertions (108/108 total).
- Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver output and pixel-diff certification are not claimed. A browser DOM/ARIA inspection is not spoken screen-reader acceptance.
- No independent third-party human designer sign-off is claimed; the editable Penpot Page 81 boards and delegated 2026-12-07 design/API decision are recorded in the component contract.
- PR #612 is merged and Issue #517 is closed/completed. Project #5 card status is not independently verified in this audit. MenuItem v3 remains unreleased; no stable `Dev`/`main`, 2.x package, release or deployment is changed.

## Merge and issue status reconciliation

PR #612 merged into `bluent-v3` on 2026-12-09 as `ce77f1eab84f202693ad9dc4a7dec5cf4077dd49` from exact head `c21089ad44355f5ff191f5f4824a6ae86fb058dc`. GitHub Actions for that exact head completed **13/13 workflows successfully**. Issue #517 metadata is closed/completed. Its body still contains earlier draft-era wording that calls the design boards DRAFT, Project #5 Backlog and keyboard behavior unaccepted; this body text is stale relative to PR #612 and the completed issue metadata. Do not infer the Project #5 card status from issue closure. The merged PR's acceptance limits remain in force: native OS contrast, spoken AT, independent third-party designer signature and pixel-diff are not claimed.
