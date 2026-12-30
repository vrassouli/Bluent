# Issue #779 — npm supply-chain remediation

## Scope

Remove the vulnerable transitive packages from the Bluent.UI.Scripts build toolchain without forced upgrades, direct dependency range changes, runtime dependency changes, advisory suppressions or unrelated product changes.

## Design record

- Owned Penpot file: Bluent v3 Design System, b64f6665-c9ab-80b5-8008-c4ac99d9d000
- Page 03 — Quality & migration: 07c521b9-e441-80bd-8008-c4ad87df93c3
- Issue system-flow board: 6d8041ee-a99d-808b-8009-2cd2b54adbf8
- Board documents audit → compatible lockfile remediation → dependency review → clean install/build → zero-advisory and asset-parity gate.
- Design review is AI-performed engineering-flow review, not independent human sign-off.

## Initial and current audit

| Severity | Initial npm audit | Current npm audit |
|---|---:|---:|
| Critical | 1 | 0 |
| High | 4 | 0 |
| Moderate | 4 | 0 |
| Low | 1 | 0 |
| **Total** | **10** | **0** |

The affected workspace is src/Bluent.UI.Scripts. src/Bluent.UI.Charts.Scripts also reports zero npm vulnerabilities. The solution-wide NuGet vulnerability scan reports no vulnerable packages.

## Remediation decisions

- Applied npm audit fix without --force.
- package.json is unchanged; the direct dependency ranges remain unchanged.
- Build/source changes are limited to package-lock.json and regenerated ESM/global distribution and published wwwroot JS assets; evidence and Skills documentation are updated separately.
- Key compatible transitive resolutions include webpack 5.114.5, cross-spawn 7.1.2, browserslist 4.30.0 and fast-uri 3.1.9.
- No advisory suppression, new runtime package, or direct dependency major upgrade was introduced.

## Local verification checkpoint

- npm audit: 0 vulnerabilities in UI scripts.
- npm audit in Charts scripts: 0 vulnerabilities.
- npm ls --all: valid dependency tree.
- dotnet list package --vulnerable --include-transitive: no vulnerable packages in all solution projects.
- npm ci: passed with the updated lockfile.
- webpack ESM/global build: passed on webpack 5.114.5.
- Popover JS bundle contract: passed after synchronizing dist output to Bluent.UI/wwwroot.

## Final combined verification

The task branch was rebased onto the Popover fix merged by PR #780:

- Base integration commit: 6d8b8b2653296d25b0441b72013c8edc193ca711
- Lockfile remediation commit after rebase: 03489aa2fb1323e02fdfae14c629f5a0b86f47d9
- package.json remains unchanged; npm audit fix was run without --force.
- ESM/global bundles were regenerated with webpack 5.114.5 and copied to Bluent.UI/wwwroot. All four shipped JS/map assets pass the source/dist/wwwroot parity check.

| Check | Result |
|---|---:|
| npm ci | Passed |
| UI Scripts npm audit | 0 vulnerabilities |
| Charts Scripts npm audit | 0 vulnerabilities |
| npm ls --all | Valid dependency tree |
| NuGet vulnerable packages, transitive included | 0 |
| ESM/global webpack build | Passed |
| Shipped JS asset parity | Passed |
| Release solution build | 0 warnings, 0 errors |
| Full solution tests | 1,134 / 1,134 |
| Popover JS regression suite | 36 / 36 |
| Popover foundation compatibility | 8 / 8 |
| v3 docs contract | 0 findings |
| v3 Skills contract | 8 files reviewed, 0 errors |
| Markdown links | 727 files, no broken local links |
| v3 public inventory | 141 candidates, 67 retrieval families; check passed |

### Runtime regression after the patched toolchain build

The updated generated assets were re-tested after the webpack upgrade. The real DockPanel Explorer Close Tooltip was opened before the actual click in every browser/render-mode cell; the click closed the panel and Tooltip, Explorer reopened, and no heap-lock or JavaScript runtime exception was recorded.

| Browser / render mode | Assertions | Failures |
|---|---:|---:|
| Chrome / WebAssembly | 135 / 135 | 0 |
| Chrome / InteractiveServer | 104 / 104 | 0 |
| Edge / WebAssembly | 135 / 135 | 0 |
| Edge / InteractiveServer | 104 / 104 | 0 |
| **Total** | **478 / 478** | **0** |

Four JSON reports and 22 PNG captures are retained under runtime/chrome-wasm, runtime/chrome-server, runtime/edge-wasm and runtime/edge-server. Each contains the dedicated DockPanel close/reopen screenshot. The browser runner left zero test-owned browser processes.

## Review provenance and residual limits

- Delegated technical/security review is AI-performed; no independent human designer or security-auditor sign-off is represented.
- Browser-emulated forced colors are not native Windows Contrast Themes certification.
- No spoken screen-reader session or blanket WCAG certification is claimed.
- Hosted CI for the final PR head must be checked before moving Issue #779 to Done.
## Release boundary

This is build-toolchain security maintenance. It does not change public APIs, component visuals, runtime dependencies, stable 2.x packages or deployments. Issue #779 must be merged into bluent-v3 before v3 GA; no stable publication is authorized by this issue.
