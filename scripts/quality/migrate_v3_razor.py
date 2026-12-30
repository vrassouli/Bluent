#!/usr/bin/env python3
"""Conservative Bluent 2.x -> v3 Razor codemod for proven spelling/enum fixes.

Only performs syntax-local replacements with a deterministic mapping:
- Avatar.InitialsSeperator -> InitialsSeparator (legacy alias remains obsolete)
- Switch LabelPosition.Before/After -> SwitchLabelPosition.Before/After

It never removes legacy Switch parameters. Those require human decisions because
there is no one-to-one semantic replacement in v3.
"""
from __future__ import annotations
import argparse
import re
import sys
from dataclasses import dataclass
from pathlib import Path

SWITCH_TAG = re.compile(r"<Switch\b[^<>]*?>", re.DOTALL)
AVATAR_TAG = re.compile(r"<Avatar\b[^<>]*?>", re.DOTALL)
ATTRIBUTE = r"(?P<prefix>\s+){}(?P<equals>\s*=\s*)(?P<quote>[\"'])(?P<value>.*?)(?P=quote)"
LEGACY_SWITCH_ATTRIBUTES = ("UncheckedLabel", "IndeterminateLabel", "Circular", "Size")

@dataclass(frozen=True)
class Diagnostic:
    path: Path
    line: int
    code: str
    message: str

def _line_of(text: str, offset: int) -> int:
    return text.count("\n", 0, offset) + 1

def transform(text: str, path: Path) -> tuple[str, list[Diagnostic], int]:
    diagnostics: list[Diagnostic] = []
    changes = 0
    def transform_avatar(match: re.Match[str]) -> str:
        nonlocal changes
        tag = match.group(0)
        has_new = re.search(r"\bInitialsSeparator\s*=", tag) is not None
        old = re.search(r"\bInitialsSeperator\s*=", tag)
        if old is None: return tag
        if has_new:
            diagnostics.append(Diagnostic(path, _line_of(text, match.start()), "BUI-MIG-AVATAR-DUPLICATE", "Both InitialsSeparator and legacy InitialsSeperator are present; resolve precedence manually."))
            return tag
        updated = re.sub(r"\bInitialsSeperator(?=\s*=)", "InitialsSeparator", tag, count=1)
        if updated != tag: changes += 1
        return updated
    text = AVATAR_TAG.sub(transform_avatar, text)
    def transform_switch(match: re.Match[str]) -> str:
        nonlocal changes
        tag = match.group(0)
        tag_line = _line_of(text, match.start())
        found = re.search(ATTRIBUTE.format("LabelPosition"), tag, re.DOTALL)
        if found:
            raw = found.group("value").strip()
            normalized = raw.removeprefix("@").strip()
            enum_member = normalized.rsplit(".", 1)[-1]
            enum_type = normalized.rsplit(".", 1)[0] if "." in normalized else ""
            if enum_type == "LabelPosition" and enum_member in {"Before", "After"}:
                replacement = found.group("prefix") + "LabelPosition" + found.group("equals") + found.group("quote") + "SwitchLabelPosition." + enum_member + found.group("quote")
                tag = tag[:found.start()] + replacement + tag[found.end():]
                changes += 1
            else:
                diagnostics.append(Diagnostic(path, tag_line, "BUI-MIG-SWITCH-LABEL-POSITION", f"Switch LabelPosition value {raw!r} is not a known literal; inspect and map manually."))
        for attr in LEGACY_SWITCH_ATTRIBUTES:
            if re.search(rf"\b{re.escape(attr)}\s*=", tag):
                diagnostics.append(Diagnostic(path, tag_line, f"BUI-MIG-SWITCH-{attr.upper()}", f"Switch.{attr} was inherited from Checkbox in 2.x and is not a v3 Switch parameter; redesign this usage manually. The codemod leaves it untouched."))
        return tag
    text = SWITCH_TAG.sub(transform_switch, text)
    return text, diagnostics, changes

def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("paths", nargs="+", type=Path, help="Razor files or directories to scan")
    parser.add_argument("--write", action="store_true", help="write safe transformations in place (default is dry-run)")
    parser.add_argument("--check", action="store_true", help="exit non-zero when safe transformations are still needed")
    args = parser.parse_args(argv)
    files: list[Path] = []
    for input_path in args.paths:
        if input_path.is_dir(): files.extend(sorted(input_path.rglob("*.razor")))
        else: files.append(input_path)
    total_changes = total_diagnostics = 0
    for path in dict.fromkeys(files):
        if path.suffix.lower() != ".razor":
            print(f"SKIP {path}: only .razor source files are supported", file=sys.stderr)
            continue
        original = path.read_text(encoding="utf-8-sig")
        updated, diagnostics, changes = transform(original, path)
        total_changes += changes; total_diagnostics += len(diagnostics)
        if changes: print(f"{'WRITE' if args.write else 'WOULD CHANGE'} {path}: {changes} safe transformation(s)")
        if args.write and changes: path.write_text(updated, encoding="utf-8")
        for item in diagnostics:
            print(f"MANUAL {item.path}:{item.line} [{item.code}] {item.message}")
    print(f"Summary: {total_changes} safe transformation(s); {total_diagnostics} manual-review warning(s); mode={'write' if args.write else 'dry-run'}")
    return 1 if args.check and total_changes else 0

if __name__ == "__main__": raise SystemExit(main())
