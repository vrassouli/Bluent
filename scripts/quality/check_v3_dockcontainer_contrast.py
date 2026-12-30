#!/usr/bin/env python3
"""Static source/theme contract for DockContainer title contrast issue #662."""
from __future__ import annotations
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[2]
STYLE = ROOT / "src/Bluent.UI/Styles/Components/_dock-panel.scss"
THEMES = ROOT / "src/Bluent.UI/Styles/Themes"
DOCS = ROOT / "docs/v3/components/dock-panel.md"
CONTRACT = ROOT / "docs/v3/design/DOCKPANEL-DESIGN-AND-API-CONTRACT.md"
SKILL = ROOT / ".agents/skills/bluent-v3-dockcontainer-contrast/SKILL.md"
BOARD = "7a328fe9-730b-808a-8009-1ffc2d210d13"

def main() -> int:
    errors: list[str] = []
    css = STYLE.read_text(encoding="utf-8")
    title = re.search(r"\.header\s*\{(?:(?!\n\s{2}\}).)*?>\s*\.title\s*\{([^}]*)\}", css, re.S)
    if not title:
        errors.append("Could not locate the DockContainer header's direct title rule.")
    else:
        body = title.group(1)
        if not re.search(r"\bcolor\s*:\s*var\(\s*--colorNeutralForeground1\s*\)\s*;", body):
            errors.append("Built-in DockContainer title must consume --colorNeutralForeground1.")
        if re.search(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgb|hsl)a?\s*\(", body):
            errors.append("Built-in title foreground must not hard-code a color value.")
    theme_files = sorted(THEMES.glob("theme-*.css"))
    if len(theme_files) != 20:
        errors.append(f"Expected 20 built theme CSS files, found {len(theme_files)}.")
    per_mode: dict[str, int] = {"light": 0, "dark": 0}
    for path in theme_files:
        payload = path.read_text(encoding="utf-8-sig")
        for token in ("--colorNeutralForeground1", "--colorNeutralBackground2"):
            if not re.search(re.escape(token) + r"\s*:", payload):
                errors.append(f"{path.name} does not define {token}.")
        match = re.search(r"-(light|dark)\.css$", path.name)
        if match:
            per_mode[match.group(1)] += 1
    if per_mode != {"light": 10, "dark": 10}:
        errors.append(f"Expected 10 Light and 10 Dark theme CSS files; found {per_mode}.")
    for path in (DOCS, CONTRACT, SKILL):
        if not path.is_file():
            errors.append(f"Missing issue documentation: {path.relative_to(ROOT)}")
    for path in (CONTRACT, SKILL):
        if path.is_file() and BOARD not in path.read_text(encoding="utf-8"):
            errors.append(f"{path.relative_to(ROOT)} does not retain Penpot board provenance {BOARD}.")
    if DOCS.is_file():
        doc = DOCS.read_text(encoding="utf-8")
        if "--colorNeutralForeground1" not in doc or "--colorNeutralBackground2" not in doc:
            errors.append("Canonical DockPanel reference must document the title foreground/surface token pair.")
    print("DockContainer #662 static contract: " + ("PASS" if not errors else "FAIL"))
    print(f"Theme files: {len(theme_files)} ({per_mode['light']} Light / {per_mode['dark']} Dark)")
    for error in errors:
        print("ERROR: " + error)
    return 1 if errors else 0

if __name__ == "__main__":
    sys.exit(main())
