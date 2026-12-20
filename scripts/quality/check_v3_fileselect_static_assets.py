#!/usr/bin/env python3
"""Validate FileSelect SVG assets in a published Bluent v3 demo."""
from __future__ import annotations

import argparse
import mimetypes
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

EXPECTED = {
    "archive.svg", "audio.svg", "code.svg", "docx.svg", "exe.svg",
    "genericfile.svg", "html.svg", "pdf.svg", "photo.svg", "pptx.svg",
    "txt.svg", "video.svg", "xlsx.svg", "xml.svg",
}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--wwwroot", type=Path, required=True)
    args = parser.parse_args()

    asset_dir = args.wwwroot / "_content" / "Bluent.UI" / "assets" / "file-types"
    problems: list[str] = []
    for name in sorted(EXPECTED):
        path = asset_dir / name
        if not path.is_file():
            problems.append(f"missing published asset: {path}")
            continue
        if path.stat().st_size == 0:
            problems.append(f"empty published asset: {path}")
            continue
        if mimetypes.guess_type(path.name)[0] != "image/svg+xml":
            problems.append(f"unexpected MIME mapping for {path.name}")
        try:
            root = ET.parse(path).getroot()
            if root.tag.rsplit("}", 1)[-1] != "svg":
                problems.append(f"document root is not SVG: {path}")
        except ET.ParseError as error:
            problems.append(f"invalid SVG XML in {path}: {error}")

    if problems:
        print("FileSelect static-asset validation failed:", file=sys.stderr)
        for problem in problems:
            print(f" - {problem}", file=sys.stderr)
        return 1

    print(f"Validated {len(EXPECTED)} published FileSelect SVG assets in {asset_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())