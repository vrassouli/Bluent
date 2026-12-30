#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
v2_commit="dde46873cbc5cd388b91e73bfa7ef199267e0136"
v3_commit="1b111fd666d3b0e6ed73decfa91a54a8b63ec9b6"
v2_feed="${1:-${V2_FEED:-${TMPDIR:-/tmp}/issue424-packages/v2}}"
v3_feed="${2:-${V3_FEED:-${TMPDIR:-/tmp}/issue424-packages/v3}}"

if [[ "$v2_feed" == "$v3_feed" ]]; then
  echo "2.x and v3 feeds must be different directories." >&2
  exit 2
fi

# Pin the snapshots so the migration evidence remains reproducible as branches advance.
if ! git -C "$repo_root" cat-file -e "$v2_commit^{commit}" 2>/dev/null || \
   ! git -C "$repo_root" cat-file -e "$v3_commit^{commit}" 2>/dev/null; then
  git -C "$repo_root" fetch --no-tags origin dev bluent-v3
fi
git -C "$repo_root" cat-file -e "$v2_commit^{commit}"
git -C "$repo_root" cat-file -e "$v3_commit^{commit}"

scratch_root="$(mktemp -d "${TMPDIR:-/tmp}/bluent-issue424.XXXXXX")"
v2_tree="$scratch_root/v2"
v3_tree="$scratch_root/v3"
cleanup() {
  git -C "$repo_root" worktree remove --force "$v2_tree" >/dev/null 2>&1 || true
  git -C "$repo_root" worktree remove --force "$v3_tree" >/dev/null 2>&1 || true
  rm -rf "$scratch_root"
}
trap cleanup EXIT

mkdir -p "$v2_feed" "$v3_feed"
rm -f "$v2_feed"/*.nupkg "$v3_feed"/*.nupkg

git -C "$repo_root" worktree add --detach "$v2_tree" "$v2_commit"
git -C "$repo_root" worktree add --detach "$v3_tree" "$v3_commit"

pack_snapshot() {
  local worktree="$1" feed="$2" version="$3" project
  local projects=(
    "src/Bluent.Core/Bluent.Core.csproj"
    "src/Bluent.UI/Bluent.UI.csproj"
    "src/Bluent.UI.Charts/Bluent.UI.Charts.csproj"
    "src/Bluent.UI.Diagrams/Bluent.UI.Diagrams.csproj"
    "src/Bluent.UI.Utilities/Bluent.UI.Utilities.csproj"
  )

  for project in "${projects[@]}"; do
    echo "==> Pack $project ($version)"
    dotnet pack "$worktree/$project" \
      --configuration Release \
      --output "$feed" \
      --verbosity minimal \
      "-p:PackageVersion=$version" \
      "-p:Version=$version"
  done
}

pack_snapshot "$v2_tree" "$v2_feed" "2.0.0-issue424"
pack_snapshot "$v3_tree" "$v3_feed" "3.0.0-issue424"

for package in Bluent.UI.Core Bluent.UI Bluent.UI.Charts Bluent.UI.Diagrams Bluent.UI.Utilities; do
  test -s "$v2_feed/$package.2.0.0-issue424.nupkg"
  test -s "$v3_feed/$package.3.0.0-issue424.nupkg"
done

echo "Created pinned 2.x and v3 test package feeds:"
echo "  2.x: $v2_feed"
echo "  v3:  $v3_feed"
echo "No package was published to a remote feed."
