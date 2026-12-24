#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
v2_feed="${V2_FEED:-/private/tmp/issue424-packages/v2}"
v3_feed="${V3_FEED:-/private/tmp/issue424-packages/v3}"
nuget_source="${NUGET_SOURCE:-https://api.nuget.org/v3/index.json}"

# Prefer the Windows Python launcher when present; python3 may be a Store alias.
python_cmd=()
if command -v py >/dev/null 2>&1 && py -3 --version >/dev/null 2>&1; then
  python_cmd=(py -3)
elif command -v python3 >/dev/null 2>&1 && python3 --version >/dev/null 2>&1; then
  python_cmd=(python3)
elif command -v python >/dev/null 2>&1 && python --version >/dev/null 2>&1; then
  python_cmd=(python)
else
  echo "Python 3 is required for the migration API and codemod tests." >&2
  exit 2
fi

feeds_ready=true
for package in Bluent.UI.Core Bluent.UI Bluent.UI.Charts Bluent.UI.Diagrams Bluent.UI.Utilities; do
  [[ -s "$v2_feed/$package.2.0.0-issue424.nupkg" ]] || feeds_ready=false
  [[ -s "$v3_feed/$package.3.0.0-issue424.nupkg" ]] || feeds_ready=false
done

if [[ "$feeds_ready" != true ]]; then
  echo "Pinned local feeds are missing or incomplete; packing both source snapshots."
  bash "$repo_root/scripts/quality/prepare_v3_migration_package_feeds.sh" "$v2_feed" "$v3_feed"
fi

# Reuse of the same private package version can leave stale nupkgs in NuGet's
# global cache. Remove only the ten test-package/version entries so restore must
# consume the freshly packed pinned snapshots from the local feeds.
global_packages="${NUGET_PACKAGES:-$(dotnet nuget locals global-packages --list | sed 's/^global-packages:[[:space:]]*//')}"
if command -v cygpath >/dev/null 2>&1; then
  global_packages="$(cygpath -u "$global_packages")"
fi
for package in bluent.ui.core bluent.ui bluent.ui.charts bluent.ui.diagrams bluent.ui.utilities; do
  rm -rf "$global_packages/$package/2.0.0-issue424" "$global_packages/$package/3.0.0-issue424"
done


build_consumer() {
  local project="$1" feed="$2"
  local restore_config="$feed/issue424.NuGet.Config"
  cat > "$restore_config" <<EOF
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <packageSources>
    <clear />
    <add key="issue424-local" value="$feed" />
    <add key="nuget.org" value="$nuget_source" protocolVersion="3" />
  </packageSources>
</configuration>
EOF
  echo "==> Restore $project using $restore_config"
  dotnet restore "$repo_root/$project" --configfile "$restore_config" --force --verbosity minimal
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

"${python_cmd[@]}" "$repo_root/scripts/quality/analyze_v3_migration_api.py" \
  --before "$repo_root/docs/v3/quality/evidence/issue-424/public-api-2x.json" \
  --after "$repo_root/docs/v3/quality/evidence/issue-424/public-api-3x.json" \
  --output "$repo_root/docs/v3/quality/evidence/issue-424/public-api-diff.json"
"${python_cmd[@]}" "$repo_root/scripts/quality/audit_v3_migration_assets.py" \
  --before "$repo_root/samples/Bluent.Migration/Before" \
  --after "$repo_root/samples/Bluent.Migration/After" \
  --output "$repo_root/docs/v3/quality/evidence/issue-424/static-assets-diff.json"
"${python_cmd[@]}" -m unittest discover -s "$repo_root/scripts/quality" -p "test_v3_migration_*.py" -v

"${python_cmd[@]}" -m unittest discover -s "$repo_root/scripts/quality" -p "test_v3_migration_ledger.py" -v
echo 'Migration PackageReference compile/API/static-asset checks completed. This script does not perform interactive browser, native accessibility, pixel-diff or CI acceptance.'
