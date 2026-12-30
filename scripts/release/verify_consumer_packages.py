"""Verify the restored OrderDesk consumer resolved the exact local release packages."""
import argparse
import base64
import hashlib
import json
from pathlib import Path

PACKAGE_IDS = ("Bluent.UI.Core", "Bluent.UI", "Bluent.UI.Charts", "Bluent.UI.Diagrams", "Bluent.UI.Utilities")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--feed", type=Path, required=True)
    parser.add_argument("--version", required=True)
    parser.add_argument("--assets", type=Path, required=True)
    args = parser.parse_args()
    libraries = json.loads(args.assets.read_text(encoding="utf-8-sig"))["libraries"]
    for package in PACKAGE_IDS:
        key = f"{package}/{args.version}"
        path = args.feed / f"{package}.{args.version}.nupkg"
        expected = base64.b64encode(hashlib.sha512(path.read_bytes()).digest()).decode()
        library = libraries.get(key)
        if not library or library.get("type") != "package" or library.get("sha512") != expected:
            raise SystemExit(f"{args.assets}: expected exact local package bytes for {key}")
        print(f"Verified {key}: local nupkg SHA-512 matches restored asset manifest")

if __name__ == "__main__":
    main()
