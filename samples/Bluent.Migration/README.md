# Bluent 2.x → 3.x consumer migration specimen

This folder contains a paired migration specimen based on the existing `Bluent.OrderDesk` customer/order application. It is not a blank demo created solely for v3. The application pages, data models, repository and consumer CSS are copied from the pinned 2.x and v3 source snapshots; each side adds one explicit `MigrationCompatibility.razor` page to show the breaking Switch migration and compatible/deprecated Avatar spelling.

## Layout

- `Before/` — OrderDesk application as sourced from 2.x, restored against locally packed 2.x Bluent packages.
- `After/` — same OrderDesk consumer sourced from v3, restored against locally packed v3 Bluent packages.
- `Before.Server/` and `After.Server/` — matching minimal InteractiveServer hosts that exercise the PackageReference consumers and real `_content/...` endpoints.

## Reproducible local validation

From the repository root, run the validation entry point:

```bash
bash scripts/quality/run_v3_migration_validation.sh
```

When either local feed is missing or incomplete, the runner first calls
`scripts/quality/prepare_v3_migration_package_feeds.sh`. That helper creates
short-lived detached worktrees at these pinned source snapshots and packs the
five Bluent packages into separate local feeds:

- 2.x: `dde46873cbc5cd388b91e73bfa7ef199267e0136` (`origin/dev` snapshot)
- v3: `1b111fd666d3b0e6ed73decfa91a54a8b63ec9b6` (`origin/bluent-v3` snapshot)

The Before and After WebAssembly host dependencies (`Microsoft.AspNetCore.Components.WebAssembly`, `Microsoft.AspNetCore.Components.WebAssembly.DevServer` and `Microsoft.AspNetCore.WebUtilities`) are pinned to patched `10.0.16`. This affects only the fixture host/toolchain; all five Bluent PackageReferences in Before remain at the pinned 2.x package version. The package projects are `Bluent.Core`, `Bluent.UI`, `Bluent.UI.Charts`,
`Bluent.UI.Diagrams` and `Bluent.UI.Utilities`. The `Bluent.Core` project emits
the `Bluent.UI.Core` package. The feeds default to
`/private/tmp/issue424-packages/v2` and `/private/tmp/issue424-packages/v3` on
macOS; override them with `V2_FEED` and `V3_FEED` when needed. The helper
removes its temporary source worktrees after packing and does not publish
packages to a remote feed.

To prepare feeds separately from the validation runner:

```bash
V2_FEED=/tmp/issue424-packages/v2 \
V3_FEED=/tmp/issue424-packages/v3 \
bash scripts/quality/prepare_v3_migration_package_feeds.sh
```

The validation runner restores and Release-builds all four PackageReference
consumers (2.x/v3 WebAssembly and InteractiveServer), then regenerates the
compiled API and static-asset comparison evidence and runs the migration
Python regression tests. Interactive browser, native accessibility and
pixel-diff checks remain separate evidence gates.
The private test versions in the sample projects are not intended for public feed use. When v3 is released, consumers must use the exact approved released version across the Bluent packages they use.

See `docs/v3/migration/2x-to-3x.md` for the migration map, before/after API examples, CSS/Theme/Interop guidance, rollback and current limitations.
