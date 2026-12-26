
"""Generate the #421 FAMILY queue from verified source census, not assumptions."""
from __future__ import annotations
import argparse
import json
from collections import defaultdict
from pathlib import Path

from audit_v3_public_inventory import FAMILIES, ISSUES

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "docs/v3/inventory/public-component-sources.json"
PILOT = ROOT / "docs/v3/quality/COMPONENT-LAB-COVERAGE.json"
TARGET = ROOT / "docs/v3/quality/COMPONENT-LAB-FAMILY-QUEUE.json"


# The Component Lab roadmap is the original #428–#493 work queue. New
# retrieval families (for example ContextMenu #768) are routed by the public
# inventory but must not silently change this separately governed 66-family
# Lab queue.
QUEUE_FAMILIES = tuple(name for name in FAMILIES if 428 <= ISSUES[name] <= 493)
assert len(QUEUE_FAMILIES) == 66

def payload():
    census = json.loads(SOURCE.read_text(encoding="utf-8-sig"))
    pilot = json.loads(PILOT.read_text(encoding="utf-8-sig"))
    assert census["retrievalFamiliesTotal"] >= len(QUEUE_FAMILIES)
    assert pilot["status"] == "pilot_incomplete"
    by_family = defaultdict(list)
    for item in census["components"]:
        if item["classification"] == "public-candidate":
            by_family[item["family"]].append(item)
    specimens = {x["family"]: x for x in pilot["families"]}
    task_evidence = {x["issue"]: x for x in pilot.get("componentIssueEvidence", [])}
    entries = []
    for family in QUEUE_FAMILIES:
        components = by_family[family]
        if not components:
            assert family in census["nonComponentFamilyExceptions"], family
        sources = sorted({x["source"] for x in components if x.get("source")})
        docs = sorted({
            x["documentationRoute"] for x in components
            if x.get("documentationRoute") and (ROOT / x["documentationRoute"]).is_file()
        })
        examples = sorted({
            x["consumerExample"] for x in components
            if x.get("consumerExample") and (ROOT / x["consumerExample"]).is_file()
        })
        specimen = specimens.get(family)
        # Browser-proven pilot: Button/Icon interaction, Label/Link native
        # rendered markup. No full public-API or AT acceptance inferred.
        sample_level = (
            "chrome_wasm_interaction_observed" if family in ("Button", "Icon")
            else "chrome_wasm_native_markup_observed" if family in ("Label", "Link", "Badge")
            else "chrome_and_edge_wasm_server_native_text_input_binding_observed" if family == "TextField"
            else "chrome_and_edge_wasm_server_checkbox_native_checked_nullable_disabled_observed" if family == "Checkbox"
            else "chrome_and_edge_wasm_server_native_switch_on_off_disabled_observed" if family == "Switch"
            else "chrome_edge_wasm_server_numeric_native_input_focus_blur_observed" if family == "NumericField"
            else "chrome_edge_wasm_server_radio_native_space_pointer_disabled_observed" if family == "RadioGroup"
            else "chrome_edge_wasm_server_selectfield_native_keyboard_string_int_binding_observed" if family == "SelectField"
            else "chrome_edge_wasm_server_datefield_masked_day_month_dateonly_disabled_observed" if family == "DateField"
            else "chrome_edge_wasm_server_timefield_native_timeonly_timespan_disabled_observed" if family == "TimeField"
            else "chrome_edge_wasm_server_maskedfield_regex_ascii_disabled_observed" if family == "MaskedField"
            else "chrome_edge_wasm_server_otp_native_js_keyboard_binding_autosubmit_observed" if family == "OtpField"
            else "chrome_edge_wasm_pointer_value_observed_server_layout_only_pointer_unverified" if family == "Slider"
            else "chrome_edge_wasm_rangeslider_int_decimal_pointer_verified_server_render_layout_only" if family == "RangeSlider"
            else "chrome_edge_wasm_server_native_file_input_multi_remove_observed" if family == "FileSelect"
            else "no_component_lab_scenario"
        )
        entries.append({
            "family": family,
            "issue": ISSUES[family],
            "candidateSourceCount": len(sources),
            "candidateSourceFiles": sources,
            "existingDocumentationFiles": docs,
            "existingConsumerExampleFiles": examples,
            "scenarioId": specimen["scenarioId"] if specimen else None,
            "scenarioEvidence": sample_level,
            "apiPropertiesEventsMapped": False,
            "completeDemoAcceptance": False,
            "componentDesignAccepted": False,
            "browserMatrixAccepted": False,
            "outstanding": (
                "Full API/property/event/state mapping for both browser issues (#491 and #539), "
                "design-to-runtime parity, Chrome/Edge WebAssembly/InteractiveServer matrix, "
                "keyboard/focus/RTL/theme/responsive/forced-colors/reduced-motion acceptance, "
                "and complete issue-specific accessibility evidence. The new showcase is not a "
                "representative Component Lab scenario; keep scenarioId null and acceptance flags false."
                if family == "Hierarchy" else
                "Full public API/property/event/state mapping, design parity, "
                "theme/RTL/keyboard/accessibility and all render-mode tests"
            ),
            **({"taskEvidence": task_evidence[ISSUES[family]]} if ISSUES[family] in task_evidence else {})
        })
    assert len(entries) == len(QUEUE_FAMILIES) == 66
    assert [x["issue"] for x in entries] == list(range(428, 494))
    return {
        "schemaVersion": 1,
        "issue": 421,
        "status": "source_family_queue_only_NOT_exhaustive_demo",
        "sourceInventory": "docs/v3/inventory/public-component-sources.json",
        "sourceManifestScope": census["status"],
        "familyCount": len(entries),
        "familiesWithRepresentativeLabScenario": len(specimens),
        "familiesWithRealBrowserSpecimen": 16,
        "apiCoverageComplete": False,
        "note": (
            "This is a complete 66-family WORK QUEUE sourced from the #494 census, "
            "NOT 66 tested interactive demos or accepted v3 components. "
            "Family source candidates are not an authoritative public API census."
        ),
        "families": entries
    }


def main():
    ap = argparse.ArgumentParser()
    group = ap.add_mutually_exclusive_group(required=True)
    group.add_argument("--write", action="store_true")
    group.add_argument("--check", action="store_true")
    args = ap.parse_args()
    desired = json.dumps(payload(), ensure_ascii=False, indent=2) + "\n"
    if args.write:
        TARGET.write_text(desired, encoding="utf-8")
    elif not TARGET.is_file() or TARGET.read_text(encoding="utf-8") != desired:
        raise SystemExit("Component Lab family work queue is missing or stale. Review #494 data and regenerate.")
    print("Component Lab family queue: 66/66 mapped to issues; 18 pilots, 16 browser-backed specimens; RangeSlider/Slider Server pointer gaps remain; ZERO complete API acceptance.")


if __name__ == "__main__":
    main()
