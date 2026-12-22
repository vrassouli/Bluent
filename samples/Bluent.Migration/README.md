# Bluent 2.x → 3.x consumer migration specimen

This folder contains a paired migration specimen based on the existing `Bluent.OrderDesk` customer/order application. It is not a blank demo created solely for v3. The application pages, data models, repository and consumer CSS are copied from the pinned 2.x and v3 source snapshots; each side adds one explicit `MigrationCompatibility.razor` page to show the breaking Switch migration and compatible/deprecated Avatar spelling.

## Layout

- `Before/` — OrderDesk application as sourced from 2.x, restored against locally packed 2.x Bluent packages.
- `After/` — same OrderDesk consumer sourced from v3, restored against locally packed v3 Bluent packages.
- `Before.Server/` and `After.Server/` — matching minimal InteractiveServer hosts that exercise the PackageReference consumers and real `_content/...` endpoints.

## Reproducible local validation

From the repository root, first build the test-only local package feeds from the pinned snapshots. The task branch does not publish NuGet packages:

```bash
# The 2.x detached worktree is a local read-only snapshot at the pinned origin/dev commit.
dotnet pack /private/tmp/Bluent-2x-issue424/src/Bluent.UI.Core/Bluent.UI.Core.csproj -c Release --no-restore -o /private/tmp/issue424-packages/v2 -p:PackageVersion=2.0.0-issue424 -p:Version=2.0.0-issue424
# Repeat the pack command for Bluent.UI, Bluent.UI.Charts, Bluent.UI.Diagrams and Bluent.UI.Utilities.

# On the current v3 task branch, pack the same five projects to the v3 test feed.
# Use PackageVersion=3.0.0-issue424 and output=/private/tmp/issue424-packages/v3.

# Restore/build the two WebAssembly consumers against their respective local feeds.
dotnet restore samples/Bluent.Migration/Before/Bluent.OrderDesk.csproj --source /private/tmp/issue424-packages/v2 --source https://api.nuget.org/v3/index.json
dotnet build samples/Bluent.Migration/Before/Bluent.OrderDesk.csproj -c Release --no-restore
dotnet restore samples/Bluent.Migration/After/Bluent.OrderDesk.csproj --source /private/tmp/issue424-packages/v3 --source https://api.nuget.org/v3/index.json
dotnet build samples/Bluent.Migration/After/Bluent.OrderDesk.csproj -c Release --no-restore

# Repeat with Before.Server/Bluent.OrderDesk.Server.csproj and After.Server/Bluent.OrderDesk.Server.csproj.
```

The private test versions in the sample projects are not intended for public feed use. When v3 is released, consumers must use the exact approved released version across the Bluent packages they use.

See `docs/v3/migration/2x-to-3x.md` for the migration map, before/after API examples, CSS/Theme/Interop guidance, rollback and current limitations.
