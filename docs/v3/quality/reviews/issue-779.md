# Issue #779 — AI security and integration review

- Review type: delegated AI technical/supply-chain review; no independent human auditor sign-off is represented.
- Task branch: v3/issue-779-npm-security.
- Base: bluent-v3 after PR #780 merge commit 6d8b8b2653296d25b0441b72013c8edc193ca711.
- Lockfile commit after rebase: 03489aa2fb1323e02fdfae14c629f5a0b86f47d9.
- Design source: Bluent v3 Design System, Page 03 — Quality & migration, board 6d8041ee-a99d-808b-8009-2cd2b54adbf8.
- Evidence: docs/v3/quality/evidence/issue-779/README.md.

## Findings and decisions

| Finding | Severity | Decision |
|---|---:|---|
| UI Scripts npm graph contained 10 advisories (1 critical, 4 high, 4 moderate, 1 low). | P1 | Fixed using npm audit fix without --force; current npm audit reports zero. |
| Direct package ranges or runtime dependencies could change during remediation. | P1 | package.json is unchanged; no new runtime dependency or advisory suppression. |
| Toolchain upgrade could produce stale or mismatched shipped bundles. | P1 | Rebuilt ESM/global output with webpack 5.114.5, copied all JS/maps to wwwroot and passed the parity contract. |
| Toolchain-generated bundles could regress the just-merged Popover fix. | P1 | Repeated the real DockPanel close/Tooltip/reopen test after the new build: 478/478 across Chrome/Edge × WebAssembly/InteractiveServer. |
| NuGet dependencies could have independent advisories. | P1 | Solution-wide transitive vulnerability scan reports no vulnerable packages. |
| Dependency graph could be internally inconsistent after lockfile updates. | P2 | npm ls --all succeeds with a valid tree. |

## Verification

- npm ci: passed.
- UI Scripts npm audit: 0.
- Charts Scripts npm audit: 0.
- NuGet vulnerable packages: 0.
- webpack 5.114.5 ESM/global build: passed.
- Shipped bundle parity: passed.
- Release solution build: 0 warnings / 0 errors.
- Full solution tests: 1,134/1,134.
- Popover JS regression: 36/36; foundation compatibility: 8/8.
- v3 docs contract: 0 findings; Skills contract: 8 reviewed files, 0 errors.
- Markdown links: 727 files; public inventory: 141 candidates / 67 retrieval families.
- Real browser regression after toolchain update: Chrome WASM 135/135; Chrome InteractiveServer 104/104; Edge WASM 135/135; Edge InteractiveServer 104/104.
- Exact PR-head hosted CI remains pending and must pass before Project #5 can move to Done.

## Residual limits

- This remediation affects the build-time UI scripts toolchain only. It does not change the public API, visual component contract or runtime dependencies.
- Browser-emulated forced colors are not native OS contrast certification; no spoken screen-reader session is claimed for this security issue.
- The Penpot board is an AI-authored engineering flow, not independent human design approval.
- No stable 2.x branch, NuGet package, release tag or deployment is changed by this task.

## Assessment

No local blocking finding remains. The lockfile-only remediation is reproducible, the full solution and all npm/NuGet audits pass, and the Popover regression remains green after rebuilding shipped assets with the patched toolchain. Accept only after exact-head hosted CI passes and the PR is merged into bluent-v3.
