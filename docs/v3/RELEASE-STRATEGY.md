# Bluent v3 — Release Readiness, Channels, and Package Strategy (#427)

> **Status: Proposed / Unreleased (bluent-v3).** This document defines the release channels, package synchronization, metadata audit, docs/demo version selection, Go/No-Go gates, and rollback procedures for Bluent v3. It does **not** authorize publishing NuGet packages, creating release tags, or merging into `dev` / `main`. Every official publication requires explicit maintainer Go/No-Go approval. Existing 2.x consumers remain on the released 2.x line (`v2.1.2` on protected main).

## 1. Scope and Source Mapping

Issue [#427](https://github.com/vrassouli/Bluent/issues/427) (parent epic [#416](https://github.com/vrassouli/Bluent/issues/416)) is the last-stage release-governance gate for the isolated `bluent-v3` program. It builds directly on existing repository release infrastructure and quality gates:

| Domain | Authoritative Source / Artifact | Current Role |
| --- | --- | --- |
| Baseline release policy | [`RELEASING.md`](../../RELEASING.md) | 2.x SemVer, `CHANGELOG.md`, `nuget-production` environment, and manual `publish.yml` rules |
| Branch & protection policy | [`docs/v3/BRANCHING.md`](BRANCHING.md) | `main` freeze (ruleset `#24813649`), `bluent-v3` PR-only integration (ruleset `#24813657`) |
| Automated release workflow | [`.github/workflows/publish.yml`](../../.github/workflows/publish.yml) | Manual `workflow_dispatch(version, publish)` + `dev` PR dry-run (`0.0.0-ci.<run>`) |
| Deterministic release validator | [`scripts/release/release_tools.py`](../../scripts/release/release_tools.py) | SemVer check, 5-package alignment/metadata/README check, `CHANGELOG.md` extraction, NuGet preflight |
| Local v3 package boundary gate | [`.github/workflows/v3-local-pack-boundary.yml`](../../.github/workflows/v3-local-pack-boundary.yml) · [`scripts/quality/check_v3_nuget_boundary.py`](../../scripts/quality/check_v3_nuget_boundary.py) | Verifies `Bluent.UI` static web assets, legacy theme bundles, opt-in v3 CSS, and allowed icon fonts |
| PR quality & browser matrix | [`docs/v3/quality/EVIDENCE-AND-GATES.md`](quality/EVIDENCE-AND-GATES.md) | `.NET 10` zero-warning build/test, 5-package CI dry-run pack, Chrome/Edge × Server/WASM + Firefox/WebKit |
| Demo deployment workflows | [`.github/workflows/static.yml`](../../.github/workflows/static.yml) (2.x) · [`.github/workflows/v3-demo-dispatch.yml`](../../.github/workflows/v3-demo-dispatch.yml) (v3) | Separates released 2.x GitHub Pages from the prerelease `vrassouli/Bluent-V3-Demo` site |
| 2.x → 3.x migration proof | [`docs/v3/migration/2x-to-3x.md`](migration/2x-to-3x.md) · [`samples/Bluent.Migration/README.md`](../../samples/Bluent.Migration/README.md) · [`docs/v3/design/MIGRATION-IMPACT-LEDGER.md`](design/MIGRATION-IMPACT-LEDGER.md) | OrderDesk paired `PackageReference` migration specimen (`#424`, merged `0cbf29cd`) + M01–M129 ledger |
| Design governance reference | Penpot `Bluent v3 Design System` (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`) | Page 41 `#425` Quality Gates (`ed5216bd-3d5b-8015-8008-cb25572ebb61`) and Page 03 `#424` Migration (`59611a4e-fe50-805d-8009-22c898bce67a`, `AI REVIEWED · FLUENT 2 ALIGNED`). Issue #427 is a release-engineering gate, not a visual UI component; no new visual parity claim is made. |

---

## 2. Release Channels: v2 Maintenance vs. v3 Prerelease & Stable

Bluent maintains strict isolation between the released 2.x line and the v3 release progression until explicit GA cutover:

| Channel | Version Format | Source Branch | Git Tag | NuGet Prerelease | GitHub Release Flag | Intended Audience & Stability |
| --- | --- | --- | --- | --- | --- | --- |
| **2.x Maintenance** | `2.1.x` (e.g., `2.1.3`) | `release/2.x` cut from `v2.1.2` | `v2.1.x` | No (stable) | Stable | Existing 2.x production consumers; security & critical bug fixes only. Never cherry-picked from `bluent-v3`. |
| **v3 Beta** | `3.0.0-beta.N` (e.g., `3.0.0-beta.1`) | `bluent-v3` | `v3.0.0-beta.N` | Yes | `--prerelease` (auto) | Early adopters validating 2.x → 3.x migration and Fluent 2 components. Breaking API adjustments remain allowed with ledger updates. |
| **v3 Release Candidate (RC)** | `3.0.0-rc.N` (e.g., `3.0.0-rc.1`) | `bluent-v3` | `v3.0.0-rc.N` | Yes | `--prerelease` (auto) | Production-staging validation. **Public API is frozen**; only blocker regressions, security fixes, and docs/packaging fixes are permitted. |
| **v3 Stable (GA)** | `3.0.0` (then `3.x.y`) | `dev` (after separate approved final integration PR from `bluent-v3`) | `v3.0.0` | No (stable) | Stable | All Bluent consumers. Full SemVer 2.0.0 compatibility guarantees apply from `3.0.0` onward. |

### 2.1 Protecting 2.x Consumers During v3 Beta and RC

- `main` remains frozen by GitHub ruleset `#24813649` throughout all `3.0.0-beta.N` and `3.0.0-rc.N` releases.
- Prerelease tags (`v3.0.0-beta.N`, `v3.0.0-rc.N`) are created on exact CI-verified commits on `bluent-v3` and dispatched via `.github/workflows/publish.yml` (`workflow_dispatch` targeting that tag with `publish: true`).
- Existing 2.x NuGet consumers (`2.1.2`) will **not** automatically upgrade to `3.0.0-beta.N` or `3.0.0-rc.N` unless they explicitly opt into prerelease packages.
- If an urgent 2.x security or correctness fix is required while `main` is frozen, create a `release/2.x` branch from tag `v2.1.2`, validate against 2.x tests, tag `v2.1.3` on that branch, and publish via `publish.yml`. Never ship 2.x fixes from `bluent-v3`.

---

## 3. Package Identity, Lockstep Versioning, and Dependency Order

All five public Bluent NuGet packages ship in **strict lockstep** with identical SemVer versions and exact internal dependency version pins. Independent per-package versioning is explicitly **not** adopted for v3.0.

| Publish Order | NuGet Package ID | Project Path | Target Framework | Internal Package Dependencies (Exact Pin) | Static Web Assets (Dry-Run Verified) |
| --- | --- | --- | --- | --- | --- |
| 1 | `Bluent.UI.Core` | `src/Bluent.Core/Bluent.Core.csproj` | `net10.0` | None | 0 |
| 2 | `Bluent.UI` | `src/Bluent.UI/Bluent.UI.csproj` | `net10.0` | `Bluent.UI.Core` (`== version`) | 41 |
| 3 | `Bluent.UI.Charts` | `src/Bluent.UI.Charts/Bluent.UI.Charts.csproj` | `net10.0` | `Bluent.UI.Core` (`== version`) | 1 |
| 4 | `Bluent.UI.Diagrams` | `src/Bluent.UI.Diagrams/Bluent.UI.Diagrams.csproj` | `net10.0` | `Bluent.UI.Core` (`== version`) | 2 |
| 5 | `Bluent.UI.Utilities` | `src/Bluent.UI.Utilities/Bluent.UI.Utilities.csproj` | `net10.0` | `Bluent.UI` (`== version`) | 1 |

### 3.1 Automated Enforcement

- `scripts/release/release_tools.py validate-version` enforces SemVer 2.0.0 (`MAJOR.MINOR.PATCH` + optional prerelease `-...`, no leading zeros, no `+build` metadata).
- `scripts/release/release_tools.py validate-packages` enforces:
  - Exactly 5 primary `.nupkg` files matching the 5 package IDs above.
  - Exact version match across all 5 packages and exact internal dependency version pins.
  - Exact `RepositoryCommit` SHA embedded in every `.nuspec`.
  - Required metadata (`authors`, `description`, `license` = `Apache-2.0` expression, `projectUrl`, `repository`, `readme`).
  - Zero consumer-owned web assets under `content/wwwroot/` or `contentFiles/*/wwwroot/`.
  - Valid UTF-8 `README.md` with only NuGet.org-trusted HTTPS image hosts.
  - Presence of `lib/net10.0/*.dll`.
- `scripts/release/release_tools.py preflight-nuget` queries NuGet.org's flatcontainer API for all 5 package IDs before requesting `nuget-production` approval and fails closed if any of the 5 immutable `(id, version)` pairs already exist.
- `.github/workflows/publish.yml` pushes packages in exact dependency order (1 → 5) without `--skip-duplicate`.

---

## 4. NuGet Metadata Audit and Pre-GA Hardening Checklist

Audit of all five `.csproj` files on `bluent-v3` (verified at `0cbf29cd93539b470f1cda5d55f543cb04a22729`):

### 4.1 Verified Present (Passing Today)

- `TargetFramework`: `net10.0` across all five packages.
- `Authors`: `Vahid Rassouli`.
- `PackageLicenseExpression`: `Apache-2.0`.
- `PackageProjectUrl`: `https://github.com/vrassouli/Bluent`.
- `RepositoryUrl`: `https://github.com/vrassouli/Bluent.git` (`RepositoryType`: `git`).
- `PackageReadmeFile`: `README.md` (packed from repo root; all 5 embedded image URLs pass NuGet.org trusted-host validation).
- `PackageVersion`, `RepositoryCommit`, and `ContinuousIntegrationBuild=true`: injected deterministically at pack time by `publish.yml`.
- `Bluent.UI` package boundary (`check_v3_nuget_boundary.py`): passes with 10 legacy themes, legacy bundles, opt-in Dialog/Danger CSS, 3 allowed icon font files, and zero unapproved/demo-only assets.

### 4.2 Audited Metadata Gaps (Recommended Before `3.0.0` GA, Optional for `beta.1`)

These historical optional improvements are not required for package validity. Issue #782 verifies current metadata and keeps symbol/XML documentation and branding changes outside the GA critical path unless safely proven. All five projects already specify PackageTags.

1. **Symbol packages (`.snupkg`) & SourceLink:** Neither `IncludeSymbols`/`SymbolPackageFormat=snupkg` nor `PublishRepositoryUrl`/`EmbedUntrackedSources` is currently configured. Enabling `.snupkg` + SourceLink before RC improves consumer debugging (note: `publish.yml` would also need to push `.snupkg` or rely on NuGet CLI auto-push alongside `.nupkg`).
2. **XML documentation (`GenerateDocumentationFile`):** Currently not enabled on the 5 library projects; enabling it supplies IntelliSense tooltips for public component parameters in consumer IDEs (requires suppressing/fixing CS1591 or documenting public XML comments cleanly under `-warnaserror`).
3. **Package icon (`PackageIcon`) and `PackageTags`:** No embedded `PackageIcon` is currently packed; adding a shared PNG icon improves NuGet.org package discovery.
4. **Root `README.md` v3 alignment:** All 5 `.nupkg` files embed root `README.md`, whose screenshot URL (`landing-light-ltr.jpg`) and install snippets currently describe 2.x. For `3.0.0-beta.N` / `3.0.0-rc.N`, either keep the clear prerelease notice in GitHub Release notes or update the v3 `README.md` on `bluent-v3` with v3 demo links and `--prerelease` install commands before cutting `3.0.0-rc.1`.

---

## 5. Release Notes and `CHANGELOG.md` Contract

`.github/workflows/publish.yml` extracts GitHub Release notes from root `CHANGELOG.md` via `scripts/release/release_tools.py extract-notes`:

- **Dry-run (`publish: false`):** Passes `--allow-unreleased`, which previews from `## [Unreleased]` (or falls back to the latest dated release section if `Unreleased` has no bullet entries).
- **Real publish (`publish: true`):** Requires an **exact dated version heading** in root `CHANGELOG.md` — e.g.:
  - `## [3.0.0-beta.1] - YYYY-MM-DD`
  - `## [3.0.0-rc.1] - YYYY-MM-DD`
  - `## [3.0.0] - YYYY-MM-DD`
- The section **must** contain at least one standard Keep a Changelog category (`### Added`, `### Changed`, `### Deprecated`, `### Removed`, `### Fixed`, or `### Security`) and at least one non-empty `- ` entry.

### 5.1 Audited Pre-Release Action Item

Currently on `bluent-v3`, root `CHANGELOG.md`'s `[Unreleased]` section mixes per-issue headings (`### PropertyEditor (#483)...`) with standard Keep a Changelog headings, while `docs/v3/CHANGELOG.md` records detailed per-issue v3 development entries. Before cutting `3.0.0-beta.1`:

1. Curate a concise, consumer-facing `## [3.0.0-beta.1] - YYYY-MM-DD` section in root `CHANGELOG.md` using strictly standard Keep a Changelog categories (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`).
2. Prefix every breaking change with `**Breaking:**` and link directly to [`docs/v3/migration/2x-to-3x.md`](migration/2x-to-3x.md) and [`docs/v3/design/MIGRATION-IMPACT-LEDGER.md`](design/MIGRATION-IMPACT-LEDGER.md).
3. Include package version table (all 5 packages at the exact synchronized version), known limitations, and explicit prerelease status.
4. Leave a fresh empty `## [Unreleased]` section at the top of `CHANGELOG.md`.

---

## 6. Published Documentation and Live Demo Version Selection

| Surface | During 2.x Stable & v3 Beta / RC | At `3.0.0` Stable (GA) Cutover |
| --- | --- | --- |
| **2.x Live Demo** | Primary GitHub Pages deployed by `.github/workflows/static.yml` from `dev` (`v2.1.2`). Untouched during v3 beta/RC. | Transitioned to v3 when the approved final integration PR merges `bluent-v3` → `dev`. Retain a clear link to the `v2.1.2` release tag / 2.x docs for legacy users. |
| **v3 Live Demo** | Separate GitHub Pages site (`vrassouli/Bluent-V3-Demo`, dispatched on push to `bluent-v3` by `.github/workflows/v3-demo-dispatch.yml`). | Continues tracking `bluent-v3` (if kept as preview) or retired/redirected to the primary Pages site once `dev` serves v3. |
| **Repository Documentation** | `docs/README.md` + `docs/components/*` remain authoritative for 2.x; `docs/v3/README.md`, `docs/v3/migration/2x-to-3x.md`, and `docs/v3/components/*` serve v3 prerelease adopters. | Promote v3 canonical docs as primary while preserving a clearly labeled `2.x` archive reference and keeping `docs/v3/migration/2x-to-3x.md` prominent for upgraders. |
| **AI Skills** | `.agents/skills/` version-aware router (`docs/v3/skills/README.md`) distinguishes 2.x released APIs from v3 prerelease APIs. | Update router default to 3.x while preserving 2.x migration guidance. |

---

## 7. Demonstrable 2.x Consumer Migration Proof (OrderDesk #424)

Issue #427 requires demonstrable migration from at least one real 2.x consumer application before releasing v3. This prerequisite is satisfied and retained in the repository via **Issue #424** (PR #745, merged into `bluent-v3` as `0cbf29cd93539b470f1cda5d55f543cb04a22729`) and its frozen-header follow-up **Issue #746** (PR #747, merged as `206a11cb`):

- **Paired Consumer Specimen:** [`samples/Bluent.Migration/README.md`](../../samples/Bluent.Migration/README.md) compiles and runs real OrderDesk consumer apps referencing packed **2.1.2** (`Before`) vs. packed **v3** (`3.0.0-issue424`, `After`) packages via `PackageReference` (zero project-reference shortcuts), across both WebAssembly and minimal InteractiveServer hosts, with **0 warnings / 0 errors**.
- **Verified Runtime & Migration Coverage:** Dashboard, Customers, Orders (including DataGrid horizontal scroll with frozen columns verified in LTR and RTL after #746), and `/migration-compatibility` (demonstrating the intentional `Switch` 2.x checkbox → v3 switch semantics delta while preserving accessible name `"Live updates"`), plus compiled CSS consumer override cascade checks.
- **Native Windows OS & Assistive Technology Evidence:** Recorded in [`docs/v3/quality/evidence/issue-424/README.md`](quality/evidence/issue-424/README.md) (`m129-native-windows-os/`): native Windows High Contrast Black & White, native OS reduced-motion (`SPI_SETCLIENTAREAANIMATION = false`), and real NVDA 2026.3.2 + Windows UIA verification on published OrderDesk After WASM.
- **Migration Guidance & Ledger:** [`docs/v3/migration/2x-to-3x.md`](migration/2x-to-3x.md) and [`docs/v3/design/MIGRATION-IMPACT-LEDGER.md`](design/MIGRATION-IMPACT-LEDGER.md) (M01–M129).

Before `3.0.0-rc.1` and `3.0.0`, re-pack the OrderDesk `After` specimen against the exact candidate version (`3.0.0-rc.1` / `3.0.0`) as part of the pre-publish smoke check.

---

## 8. Stage-by-Stage Readiness & Explicit Go/No-Go Approval Gates

No prerelease or stable publication may proceed automatically. Each stage requires **all** automated gates green on the exact candidate SHA **plus** explicit maintainer Go/No-Go sign-off:

### 8.1 Gate Matrix (`Beta` → `RC` → `Stable`)

| Gate | `3.0.0-beta.N` (Prerelease) | `3.0.0-rc.N` (Release Candidate) | `3.0.0` (Stable GA) |
| --- | --- | --- | --- |
| **Branch & Protection** | `bluent-v3` (ruleset `#24813657`); `main` remains frozen (`#24813649`) | `bluent-v3`; `main` remains frozen | Separate approved final integration PR `bluent-v3` → `dev` after maintainer approval; keep main protected |
| **Build, Tests & Vulnerabilities** | Full Release build (`-warnaserror`), full .NET test suite, `dotnet list package --vulnerable --include-transitive` clean | Same as Beta | Same as RC on merged `dev` commit |
| **Browser & Render-Mode Matrix** | Exact-head `v3-quality-gates.yml`, `v3-compatibility-browsers.yml` (Chrome/Edge × Server/WASM), Firefox, WebKit, Component Lab green | Same as Beta + zero open P0/P1 runtime regressions | Same as RC on final `dev` SHA |
| **Package Dry-Run & Boundary** | `publish.yml` (`publish: false`) passes `validate-packages` (5/5 aligned), `preflight-nuget`, and `check_v3_nuget_boundary.py` | Same as Beta + clean-app install smoke (OrderDesk `After` against exact RC packages) | Same as RC against exact `3.0.0` packages |
| **Public API Stability** | Breaking changes allowed if recorded in `MIGRATION-IMPACT-LEDGER.md` | **Public API frozen**; compiled CLR API census green with zero unapproved drift | Zero public API changes from accepted final RC |
| **Changelog & Migration Docs** | Exact `## [3.0.0-beta.N] - YYYY-MM-DD` section in `CHANGELOG.md` + `docs/v3/migration/2x-to-3x.md` linked | Exact `## [3.0.0-rc.N] - YYYY-MM-DD` section + updated OrderDesk proof | Exact `## [3.0.0] - YYYY-MM-DD` section + root `README.md` updated for v3 |
| **Live Demo** | `Bluent-V3-Demo` deployed from candidate SHA and smoke-checked | Same as Beta | `static.yml` deploys v3 to primary GitHub Pages after `dev` merge and is verified live |
| **Maintainer Go/No-Go** | Explicit written Go/No-Go + `nuget-production` environment approval | Explicit written Go/No-Go + `nuget-production` approval | Explicit written Go/No-Go + final integration PR approval + `nuget-production` approval |

### 8.2 Explicit Residual Boundaries (Not Claimed as Automated Certification)

Consistent with `docs/v3/quality/EVIDENCE-AND-GATES.md`, passing CI and dry-run gates do **not** claim:

- Blanket WCAG 2.2 AA legal certification across every component/OS/AT combination.
- Native macOS VoiceOver/Safari or JAWS spoken screen-reader certification (native Windows High Contrast + NVDA 2026.3.2 evidence is recorded for OrderDesk #424 and selected components, not every component).
- Automated pixel-diff certification against Penpot/Figma boards.

---

## 9. Exact Publication Procedure (Manual, Tag-Anchored)

When the maintainer approves a `beta`, `rc`, or `stable` release:

1. **Prepare release commit** (PR to `bluent-v3` for beta/RC; separate approved integration PR to `dev` for `3.0.0`):
   - Finalize the exact dated section in root `CHANGELOG.md` (`## [<version>] - YYYY-MM-DD`).
   - Confirm all PR CI workflows pass on the exact release commit.
2. **Run safe dry-run workflow:**
   - Dispatch **Actions → Release packages (`publish.yml`)** on the release commit with `version: <version>` (no `v` prefix) and `publish: false`.
   - Download and inspect artifact `bluent-<version>`: all 5 `.nupkg` files, `package-validation.json`, and `release-notes.md`.
3. **Create and push annotated tag:**
   - `git tag -a v<version> <exact-sha> -m "Bluent v<version>"`
   - `git push origin v<version>`
4. **Execute publication:**
   - Dispatch **Actions → Release packages (`publish.yml`)** from ref `refs/tags/v<version>` with `version: <version>` and `publish: true`.
   - Confirm `preflight-nuget` passes, review and approve the `nuget-production` environment gate.
   - Verify all 5 packages appear on NuGet.org in dependency order and the GitHub Release is created (with `--prerelease` for beta/RC).
5. **Post-publish verification:**
   - Restore and build a clean consumer app (or OrderDesk `After`) against the published NuGet.org version.
   - Verify the live demo (`Bluent-V3-Demo` for beta/RC; primary GitHub Pages for `3.0.0`).

---

## 10. Rollback, Partial-Publish Recovery, and NuGet Unlisting Policy

NuGet.org packages are **immutable**: once a `(PackageId, Version)` pair is pushed, it cannot be overwritten or deleted.

### 10.1 Partial-Publish Failure (Mid-Sequence Failure Across the 5 Packages)

If `publish.yml` fails partway through the 5-package push (for example, `Bluent.UI.Core` and `Bluent.UI` succeed, while `Bluent.UI.Charts` fails due to a transient NuGet outage):

1. **Stop immediately.** Never attempt to re-tag or republish different bits under the same version string.
2. **Record the exact published subset** from the workflow logs and NuGet.org.
3. **Unlist the incomplete subset** on NuGet.org (Package Management → Listing → uncheck *List in search results*) so consumers do not install a broken partial graph.
4. **If the failure was strictly transient** and the exact built `.nupkg` bits from the same validated workflow artifact are unchanged, the maintainer may push only the remaining unpushed packages manually (verifying identical SHA-256 digests) and then create/verify the GitHub Release.
5. **If any code, metadata, or packaging fix is needed**, keep the partial version unlisted, fix on `bluent-v3` (or `dev`), and publish the next version increment (`3.0.0-beta.2`, `3.0.0-rc.2`, or `3.0.1`).

### 10.2 Post-Publish Regression Rollback

If a severe defect is discovered after all 5 packages are live:

1. **NuGet.org:** **Unlist** all 5 affected packages at the faulty version (and optionally **deprecate** them with a pointer to the previous good version or upcoming fixed version).
2. **GitHub Release:** Edit the GitHub Release body to prepend a clear warning banner pointing to the safe version; do not delete the immutable git tag.
3. **Code & Re-release:** Revert or fix the regression via PR, verify all CI gates, and ship the next SemVer increment (`3.0.0-beta.(N+1)`, `3.0.0-rc.(N+1)`, or `3.0.1`).
4. **Demo rollback:** Re-dispatch `Bluent-V3-Demo` (for v3 prerelease) or `static.yml` (post-GA) from the last known-good commit/tag.

---

## 11. Impact Assessment for Existing 2.x Consumers

- **Immediate impact of #427:** None. Issue #427 adds documentation and dry-run release evidence exclusively on the isolated `bluent-v3` branch. No source code, `.csproj`, `.github/workflows/*`, `dev` branch, 2.x NuGet package (`v2.1.2`), or 2.x GitHub Pages deployment is modified.
- **Future impact when v3 ships:** All 2.x → 3.x breaking changes and behavioral deltas are already documented in [`docs/v3/design/MIGRATION-IMPACT-LEDGER.md`](design/MIGRATION-IMPACT-LEDGER.md) (M01–M129) and [`docs/v3/migration/2x-to-3x.md`](migration/2x-to-3x.md). No new breaking changes are introduced by #427.
