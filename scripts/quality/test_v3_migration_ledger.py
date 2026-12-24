import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LEDGER = ROOT / "docs/v3/design/MIGRATION-IMPACT-LEDGER.md"


def definitions():
    found = []
    in_identifier_crosswalk = False
    in_lifecycle_crosswalk = False
    for line_number, line in enumerate(LEDGER.read_text(encoding="utf-8-sig").splitlines(), 1):
        if line.startswith("## Identifier reconciliation"):
            in_identifier_crosswalk = True
            continue
        if in_identifier_crosswalk and line.startswith("## "):
            in_identifier_crosswalk = False
        if line.startswith("## GitHub issue / PR lifecycle reconciliation"):
            in_lifecycle_crosswalk = True
            continue
        if in_lifecycle_crosswalk and line.startswith("## Actual issue #420 interaction changes"):
            in_lifecycle_crosswalk = False
        if in_identifier_crosswalk or in_lifecycle_crosswalk:
            continue
        if line.startswith("## M"):
            candidate = line[3:].strip()
        elif line.startswith("| M"):
            candidate = line[2:].strip()
        else:
            continue
        token = candidate.split()[0].rstrip(":-—–") if candidate else ""
        if token.startswith("M") and token[1:].isdigit():
            found.append((token, line_number, line))
    return found


class MigrationLedgerIdentityTests(unittest.TestCase):
    def test_all_ledger_record_ids_are_unique_and_contiguous(self):
        records = definitions()
        ids = [record[0] for record in records]
        expected = [f"M{number:02d}" for number in range(1, len(ids) + 1)]
        self.assertEqual(len(ids), len(set(ids)), "Migration ledger contains duplicate record IDs")
        self.assertEqual(sorted(ids, key=lambda value: int(value[1:])), expected)
        self.assertEqual(len(ids), 129)

    def test_lifecycle_crosswalk_is_unique_and_keeps_unverified_rows_out(self):
        text = LEDGER.read_text(encoding="utf-8-sig")
        start = text.index("## GitHub issue / PR lifecycle reconciliation")
        end = text.index("## Actual issue #420 interaction changes", start)
        section = text[start:end]
        rows = [line for line in section.splitlines() if line.startswith("| M")]
        ids = [line.split("|", 2)[1].strip().split()[0] for line in rows]
        self.assertEqual(len(ids), 116)
        self.assertEqual(len(ids), len(set(ids)), "Lifecycle crosswalk contains duplicate IDs")
        self.assertEqual(ids[:9], ["M01", "M02", "M03", "M04", "M05", "M06", "M07", "M08", "M10"])
        self.assertEqual(ids[9:17], ["M13", "M14", "M15", "M16", "M17", "M18", "M19", "M20"])
        self.assertIn("M83", ids)
        self.assertIn("M106", ids)
        self.assertIn("M107", ids)
        self.assertNotIn("M09", ids)
        self.assertNotIn("M11", ids)
        self.assertNotIn("M12", ids)
        self.assertTrue(any(line.startswith("| M50 ") and "#607" in line and "#611" in line for line in rows))
        self.assertTrue(any(line.startswith("| M83 ") and "#508" in line and "#673" in line for line in rows))
        self.assertTrue(any(line.startswith("| M106 ") and "#542" in line and "#707" in line for line in rows))
        self.assertTrue(any(line.startswith("| M107 ") and "#543" in line and "#709" in line for line in rows))
        self.assertTrue(any(line.startswith("| M101 ") and "verification/tests only" in line for line in rows))

    def test_renumbered_records_and_consumer_references_are_consistent(self):
        text = LEDGER.read_text(encoding="utf-8-sig")
        for record_id, title in (
            ("M120", "Calendar selection"),
            ("M121", "Calendar month view"),
            ("M122", "Popover click ARIA"),
            ("M123", "Popover child lifetime"),
            ("M124", "Native acceptance"),
            ("M125", "DateField"),
            ("M126", "Calendar bounded"),
            ("M127", "AppBusyIndicator service"),
            ("M128", "Diagram / DrawingCanvas responsive FitToViewport"),
            ("M129", "Bluent 2.x → 3.x consumer migration path"),
        ):
            self.assertIn(record_id, text)
            self.assertIn(title, text)
        self.assertIn("Calendar M120/M121 records above", text)
        self.assertIn("M127", (ROOT / ".agents/skills/bluent-v3-appbusyindicator/SKILL.md").read_text(encoding="utf-8-sig"))
        self.assertIn("M128", (ROOT / ".agents/skills/bluent-v3-fit-to-viewport/SKILL.md").read_text(encoding="utf-8-sig"))


if __name__ == "__main__":
    unittest.main()
