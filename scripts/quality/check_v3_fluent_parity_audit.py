#!/usr/bin/env python3
"""Validate the maintained 18-family Fluent parity audit matrix."""

from __future__ import annotations

import json
from collections import Counter
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
MATRIX = ROOT / "docs/v3/quality/FLUENT-PARITY-RETRO-AUDIT.json"
EXPECTED_ISSUES = list(range(428, 446))
REQUIRED_FAMILY_FIELDS = {
    "family", "issue", "pullRequests", "wave", "disposition",
    "implementation", "fluentMapping", "design", "api",
    "accessibilityKeyboard", "rtl", "demo", "tests", "evidence",
    "source", "testFiles", "demoFiles", "gaps", "nextAction",
}
ALLOWED_DISPOSITIONS = {
    "verified_scoped", "evidence_or_approval_gap", "implementation_gap"
}
SUMMARY_KEYS = {
    "familyCount": "familyCount",
    "verifiedScoped": "verified_scoped",
    "evidenceOrApprovalGap": "evidence_or_approval_gap",
    "confirmedImplementationGap": "implementation_gap",
}


def path_exists_case_sensitive(relative_path: str) -> bool:
    """Check every path segment with exact casing, independent of host FS policy."""
    current = ROOT
    for part in Path(relative_path).parts:
        if part in ("", "."):
            continue
        if part == "..":
            current = current.parent
            continue
        if not current.is_dir():
            return False
        try:
            names = {entry.name for entry in current.iterdir()}
        except OSError:
            return False
        if part not in names:
            return False
        current = current / part
    return current.exists()


def main() -> int:
    errors: list[str] = []
    try:
        data = json.loads(MATRIX.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"Cannot read audit matrix: {exc}", file=sys.stderr)
        return 1

    if data.get("schemaVersion") != 2:
        errors.append("schemaVersion must be 2")
    audit = data.get("audit", {})
    summary = audit.get("summary", {})
    families = data.get("families")
    if not isinstance(families, list):
        errors.append("families must be an array")
        families = []

    issues = [item.get("issue") for item in families if isinstance(item, dict)]
    if issues != EXPECTED_ISSUES:
        errors.append(f"family issue sequence must be {EXPECTED_ISSUES}, got {issues}")

    names = [item.get("family") for item in families if isinstance(item, dict)]
    if len(set(names)) != len(names):
        errors.append("family names must be unique")

    counts: Counter[str] = Counter()
    for index, family in enumerate(families):
        prefix = f"families[{index}]"
        if not isinstance(family, dict):
            errors.append(f"{prefix} must be an object")
            continue
        missing = REQUIRED_FAMILY_FIELDS - family.keys()
        if missing:
            errors.append(f"{prefix} missing fields: {sorted(missing)}")
        disposition = family.get("disposition")
        if disposition not in ALLOWED_DISPOSITIONS:
            errors.append(f"{prefix} has invalid disposition: {disposition!r}")
        else:
            counts[disposition] += 1
        if not isinstance(family.get("pullRequests"), list) or not family.get("pullRequests"):
            errors.append(f"{prefix}.pullRequests must be a non-empty array")
        if not isinstance(family.get("evidence"), list) or not family.get("evidence"):
            errors.append(f"{prefix}.evidence must be a non-empty array")
        if not isinstance(family.get("gaps"), list):
            errors.append(f"{prefix}.gaps must be an array")
        for field in ("source", "testFiles", "demoFiles"):
            paths = family.get(field)
            if not isinstance(paths, list) or not paths:
                errors.append(f"{prefix}.{field} must be a non-empty array")
                continue
            for path in paths:
                if not isinstance(path, str) or not path_exists_case_sensitive(path):
                    errors.append(f"{prefix}.{field} path does not exist: {path!r}")
        for evidence in family.get("evidence", []):
            if not isinstance(evidence, str) or not evidence:
                errors.append(f"{prefix} contains an invalid evidence reference")
                continue
            if evidence.startswith(("https://", "http://")):
                continue
            if not path_exists_case_sensitive(evidence):
                errors.append(f"{prefix} evidence path does not exist: {evidence}")

    if summary.get("familyCount") != len(families):
        errors.append("summary.familyCount does not match families length")
    for summary_key, disposition in SUMMARY_KEYS.items():
        expected = len(families) if summary_key == "familyCount" else counts[disposition]
        if summary.get(summary_key) != expected:
            errors.append(
                f"summary.{summary_key}={summary.get(summary_key)!r}, expected {expected}"
            )

    if errors:
        print("Fluent parity audit validation failed:", file=sys.stderr)
        for error in errors:
            print(f"- {error}", file=sys.stderr)
        return 1

    print(
        "Fluent parity audit: PASS "
        f"({len(families)} families; "
        f"{counts['verified_scoped']} verified-scoped; "
        f"{counts['evidence_or_approval_gap']} evidence/approval gaps; "
        f"{counts['implementation_gap']} implementation gaps; all local evidence exists)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
