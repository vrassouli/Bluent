#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
v2_feed="${V2_FEED:-/private/tmp/issue424-packages/v2}"
v3_feed="${V3_FEED:-/private/tmp/issue424-packages/v3}"
nuget_source="${NUGET_SOURCE:-https://api.nuget.org/v3/index.json}"

for feed in "$v2_feed" "$v3_feed"; do
  if [[ ! -d "$feed" ]]; then
    echo "Missing local migration fixture feed: $feed" >&2
    echo "Pack the pinned 2.x and v3 snapshots first; see samples/Bluent.Migration/README.md." >&2
    exit 2
  fi
done

build_consumer() {
  local project="$1" feed="$2"
  echo "==> Restore $project"
  dotnet restore "$repo_root/$project" --source "$feed" --source "$nuget_source" --verbosity minimal
  echo "==> Release build $project"
  dotnet build "$repo_root/$project" --configuration Release --no-restore --verbosity minimal
}

build_consumer samples/Bluent.Migration/Before/Bluent.OrderDesk.csproj "$v2_feed"
build_consumer samples/Bluent.Migration/After/Bluent.OrderDesk.csproj "$v3_feed"
build_consumer samples/Bluent.Migration/Before.Server/Bluent.OrderDesk.Server.csproj "$v2_feed"
build_consumer samples/Bluent.Migration/After.Server/Bluent.OrderDesk.Server.csproj "$v3_feed"

mkdir -p "$repo_root/docs/v3/quality/evidence/issue-424"
dotnet run --project "$repo_root/tools/Bluent.MigrationAudit/Bluent.MigrationAudit.csproj" --configuration Release -- \
  "$repo_root/samples/Bluent.Migration/Before/bin/Release/net10.0" \
  "$repo_root/docs/v3/quality/evidence/issue-424/public-api-2x.json"
dotnet run --project "$repo_root/tools/Bluent.MigrationAudit/Bluent.MigrationAudit.csproj" --configuration Release -- \
  "$repo_root/samples/Bluent.Migration/After/bin/Release/net10.0" \
  "$repo_root/docs/v3/quality/evidence/issue-424/public-api-3x.json"

python3 "$repo_root/scripts/quality/analyze_v3_migration_api.py" \
  --before "$repo_root/docs/v3/quality/evidence/issue-424/public-api-2x.json" \
  --after "$repo_root/docs/v3/quality/evidence/issue-424/public-api-3x.json" \
  --output "$repo_root/docs/v3/quality/evidence/issue-424/public-api-diff.json"
python3 "$repo_root/scripts/quality/audit_v3_migration_assets.py" \
  --before "$repo_root/samples/Bluent.Migration/Before" \
  --after "$repo_root/samples/Bluent.Migration/After" \
  --output "$repo_root/docs/v3/quality/evidence/issue-424/static-assets-diff.json"
python3 -m unittest "$repo_root/scripts/quality/test_v3_migration_api.py" "$repo_root/scripts/quality/test_v3_migration_codemod.py" -v

echo 'Migration PackageReference compile/API/static-asset checks completed. This script does not perform interactive browser, native accessibility, pixel-diff or CI acceptance.'
