from __future__ import annotations
import os
import re
from pathlib import Path

text = Path(".agents/skills/bluent-v3-consumer/VERSION.md").read_text(encoding="utf-8")
match = re.search(r"Skill bundle version\s*\|\s*([^|]+)", text)
if not match:
    raise SystemExit("Could not read Skill bundle version from VERSION.md.")
expected = f"bluent-consumer-skill-v{match.group(1).strip()}"
actual = os.environ.get("GITHUB_REF_NAME", "")
if actual != expected:
    raise SystemExit(f"Release tag mismatch: expected {expected}, got {actual or '<missing>'}.")
print(f"Validated Skill release tag: {actual}")
