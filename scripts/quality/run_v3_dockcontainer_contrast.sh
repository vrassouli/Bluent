#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"
EVIDENCE="$ROOT/docs/v3/quality/evidence/issue-662/browser-production"
mkdir -p "$EVIDENCE"
PUBLISH="$(mktemp -d "${TMPDIR:-/tmp}/bluent-v3-662-publish.XXXXXX")"
HOST_OUT="$EVIDENCE/host.stdout.log"
HOST_ERR="$EVIDENCE/host.stderr.log"
HOST_PID=""
cleanup() {
  if [[ -n "$HOST_PID" ]] && kill -0 "$HOST_PID" 2>/dev/null; then kill "$HOST_PID" 2>/dev/null || true; wait "$HOST_PID" 2>/dev/null || true; fi
  rm -rf "$PUBLISH"
}
trap cleanup EXIT INT TERM
dotnet publish src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror -o "$PUBLISH"
PORT="$(python3 - <<'PY'
import socket
with socket.socket() as s:
    s.bind(('127.0.0.1', 0))
    print(s.getsockname()[1])
PY
)"
BASE="http://127.0.0.1:$PORT"
dotnet "$PUBLISH/Bluent.UI.Demo.SSR.dll" --urls "$BASE" >"$HOST_OUT" 2>"$HOST_ERR" &
HOST_PID=$!
READY=0
for _ in $(seq 1 180); do
  if ! kill -0 "$HOST_PID" 2>/dev/null; then echo "Published Demo.SSR host exited early; see $HOST_ERR" >&2; exit 1; fi
  if curl --silent --fail "$BASE/compatibility/dock-panels-server" >/dev/null; then READY=1; break; fi
  sleep 0.5
done
if [[ "$READY" != 1 ]]; then echo "Published Demo.SSR host did not become ready at $BASE" >&2; exit 1; fi
run_browser() { local name="$1" path="$2"; echo "Running Issue #662 contrast acceptance in $name"; node scripts/quality/probe_v3_dockcontainer_contrast.mjs "$BASE" "$path" "$name" "$EVIDENCE"; }
CHROME="${CHROME_PATH:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
EDGE="${EDGE_PATH:-/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge}"
RAN=0
if [[ -x "$CHROME" ]]; then run_browser Chrome "$CHROME"; RAN=1; else echo "Chrome not found at $CHROME; set CHROME_PATH to run it."; fi
if [[ -x "$EDGE" ]]; then run_browser Edge "$EDGE"; RAN=1; else echo "Edge not found at $EDGE; set EDGE_PATH to run it."; fi
if [[ "$RAN" != 1 ]]; then echo "No supported browser executable found. Set CHROME_PATH or EDGE_PATH." >&2; exit 2; fi
echo "Issue #662 production browser evidence: $EVIDENCE"
