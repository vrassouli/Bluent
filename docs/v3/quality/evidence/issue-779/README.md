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
- Only package-lock.json and regenerated ESM/global distribution and published wwwroot JS assets are modified.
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

## Integration still required

The task branch was created from bluent-v3 before PR #780 (Issue #778) merged. The final security PR must rebase onto the merged Popover fix and regenerate the ESM/global and wwwroot assets from the combined source. Then rerun the full Release build, solution tests, all npm/.NET audits, bundle parity, docs/Skills checks and exact-head hosted CI. This checkpoint is not the final merged evidence.

## Release boundary

This is build-toolchain security maintenance. It does not change public APIs, component visuals, runtime dependencies, stable 2.x packages or deployments. Issue #779 must be merged into bluent-v3 before v3 GA; no stable publication is authorized by this issue.
