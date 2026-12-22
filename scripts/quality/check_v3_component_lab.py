#!/usr/bin/env python3
"""Source-backed pilot coverage contract. Does not claim complete component validation."""
import json
import re
from pathlib import Path
from generate_v3_component_lab_queue import payload as expected_full_queue
from generate_v3_component_lab_ui_queue import render as generated_ui_queue

ROOT = Path(__file__).resolve().parents[2]
LAB = ROOT / "src/Bluent.UI.Demo.Pages/Pages/Components/ComponentLab.razor"
STYLE = LAB.with_suffix(".razor.css")
MENU = ROOT / "src/Bluent.UI.Demo.Pages/Layout/Side.razor"
LEDGER = ROOT / "docs/v3/quality/COMPONENT-LAB-COVERAGE.json"
QUEUE = ROOT / "docs/v3/quality/COMPONENT-LAB-FAMILY-QUEUE.json"


def validate_selectfield_source_contract(sel_source: str) -> None:
    """Guard the current native scalar/array binding paths, not a retired event handler."""
    paths = re.search(
        r"@if\s*\(_isMultipleSelect\)\s*\{(?P<multiple>.*?)\}\s*else\s*\{(?P<scalar>.*?)\}",
        sel_source,
        re.DOTALL,
    )
    assert paths is not None, "SelectField must keep distinct native single and multiple select paths"
    multiple = paths.group("multiple")
    scalar = paths.group("scalar")
    for name, markup in (("multiple", multiple), ("scalar", scalar)):
        assert "<select" in markup, f"SelectField {name} path must remain a native select"
        assert '@attributes="GetInputAdditionalAttributes()"' in markup, (
            f"SelectField {name} path must preserve inherited native attributes"
        )
        assert 'id="@GetInputId()"' in markup and 'name="@NameAttributeValue"' in markup, (
            f"SelectField {name} path must preserve InputBase identity and name"
        )
    assert re.search(r"(?m)^\s*multiple\s*$", multiple), "array TValue must use native multiple selection"
    assert '@bind="CurrentValueAsStringArray"' in multiple, (
        "native selected string[] payload must bind through the typed array adapter"
    )
    assert '@bind:event="@BindValueEvent"' in multiple, (
        "multiple selection must honor inherited BindValueEvent"
    )
    assert '@bind-value="CurrentValueAsString"' in scalar, (
        "scalar selection must bind through InputBase CurrentValueAsString"
    )
    assert '@bind-value:event="@BindValueEvent"' in scalar, (
        "single selection must honor inherited BindValueEvent"
    )
    assert "@onchange=" not in sel_source, (
        "SelectField must not hard-wire onchange around its inherited BindValueEvent contract"
    )


def validate_fluent_parity_retro_audit(
    retro: dict,
    original_families: list[dict],
    live_queue: list[dict],
    doc_text: str,
    root: Path = ROOT,
) -> None:
    """Validate the v2 retrospective audit without promoting its residual gaps."""
    assert retro.get("schemaVersion") == 2, "Fluent parity retrospective audit must use schema v2"
    audit = retro.get("audit")
    assert isinstance(audit, dict), "schema v2 audit metadata is required"
    assert audit.get("issue") == 552 and audit.get("epic") == 416
    assert audit.get("baselineBranch") == "bluent-v3"
    assert audit.get("taskBranch") == "v3/issue-552-fluent-parity-audit-rebuild"
    assert "first 18" in audit.get("scope", "")

    families = retro.get("families")
    assert isinstance(families, list) and len(families) == 18
    original_names = [entry["family"] for entry in original_families]
    assert set(entry.get("family") for entry in families) == set(original_names)
    assert len(set(original_names)) == 18

    issue_by_family = {entry["family"]: entry["issue"] for entry in live_queue}
    assert len(issue_by_family) == len(live_queue), "live Component Lab issue mapping must be unique"
    definitions = audit.get("dispositionDefinitions")
    assert isinstance(definitions, dict)
    expected_dispositions = {"verified_scoped", "evidence_or_approval_gap", "implementation_gap"}
    assert set(definitions) == expected_dispositions

    counts = {name: 0 for name in expected_dispositions}
    seen_issues: set[int] = set()
    required_text_fields = (
        "implementation", "fluentMapping", "design", "api", "accessibilityKeyboard",
        "rtl", "demo", "tests", "nextAction",
    )
    required_file_fields = ("source", "testFiles", "demoFiles", "evidence")
    update_fields = {
        "implementation", "fluentMapping", "design", "api", "accessibilityKeyboard",
        "rtl", "demo", "tests", "evidence", "disposition", "gaps", "nextAction",
    }

    wave_counts = {name: 0 for name in ("A", "B", "C", "D")}

    for entry in families:
        family = entry["family"]
        assert family in issue_by_family
        assert entry.get("issue") == issue_by_family[family], f"{family}: audit issue must match live queue"
        assert entry["issue"] not in seen_issues, "retrospective issue mapping must be one-to-one"
        seen_issues.add(entry["issue"])
        assert entry.get("wave") in {"A", "B", "C", "D"}
        wave_counts[entry["wave"]] += 1
        assert isinstance(entry.get("pullRequests"), list) and entry["pullRequests"]
        assert all(isinstance(pr, int) and pr > 0 for pr in entry["pullRequests"])

        disposition = entry.get("disposition")
        assert disposition in definitions, f"{family}: unknown audit disposition"
        counts[disposition] += 1
        for field in required_text_fields:
            assert isinstance(entry.get(field), str) and entry[field].strip(), f"{family}: {field} is required"
        assert isinstance(entry.get("gaps"), list)
        assert all(isinstance(gap, str) and gap.strip() for gap in entry["gaps"])

        for field in required_file_fields:
            paths = entry.get(field)
            assert isinstance(paths, list) and paths, f"{family}: {field} must name retained evidence files"
            for relative_path in paths:
                assert isinstance(relative_path, str) and relative_path.strip()
                assert (root / relative_path).is_file(), f"{family}: missing {field} file {relative_path}"

    assert wave_counts == {"A": 5, "B": 6, "C": 4, "D": 3}

    summary = audit.get("summary")
    assert isinstance(summary, dict)
    assert summary.get("familyCount") == 18
    assert summary.get("productIssuesClosedAndProjectDone") == 18
    assert summary.get("verifiedScoped") == counts["verified_scoped"] == 5
    assert summary.get("evidenceOrApprovalGap") == counts["evidence_or_approval_gap"] == 13
    assert summary.get("confirmedImplementationGap") == counts["implementation_gap"] == 0
    assert summary.get("fluentParityGloballyApproved") == 0
    assert summary.get("newProductIssuesCreated") == 0

    review = audit.get("review")
    assert isinstance(review, dict)
    assert review.get("reviewType") == "delegated_ai_acceptance_review"
    assert review.get("familyCount") == summary["familyCount"]
    assert review.get("verifiedScoped") == summary["verifiedScoped"]
    assert review.get("evidenceOrApprovalGap") == summary["evidenceOrApprovalGap"]
    assert review.get("confirmedImplementationGap") == summary["confirmedImplementationGap"]
    assert review.get("blanketFluentParityApproved") == summary["fluentParityGloballyApproved"]
    assert isinstance(review.get("record"), str) and (root / review["record"]).is_file()

    review_fields = audit.get("updatePolicy", {}).get("reviewFields")
    assert isinstance(review_fields, list) and set(review_fields) == update_fields
    penpot = audit.get("penpot")
    assert isinstance(penpot, dict)
    assert penpot.get("fileId") == "b64f6665-c9ab-80b5-8008-c4ac99d9d000"
    assert penpot.get("auditBoardId")

    # The human-readable audit must state the same bounded disposition and never overclaim parity.
    for claim in (
        "18/18 families", "5 are verified within bounded scope",
        "13 retain explicitly assigned evidence/approval gaps",
        "0 confirmed source defects", "0/18 have blanket Fluent parity approval",
    ):
        assert claim in doc_text, f"retrospective audit documentation is missing: {claim}"

def validate_platform_gate(data: dict, queue: dict) -> None:
    """Keep shared Lab platform evidence separate from per-family acceptance."""
    gate = data.get("platformGate")
    assert isinstance(gate, dict), "platform-vs-family acceptance gate is required"
    assert gate.get("status") == "implemented_pending_maintainer_review"

    engineering = gate["platformEngineering"]
    assert engineering["status"] == "merged_into_bluent-v3"
    assert engineering["pullRequest"] == 551
    assert engineering["taskBranch"] == "v3/issue-421-component-lab"
    assert engineering["validatedHead"] == "a6156adbf45f5a9d9679d2929b2026b37ff4efa3"
    assert engineering["mergeCommit"] == "8c9f2bd1c02fded8a2ecf8b9375a59531e4c8ccc"
    ci = engineering["exactHeadCi"]
    assert ci["status"] == "success" and ci["reportedChecks"] == 13
    expected_matrix = {
        ("Chrome", "WebAssembly"), ("Edge", "WebAssembly"),
        ("Chrome", "InteractiveServer"), ("Edge", "InteractiveServer"),
    }
    actual_matrix = {(x["browser"], x["renderMode"]) for x in ci["browserMatrix"]}
    assert actual_matrix == expected_matrix, "all four exact-head browser/render-mode cells are required"
    assert all(x["status"] == "success" for x in ci["browserMatrix"])

    scope = gate["familyAcceptance"]
    assert scope["status"] == "incomplete"
    assert scope["sourceFamilyCount"] == queue["familyCount"] == 66
    assert scope["representativePilotCount"] == queue["familiesWithRepresentativeLabScenario"] == 18
    assert scope["familiesWithRealBrowserSpecimen"] == queue["familiesWithRealBrowserSpecimen"] == 16
    assert scope["acceptedFamilyCount"] == 0
    assert scope["perFamilyDefinitionOfDoneRequired"] is True
    assert all(x["classification"] == "representative_only" for x in data["families"])
    assert all(not x["apiPropertiesEventsMapped"] and not x["completeDemoAcceptance"]
               and not x["componentDesignAccepted"] and not x["browserMatrixAccepted"]
               for x in queue["families"]), "Lab platform evidence cannot auto-accept family issues"

    # Dedicated component-issue implementation evidence is NOT a representative Lab pilot.
    datapager = next(x for x in queue["families"] if x["family"] == "DataPager")
    task = datapager.get("taskEvidence")
    assert task is not None and task["issue"] == 476
    assert task["classification"] == "dedicated_component_issue_evidence_not_lab_pilot"
    assert task["includedInRepresentativePilotCount"] is False
    assert task["taskBranch"] == "v3/issue-476-datapager"
    assert task["localEvidence"]["focusedDataPagerRenderSemantics"] == "20/20"
    assert task["localEvidence"]["realEmbeddedResourceManagerLocalization"] == "en-US_and_fa-IR_passed"
    # DataPager's owned Penpot artifact is primary; an older Figma draft is historical only.
    design = task["designReview"]
    assert design["platform"] == "Penpot"
    assert design["fileId"] == "b64f6665-c9ab-80b5-8008-c4ac99d9d000"
    assert design["pageId"] == "f7ee29a8-1f36-8010-8009-162983595365"
    assert len(design["boards"]) == 3
    assert "Effective MaxPageButtons = clamp(MaxPageButtons, 1, 100)" in design["verified"]
    assert task["hostedCi"]["status"] in {"running", "pending_new_commit", "pending_synced_head", "pending_final_head", "success"}
    assert task["pullRequest"] == 631 and task["pullRequestDraft"] is False
    assert len(task["validatedHead"]) == 40
    assert datapager["scenarioId"] is None and datapager["scenarioEvidence"] == "no_component_lab_scenario"

    # AppBusyIndicator #490 has dedicated implementation evidence, not a Lab pilot.
    app_busy = next(x for x in queue["families"] if x["family"] == "AppBusyIndicator")
    app_busy_task = app_busy.get("taskEvidence")
    assert app_busy_task is not None and app_busy_task["issue"] == 490
    ledger_app_busy = next(x for x in data.get("componentIssueEvidence", []) if x["issue"] == 490)
    assert ledger_app_busy == app_busy_task, "AppBusyIndicator task evidence must match the coverage ledger exactly"
    assert app_busy_task["classification"] == "dedicated_component_issue_evidence_not_lab_pilot"
    assert app_busy_task["includedInRepresentativePilotCount"] is False
    assert app_busy_task["pullRequest"] == 652 and app_busy_task["pullRequestDraft"] is True
    assert app_busy_task["taskBranch"] == "v3/issue-490-appbusyindicator"
    assert app_busy_task["validatedHead"] == "442a0a8b2da2f373184f9ca0dc58ea785063adae"
    assert app_busy_task["localEvidence"]["focusedAppBusyIndicatorHtmlRendererAndServiceTests"] == "8/8"
    assert "safariProductionInteractiveServer" in app_busy_task["localEvidence"]
    assert app_busy_task["designReview"]["status"] == "ai_reviewed_draft_parity_review_pending"
    assert len(app_busy_task["designReview"]["boards"]) == 3
    assert app_busy_task["hostedCi"]["head"] == app_busy_task["validatedHead"]
    assert app_busy_task["hostedCi"]["status"] in {"running", "pending_new_commit", "pending_synced_head", "pending_final_head", "success"}
    assert app_busy["scenarioId"] is None and app_busy["scenarioEvidence"] == "no_component_lab_scenario"
    assert not app_busy["apiPropertiesEventsMapped"] and not app_busy["completeDemoAcceptance"]
    assert not app_busy["componentDesignAccepted"] and not app_busy["browserMatrixAccepted"]
    assert queue["familiesWithRepresentativeLabScenario"] == 18
    assert queue["familiesWithRealBrowserSpecimen"] == 16

    # Issue #476 owns a separate, reproducible 2x2 browser/runtime acceptance matrix.
    repo_root = Path(__file__).resolve().parents[2]
    workflow = (repo_root / ".github/workflows/v3-compatibility-browsers.yml").read_text(encoding="utf-8")
    probe = (repo_root / "scripts/quality/probe_v3_datapager.mjs").read_text(encoding="utf-8")
    wasm_runner = (repo_root / "scripts/quality/run_v3_datapager.ps1").read_text(encoding="utf-8")
    server_runner = (repo_root / "scripts/quality/run_v3_datapager_server.ps1").read_text(encoding="utf-8")
    server_route = (repo_root / "src/Bluent.UI.Demo.SSR/Components/Pages/DataPagersInteractiveServerProbe.razor").read_text(encoding="utf-8")
    assert "datapager-acceptance:" in workflow
    assert "browser: [Chrome, Edge]" in workflow
    assert "render_mode: [WebAssembly, InteractiveServer]" in workflow
    assert "github.head_ref == 'v3/issue-476-datapager'" in workflow
    assert "run_v3_datapager.ps1" in workflow and "run_v3_datapager_server.ps1" in workflow
    assert "async function clickPagerControl" in probe and "Input.dispatchMouseEvent" in probe
    assert 'runtimeMode === "InteractiveServer" ? 60000 : 15000' in probe
    assert probe.count("interactionTimeoutMs") == 5
    assert '"CHROME_PATH=$browser" | Out-File -FilePath $env:GITHUB_ENV -Encoding utf8 -Append' in workflow
    assert "forced-colors" in probe and "Accessibility.getFullAXTree" in probe
    assert 'BLUENT_DATAPAGER_RUNTIME_MODE = "WebAssembly"' in wasm_runner
    assert "probe_v3_datapager.mjs" in wasm_runner
    assert "Remove-Item $componentBundle -Force" in wasm_runner
    assert '"src\\Bluent.UI\\Bluent.UI.csproj"' in wasm_runner
    assert wasm_runner.index("dotnet build $componentProject") < wasm_runner.index("dotnet build $project")
    assert "Bluent.UI component CSS bundle was not regenerated" in wasm_runner
    assert 'BLUENT_DATAPAGER_RUNTIME_MODE = "InteractiveServer"' in server_runner
    assert "probe_v3_datapager.mjs" in server_runner
    assert "Remove-Item $componentBundle -Force" in server_runner
    assert '"src\\Bluent.UI\\Bluent.UI.csproj"' in server_runner
    assert server_runner.index("dotnet build $componentProject") < server_runner.index("dotnet publish $project")
    assert "Bluent.UI component CSS bundle was not regenerated" in server_runner
    assert '@page "/compatibility/data-pagers-server"' in server_route
    assert 'data-ready="@(_interactiveReady ? "true" : "false")"' in server_route
    assert '[SupplyParameterFromQuery(Name = "pageIndex")]' in server_route
    assert 'PageChanged="@OnPageChangedAsync"' in server_route
    demo_pagers = (repo_root / "src/Bluent.UI.Demo.Pages/Pages/Components/DataPagers.razor").read_text(encoding="utf-8")
    assert 'id="datapagers-current-page" class="mb-0" aria-live="polite"' in demo_pagers
    assert 'id="datapagers-current-page" aria-live="polite"' in server_route

    design = gate["designReview"]
    assert design["status"] == "pending"
    assert design["platform"] == "Penpot"
    assert design["fileId"] == "b64f6665-c9ab-80b5-8008-c4ac99d9d000"
    assert design["pageId"] == "e775e67c-d9da-804b-8008-cc7c2dd7ecf7"
    assert design["boardId"] == "fce13529-02e2-80e4-8008-de96e1fdaca3"
    assert data["designSource"]["approval"] == "pending"
    assert len(gate["knownPilotGaps"]) == 2
    assert {x["issue"] for x in gate["knownPilotGaps"]} == {442, 443}


def check() -> int:
    data = json.loads(LEDGER.read_text(encoding="utf-8"))
    source = LAB.read_text(encoding="utf-8-sig")
    css = STYLE.read_text(encoding="utf-8-sig")
    menu = MENU.read_text(encoding="utf-8-sig")
    assert data["schemaVersion"] == 1 and data["issue"] == 421
    assert data["status"] == "pilot_incomplete", "do not infer full coverage from a partial demo"
    assert data["designSource"]["fileId"] == "b64f6665-c9ab-80b5-8008-c4ac99d9d000"
    assert data["designSource"]["approval"] == "pending"
    assert len(data["families"]) == 18
    queue_for_platform = json.loads(QUEUE.read_text(encoding="utf-8"))
    validate_platform_gate(data, queue_for_platform)
    assert data["families"][1]["propertiesDemonstrated"] == ["Value", "Variant"]
    assert data["families"][2]["propertiesDemonstrated"] == [
        "Text", "ForExpression", "RequiredSymbol", "Size", "Required", "Info"
    ]
    assert data["families"][3]["propertiesDemonstrated"] == ["Text", "Href", "Appearance", "OnClick"]
    for feature in ('id="lab-link-mode"', 'id="lab-link-appearance"', 'id="lab-link-text"',
                    'OnClick="LinkClickedAsync"', 'SelectedLinkRazor', 'LinkAppearance'):
        assert feature in source, "existing-API Link pilot missing: " + feature
    probe_text = (ROOT / "scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    for gate in ("Link real appearance and text public parameters update native anchor",
                 "Link without Href emits semantic type=button instead of fake navigation",
                 "native Enter triggers exactly one live Link OnClick Blazor callback",
                 "Link action copyable Razor includes real OnClick and handler body"):
        assert gate in probe_text, "missing real Link browser gate: " + gate
    for gate in (
        "fourteenth MaskedField renders native regex digit and disabled specimens",
        "MaskedField three current public inputs show independent initial values",
        "native MaskedField regex input updates actual bound Blazor model",
        "native Persian digit becomes ASCII through MaskedField AsciiDigits",
        "disabled MaskedField denies native focus and retains its own value",
        "copyable MaskedField Razor contains regex AsciiDigits and disabled examples",
        "RTL 320px compact MaskedField cards keep 8px separation without overflow",
        "RTL masked status stays right aligned with logical LTR English text",
        "queue #440 retains incomplete MaskedField with live specimen link",
        "queue launches fourteenth MaskedField without claiming issue #440 Done",
    ):
        assert gate in probe_text, "missing MaskedField browser gate: " + gate
    assert data["families"][17]["id"] == "file"
    assert data["families"][17]["classification"] == "representative_only"
    assert data["families"][17]["existingDemoRoute"] == "/components/file-selects"
    assert set(data["families"][17]["propertiesDemonstrated"]) == {
        "Text", "Accept", "MaxFiles", "OnChange", "AllowRemove", "ShowFileInfo", "Disabled"
    }
    file_source=(ROOT/"src/Bluent.UI/Components/FileSelectComponent/FileSelect.razor.cs").read_text(encoding="utf-8-sig")
    assert "[Parameter] public int MaxFiles" in file_source and "private bool HasMultipleSelection =>" in file_source
    assert "private bool IsPickerDisabled" in file_source and "EffectiveMaxFiles - _files.Count > 1" in file_source
    assert "internal static bool CanAcceptBatch" in file_source and "args.FileCount" in file_source
    assert "[Parameter] public EventCallback<IEnumerable<SelectedFile>> OnChange" in file_source
    assert "public bool Multiple {" not in file_source, "old demo Multiple attribute is not a supported public parameter"
    for marker in ('new("file", "FileSelect"', 'class="lab-file-grid"', 'id="lab-file-single"',
                   'id="lab-file-multi"', 'id="lab-file-disabled"', 'SelectedFileRazor',
                   'OnChange="OnLabSingleFilesChanged"', 'OnChange="OnLabMultipleFilesChanged"', 'OnFileSelected="OnLabSingleFileSelected"', 'OnFileRemoved="OnLabSingleFileRemoved"', 'OnFileSelected="OnLabMultipleFileSelected"', 'OnFileRemoved="OnLabMultipleFileRemoved"',
                   'MaxFiles="2"', 'ShowFileInfo="false"', 'Disabled'):
        assert marker in source, "missing real FileSelect public API pilot: "+marker
    probe_source = (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    for marker in ("clipboardReadWrite", "clipboardSanitizedWrite", "pasteClipboard", "insertCompositionText", "isComposing"):
        assert marker in probe_source, f"TextField paste/composition probe contract missing: {marker}"
    assert '.lab-canvas.narrow .lab-file-grid' in css
    assert '.lab-canvas.compact .lab-file-card' in css
    assert '.lab-file-card ::deep .files { display:grid;' in css
    assert '.lab-file-card ::deep .bui-file-select .files { row-gap:.625rem !important;' in css
    assert '.lab-canvas[dir="rtl"] .lab-file-card p { text-align:right; }' in css
    for fixture in ('bluent-421-upload-one.txt', 'bluent-421-upload-two.md', 'bluent-421-upload-three.txt'):
        assert (ROOT/'scripts/quality/fixtures'/fixture).is_file()
    for gate in (
        "eighteenth real FileSelect renders three current public InputFile specimens",
        "FileSelect native multiple from MaxFiles plus Accept hint disabled button and independent initial status",
        "actual native synthetic text attachment updates FileSelect single file and Blazor OnChange",
        "actual two native synthetic uploads bind MaxFiles=2 names into Blazor and render file Cards",
        "FileSelect removal frees exactly one aggregate slot and invokes one ordered removal callback",
        "FileSelect rejects an over-capacity follow-up batch atomically, preserves the old file and emits no selection callbacks",
        "FileSelect accepts the one remaining slot after an atomic rejection and awaits its selected callback",
        "selected file Cards keep >=8px separation, single mode permits replacement and full multi mode disables chooser",
        "real FileSelect native Card remove restores single slot and OnChange empty model",
        "copyable public FileSelect Razor uses MaxFiles not removed Multiple API and real callbacks",
        "RTL 320px compact FileSelect three Cards stack with >=8px separation without overflow",
        "RTL native FileSelect filenames stay logical LTR while right-aligned",
        "queue #444 exposes unfinished FileSelect and real live native upload pilot",
        "queue launches eighteenth FileSelect demo without accepting product #444",
    ):
        assert gate in probe_text, "missing FileSelect real browser gate: "+gate
    assert data["families"][16]["id"] == "range"
    assert data["families"][16]["classification"] == "representative_only"
    assert data["families"][16]["existingDemoRoute"] == "/components/sliders"
    assert set(data["families"][16]["propertiesDemonstrated"]) == {
        "Value", "ValueChanged", "Min", "Max", "ThumbSize"
    }
    range_task = data["families"][16]["taskEvidence"]
    assert range_task["issue"] == 443
    assert range_task["taskBranch"] == "v3/issue-443-range-slider"
    assert range_task["status"] == "dedicated_component_matrix_passed_pending_pr_acceptance"
    assert range_task["focusedRenderer"] == {"testClass": "RangeSliderRenderSemanticsTests", "passed": 14, "failed": 0}
    assert range_task["totalBrowserAssertionsPassed"] == 84 and range_task["browserSignals"] == 0
    assert {(x["browser"], x["renderMode"], x["passed"], x["failed"]) for x in range_task["browserMatrix"]} == {
        ("Chrome", "WebAssembly", 21, 0),
        ("Edge", "WebAssembly", 21, 0),
        ("Chrome", "Production-published InteractiveServer", 21, 0),
        ("Edge", "Production-published InteractiveServer", 21, 0),
    }
    assert data["families"][16]["classification"] == "representative_only"
    assert data["status"] == "pilot_incomplete"
    range_source=(ROOT/"src/Bluent.UI/Components/RangeSliderComponent/RangeSlider.razor.cs").read_text(encoding="utf-8-sig")
    assert "public ValueRange<TValue>? Value" in range_source and "public int? ThumbSize" in range_source
    assert "public EventCallback<ValueRange<TValue>?> ValueChanged" in range_source
    for marker in ('new("range", "RangeSlider"', 'class="lab-range-grid"',
                   'id="lab-range-int"', 'id="lab-range-decimal"',
                   'SelectedRangeRazor', 'private ValueRange<int> _labRangeInt',
                   'private ValueRange<decimal> _labRangeDecimal'):
        assert marker in source, "current public RangeSlider demo missing: "+marker
    assert '.lab-canvas.narrow .lab-range-grid' in css
    assert '.lab-canvas.compact .lab-range-card' in css
    assert '.lab-canvas[dir="rtl"] .lab-range-card p { text-align:right; }' in css
    for gate in (
        "seventeenth actual source RangeSlider renders both public generic two-thumb specimens",
        "RangeSlider true ValueRange int/decimal and public ThumbSize initialize two native thumb geometries",
        "real CDP pointer updates current int ValueRange via RangeSlider ValueChanged in WASM",
        "real CDP pointer updates current decimal ValueRange via RangeSlider ValueChanged in WASM",
        "QA KNOWN GAP #443: InteractiveServer RangeSlider pointer ValueChanged NOT asserted",
        "RangeSlider copyable Razor contains real ValueRange<int>/decimal binding plus Min Max ThumbSize",
        "RTL 320px compact RangeSlider two separate cards keep >=8px gap and both rails inside bounds",
        "RTL RangeSlider English bound range labels remain LTR and right-aligned",
        "queue #443 exposes unfinished RangeSlider product issue with real live lab pilot",
        "queue launches seventeenth RangeSlider lab specimen without completing #443",
    ):
        assert gate in probe_text, "missing RangeSlider real browser gate: "+gate
    assert data["families"][15]["id"] == "slider"
    assert data["families"][15]["classification"] == "representative_only"
    assert data["families"][15]["existingDemoRoute"] == "/components/sliders"
    assert set(data["families"][15]["propertiesDemonstrated"]) == {
        "Value", "ValueChanged", "Min", "Max", "ThumbSize"
    }
    slider_source=(ROOT/"src/Bluent.UI/Components/SliderComponent/Slider.razor.cs").read_text(encoding="utf-8-sig")
    assert "public int? ThumbSize" in slider_source and "public TValue? Min" in slider_source
    for marker in ('new("slider", "Slider"', 'class="lab-slider-grid"', 'id="lab-slider-int"',
                   'id="lab-slider-double"', 'SelectedSliderRazor', 'ThumbSize="28"',
                   'private int _labSliderInt', 'private double _labSliderDouble'):
        assert marker in source, "missing current public Slider demo: "+marker
    assert '.lab-canvas.narrow .lab-slider-grid' in css
    assert '.lab-canvas.compact .lab-slider-card' in css
    assert '.lab-canvas[dir="rtl"] .lab-slider-card p { text-align:right; }' in css
    assert "QA KNOWN GAP #442: InteractiveServer Slider pointer binding not asserted" in probe_text
    assert "if(renderMode==='WebAssembly')" in probe_text
    for gate in ("sixteenth existing Slider renders two real numeric source component specimens",
                 "Slider original int/double bindings and public ThumbSize emit real geometry",
                 "real CDP pointer activation changes generic integer Slider and invokes Blazor ValueChanged",
                 "real CDP pointer activation changes generic double Slider bound value",
                 "copyable Slider public Razor demonstrates typed Min Max ThumbSize and ValueChanged binding",
                 "RTL 320px compact Slider cards have >=8px gap and rails never overflow",
                 "RTL Slider English status remains logical LTR but is right-aligned",
                 "queue #442 retains incomplete Slider issue and offers new live pilot",
                 "queue launches sixteenth real Slider without claiming #442 completion"):
        assert gate in probe_text, "missing actual Slider browser gate: "+gate
    assert data["families"][14]["id"] == "otp"
    assert data["families"][14]["classification"] == "representative_only"
    assert data["families"][14]["existingDemoRoute"] == "/components/otp-fields"
    assert set(data["families"][14]["propertiesDemonstrated"]) == {
        "Value", "ValueChanged", "BindValueEvent", "Length", "Password", "AutoSubmit"
    }
    otp_source=(ROOT/"src/Bluent.UI/Components/OtpFieldComponent/OtpField.razor.cs").read_text(encoding="utf-8-sig")
    for marker in ("public int Length", "public bool Password", "public bool AutoSubmit"):
        assert marker in otp_source
    for marker in ('new("otp", "OtpField"', 'class="lab-otp-grid"', 'id="lab-otp-code"',
                   'id="lab-otp-secret"', 'id="lab-otp-auto"', 'SelectedOtpRazor',
                   'BindValueEvent="oninput" Length="4"', 'Length="6" Password',
                   'Length="3" AutoSubmit'):
        assert marker in source, "current public OtpField pilot missing: "+marker
    assert '.lab-canvas.narrow .lab-otp-grid' in css
    assert '.lab-canvas.compact .lab-otp-card' in css
    assert '.lab-canvas[dir="rtl"] .lab-otp-card p { text-align:right; }' in css
    for marker in ("fifteenth native OtpField scenario renders three genuine JS-backed specimens",
                   "OtpField source Length 4/6/3 Password AutoSubmit and hidden binding match actual runtime DOM",
                   "existing OtpField initializes its real JS interop on all three independent instances",
                   "real native digit input and JS focus advance bind 12 into Blazor Value",
                   "OTP JS automatically advances keyboard focus to the third digit",
                   "complete native three-digit OTP AutoSubmit invokes its actual Blazor form handler once",
                   "OtpField auto-submit has no duplicate submit callback after completion",
                   "copyable OTP Razor shows real Length Password AutoSubmit and oninput binding",
                   "RTL 320px compact OTP cards and all digit inputs stay within column with >=8px gap",
                   "RTL OTP English bound status stays LTR while its card is right-aligned",
                   "queue #441 links unfinished OtpField product issue and 15th pilot",
                   "queue launches actual fifteenth OtpField JS-backed pilot without #441 acceptance"):
        assert marker in probe_text, "OTP real-browser regression gate missing: "+marker
    # #421 can introduce a current-API TextField specimen even while
    # the actual v3 product redesign #432 remains Backlog.
    assert data["families"][13]["id"] == "masked"
    assert data["families"][13]["classification"] == "representative_only"
    assert data["families"][13]["existingDemoRoute"] == "/components/masked-fields"
    assert set(data["families"][13]["propertiesDemonstrated"]) == {
        "Value", "ValueChanged", "Mask", "AsciiDigits", "disabled"
    }
    ms=(ROOT/"src/Bluent.UI/Components/MaskedFieldComponent/MaskedField.razor.cs").read_text(encoding="utf-8-sig")
    assert "public string Mask" in ms and "public bool AsciiDigits" in ms
    for marker in ('new("masked", "MaskedField"', 'class="lab-masked-grid"',
                   'id="lab-mask-code"', 'id="lab-mask-digits"',
                   'id="lab-mask-disabled"', 'AsciiDigits />',
                   'SelectedMaskedRazor'):
        assert marker in source, "Source-backed MaskedField sample missing: "+marker
    assert '.lab-canvas.narrow .lab-masked-grid' in css
    assert '.lab-canvas.compact .lab-masked-card' in css
    assert '.lab-canvas[dir="rtl"] .lab-masked-card p { text-align:right; }' in css
    mask_queue=next(e for e in json.loads(QUEUE.read_text(encoding="utf-8-sig"))["families"]
                    if e["family"]=="MaskedField")
    assert mask_queue["scenarioId"]=="maskedfield-regex-ascii-disabled"
    assert data["families"][12]["id"] == "timefield"
    assert data["families"][12]["classification"] == "representative_only"
    assert data["families"][12]["existingDemoRoute"] == "/components/time-fields"
    assert set(data["families"][12]["propertiesDemonstrated"]) == {
        "Value", "ValueChanged", "Culture", "Seconds", "disabled"
    }
    time_source=(ROOT/"src/Bluent.UI/Components/TimeFieldComponent/TimeField.razor").read_text(encoding="utf-8-sig")
    assert '<MaskedField Mask="@GetMask()"' in time_source
    for marker in ('new("timefield", "TimeField"', 'class="lab-time-grid"',
                   'id="lab-time-basic"', 'id="lab-time-seconds"',
                   'id="lab-time-span"', 'id="lab-time-disabled"',
                   'SelectedTimeFieldRazor','Seconds />'):
        assert marker in source, "Current TimeField real source sample missing: "+marker
    assert '.lab-canvas.narrow .lab-time-grid' in css
    assert '.lab-canvas.compact .lab-time-card' in css
    assert '.lab-canvas[dir="rtl"] .lab-time-card p { text-align:right; }' in css
    time_queue=next(e for e in json.loads(QUEUE.read_text(encoding="utf-8-sig"))["families"]
                    if e["family"]=="TimeField")
    assert time_queue["scenarioId"]=="timefield-timeonly-seconds-timespan-disabled"
    for gate in (
        "thirteenth TimeField renders real existing native masked TimeOnly/TimeSpan inputs",
        "TimeField original TimeOnly minute seconds TimeSpan and disabled mask render",
        "native masked TimeField text edit updates typed TimeOnly Blazor value 9:30 to 9:31",
        "native disabled TimeField input cannot focus and retains independent value",
        "copyable TimeField Razor contains TimeOnly Seconds TimeSpan and disabled current API",
        "RTL 320px TimeField four cards are one real separated non-overflow column",
        "RTL TimeField English time status remains LTR but right aligned",
        "source queue #439 retains TimeField Backlog with runnable live pilot link",
        "source queue launches thirteenth TimeField without completing #439",
    ):
        assert gate in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    assert data["families"][11]["id"] == "datefield"
    assert data["families"][11]["classification"] == "representative_only"
    assert data["families"][11]["existingDemoRoute"] == "/components/date-fields"
    assert set(data["families"][11]["propertiesDemonstrated"]) == {
        "Value", "ValueChanged", "ValueExpression", "EditContext", "Culture",
        "Mode", "DateClass", "Max", "Min", "DisplayCalendar",
        "ParsingErrorMessage", "StartAddon", "EndAddon", "Size",
        "BindValueEvent", "Class", "Style", "AdditionalAttributes", "disabled"
    }
    date_source=(ROOT/"src/Bluent.UI/Components/DateFieldComponent/DateField.razor").read_text(encoding="utf-8-sig")
    assert '<MaskedField Mask="@GetMask()"' in date_source
    for marker in ('new("datefield", "DateField"', 'class="lab-date-grid"',
                   'id="lab-date-day"', 'id="lab-date-month"', 'id="lab-date-only"',
                   'id="lab-date-disabled"', 'Mode="CalendarMode.MonthSelect"',
                   'DisplayCalendar="false"', 'Size="FieldSize.Small"',
                   'Size="FieldSize.Large"', '<StartAddon>',
                   '<span aria-hidden="true">#</span>', 'SelectedDateFieldRazor'):
        assert marker in source, "Current DateField real specimen missing: "+marker
    assert '.lab-canvas.narrow .lab-date-grid' in css
    assert '.lab-canvas.compact .lab-date-card' in css
    assert '.lab-canvas[dir="rtl"] .lab-date-card p { text-align:right; }' in css
    date_queue=next(e for e in json.loads(QUEUE.read_text(encoding="utf-8-sig"))["families"]
                    if e["family"]=="DateField")
    assert date_queue["scenarioId"]=="datefield-day-month-dateonly-disabled"
    for gate in (
        "twelfth DateField renders current real masked day month DateOnly and disabled fields",
        "DateField eight specimen cards render with expected values and disabled state",
        "DateField calendar trigger only appears for enabled day picker sample",
        "DateField day/medium/year samples expose StartAddon and Small/Medium/Large sizes",
        "native date input mask keypress updates actual DateTime Blazor value to 2026/10/19",
        "disabled DateField actual MaskedField input rejects focus and preserves date",
        "DateField copyable Razor has native day MonthSelect DateOnly and disabled samples",
        "RTL 320px DateField eight cards render in one nonoverlapping column with >=8px gap",
        "RTL DateField four English status messages retain LTR direction with right alignment",
        "source queue #438 retains incomplete DateField and offers runnable current pilot",
        "source queue launches twelfth real DateField without completing #438",
    ):
        assert gate in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    assert data["families"][10]["id"] == "selectfield"
    assert data["families"][10]["classification"] == "representative_only"
    assert data["families"][10]["existingDemoRoute"] == "/components/select-fields"
    assert set(data["families"][10]["propertiesDemonstrated"]) == {
        "Value", "ValueChanged", "ChildContent", "disabled"
    }
    sel_source=(ROOT/"src/Bluent.UI/Components/SelectFieldComponent/SelectField.razor").read_text(encoding="utf-8-sig")
    validate_selectfield_source_contract(sel_source)
    for tag in ('new("selectfield", "SelectField"', 'class="lab-select-grid"',
                'id="lab-select-color"', 'id="lab-select-priority"', 'id="lab-select-disabled"',
                'SelectedSelectFieldRazor', 'role="status" lang="en" dir="ltr"'):
        assert tag in source, "11th SelectField source sample absent: "+tag
    assert '.lab-canvas.narrow .lab-select-grid' in css
    assert '.lab-canvas.compact .lab-select-card' in css
    assert '.lab-canvas[dir="rtl"] .lab-select-card p { text-align:right; }' in css
    select_queue=next(e for e in json.loads(QUEUE.read_text(encoding="utf-8-sig"))["families"]
                      if e["family"]=="SelectField")
    assert select_queue["scenarioId"]=="select-field-string-int-native-disabled"
    for gate in (
        "eleventh current SelectField renders real native generic HTML select in Lab",
        "SelectField real string blue int two and native disabled select initial values",
        "native ArrowDown changes SelectField string ValueChanged and Blazor status to Green",
        "native ArrowUp parses generic SelectField int ValueChanged and updates Blazor model",
        "native disabled SelectField rejects focus and preserves selected option",
        "SelectField copyable Razor includes string int selected options and disabled",
        "RTL 320px SelectField cards are one full-width column with >=8px real separation",
        "RTL SelectField English statuses keep LTR punctuation and right alignment",
        "source queue #437 points to incomplete SelectField plus live pilot link",
        "source queue launches 11th real SelectField without claiming #437 Done",
    ):
        assert gate in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    assert data["families"][9]["id"] == "radio"
    assert data["families"][9]["classification"] == "representative_only"
    assert data["families"][9]["existingDemoRoute"] == "/components/radios"
    assert set(data["families"][9]["propertiesDemonstrated"]) == {
        "Value", "ValueChanged", "Label", "Orientation",
        "ItemsLabelPosition", "Radio.Value", "Radio.Label", "disabled"
    }
    src_radio = (ROOT/"src/Bluent.UI/Components/RadioGroupComponent/Radio.razor").read_text(encoding="utf-8-sig")
    src_group = (ROOT/"src/Bluent.UI/Components/RadioGroupComponent/RadioGroup.razor.cs").read_text(encoding="utf-8-sig")
    assert 'type="radio"' in src_radio and "SetValue(TValue value)" in src_group
    for marker in ('new("radio", "RadioGroup"', 'class="lab-radio-grid"',
                   'Id="lab-radio-am"', 'Id="lab-radio-pm"',
                   'Id="lab-radio-high"', 'Id="lab-radio-disabled"',
                   'ItemsLabelPosition="LabelPosition.Before"', 'SelectedRadioRazor'):
        assert marker in source, "RadioGroup current public API sample missing: "+marker
    assert '.lab-canvas.narrow .lab-radio-grid' in css
    assert '.lab-canvas.compact .lab-radio-card' in css
    for label in ("lab-radio-status","lab-radio-vertical-status","lab-radio-restricted-status"):
        assert f'class="{label}" role="status" lang="en" dir="ltr"' in source
    assert '.lab-canvas[dir="rtl"] .lab-radio-card p { text-align:right; }' in css
    assert "RTL Radio English statuses keep LTR punctuation and align right within spaced cards" in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    radio_probe = (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    for selector in ("#lab-radio-pm + .indicator", "#lab-radio-low + .indicator",
                     "#lab-radio-disabled + .indicator"):
        assert selector in radio_probe, f"RadioGroup pointer probe must target the current native indicator: {selector}"
    assert "label.indicator[for=lab-radio-pm]" not in radio_probe, "stale pre-native RadioGroup indicator selector must not return"
    radio_queue=next(e for e in json.loads(QUEUE.read_text(encoding="utf-8-sig"))["families"]
                     if e["family"]=="RadioGroup")
    assert radio_queue["scenarioId"] == "radio-group-choice-orientation-disabled"
    for proof in (
        "tenth RadioGroup and Radio render current native input family",
        "RadioGroup current initial selected vertical label-before and disabled states render",
        "native Space selects Morning radio and changes RadioGroup Blazor string binding",
        "Afternoon real radio indicator has hit-tested native pointer geometry",
        "native indicator pointer selects Afternoon and unchecks Morning in current RadioGroup",
        "vertical RTL-ready radio indicator is a real pointer target",
        "vertical LabelPosition Before radio changes typed group Value with native pointer",
        "disabled real radio refuses native focus and leaves bound group unselected",
        "disabled radio indicator pointer hit-test still targets the real option",
        "native click on disabled radio indicator never updates Blazor group",
        "copyable RadioGroup source has bind Value Orientation LabelPosition and disabled",
        "RTL Radio English statuses keep LTR punctuation and align right within spaced cards",
        "RTL 320px RadioGroup cards have one column and at least 8px real separation",
        "queue #436 correctly retains incomplete RadioGroup and runnable pilot link",
        "queue launches tenth real RadioGroup pilot without completing product issue",
    ):
        assert proof in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    assert data["families"][8]["id"] == "numeric"
    assert data["families"][8]["classification"] == "representative_only"
    assert data["families"][8]["existingDemoRoute"] == "/components/numeric-fields"
    assert set(data["families"][8]["propertiesDemonstrated"]) == {
        "Value", "ValueChanged", "BindValueEvent", "Min", "Max",
        "Format", "OnFocus", "OnBlur", "disabled"
    }
    nf=(ROOT/"src/Bluent.UI/Components/NumericFieldComponent/NumericField.razor.cs").read_text(encoding="utf-8-sig")
    assert all(x in nf for x in ("public TValue? Min", "public TValue? Max",
                              "public string? Format", "public EventCallback OnFocus",
                              "public EventCallback OnBlur"))
    for marker in ('new("numeric", "NumericField"', 'class="lab-numeric-grid"',
                   'id="lab-numeric-live"', 'id="lab-numeric-decimal"',
                   'id="lab-numeric-disabled"', 'SelectedNumericRazor',
                   'OnFocus="NumericFocusedAsync"', 'OnBlur="NumericBlurredAsync"'):
        assert marker in source, "NumericField actual API pilot missing: "+marker
    assert '.lab-canvas.narrow .lab-numeric-grid' in css
    assert '.lab-canvas.compact .lab-numeric-card' in css
    numeric_queue=next(e for e in json.loads(QUEUE.read_text(encoding="utf-8-sig"))["families"]
                       if e["family"]=="NumericField")
    assert numeric_queue["scenarioId"] == "numeric-integer-decimal-bounds-focus-disabled"
    for proof in (
        "ninth NumericField renders existing live generic Blazor numeric input",
        "NumericField integer five decimal formatted and native disabled real inputs render",
        "native focus invokes current NumericField OnFocus exactly once",
        "native NumericField text entry changes integer ValueChanged via Blazor oninput",
        "leaving actual NumericField emits OnBlur exactly once",
        "numeric disabled property rejects focus and preserves its value",
        "NumericField copyable source preserves Min Max Format oninput and focus handlers",
        "RTL 320px NumericField source cards have a real single column and nonzero gaps",
        "source queue #433 points to incomplete NumericField issue and its live demo",
        "source queue launches ninth real NumericField pilot without completing #433",
    ):
        assert proof in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    assert data["families"][7]["id"] == "switch"
    assert data["families"][7]["classification"] == "representative_only"
    assert data["families"][7]["existingDemoRoute"] == "/components/switches"
    assert set(data["families"][7]["propertiesDemonstrated"]) == {
        "Value", "ValueChanged", "Label", "SwitchLabelPosition", "disabled"
    }
    switch_source = (ROOT/"src/Bluent.UI/Components/SwitchComponent/Switch.razor").read_text(encoding="utf-8-sig")
    assert "@inherits BluentInputComponentBase<bool>" in switch_source
    assert 'role="switch"' in switch_source
    assert "UncheckedLabel" not in switch_source
    for x in ('new("switch", "Switch"', 'class="lab-switch-grid"',
              'id="lab-switch-primary"', 'id="lab-switch-before"',
              'id="lab-switch-disabled"', 'LabelPosition="SwitchLabelPosition.Before"',
              'SelectedSwitchRazor'):
        assert x in source, "Source-backed Switch preview missing: "+x
    assert '.lab-canvas.narrow .lab-switch-grid' in css
    assert '.lab-canvas.compact .lab-switch-card' in css
    switch_queue = next(e for e in json.loads(QUEUE.read_text(encoding="utf-8-sig"))["families"]
                        if e["family"] == "Switch")
    assert switch_queue["scenarioId"] == "switch-bool-label-before-disabled"
    for proof in (
        "eighth Switch pilot renders actual Bluent input family through interactive catalog",
        "Switch current native off label-before and disabled true states render",
        "native Space on current Switch toggles true and updates label plus Blazor model",
        "second native Space returns Switch to off without stale label or value",
        "current disabled Switch rejects native focus and remains checked",
        "disabled Switch indicator has native pointer hit-test inside component",
        "hit-tested native pointer cannot toggle disabled public Switch",
        "generated Switch Razor contains two bind Value models before-label and disabled",
        "source queue #435 links incomplete Switch and provides real pilot launch",
        "source queue launches eighth Switch specimen without completing #435",
    ):
        assert proof in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")

    assert data["families"][6]["id"] == "checkbox"
    assert data["families"][6]["classification"] == "representative_only"
    assert data["families"][6]["existingDemoRoute"] == "/components/checkboxes"
    assert set(data["families"][6]["propertiesDemonstrated"]) == {
        "Value", "ValueChanged", "Label", "IndeterminateLabel", "disabled"
    }
    cb_file = ROOT/"src/Bluent.UI/Components/CheckBoxComponent/Checkbox.razor.cs"
    actual_checkbox = cb_file.read_text(encoding="utf-8-sig")
    assert "public string? IndeterminateLabel" in actual_checkbox
    assert "public string? Label" in actual_checkbox
    assert "public void Toggle()" in actual_checkbox
    for x in ('new("checkbox", "Checkbox"', 'class="lab-checkbox-grid"',
              'id="lab-cb-checked"', 'id="lab-cb-nullable"',
              'id="lab-cb-disabled"', 'SelectedCheckboxRazor'):
        assert x in source, "Current Checkbox live specimen missing: "+x
    assert '.lab-canvas.narrow .lab-checkbox-grid' in css
    assert '.lab-canvas.compact .lab-checkbox-card' in css
    checkbox_queue = next(e for e in json.loads(QUEUE.read_text(encoding="utf-8-sig"))["families"]
                          if e["family"] == "Checkbox")
    assert checkbox_queue["scenarioId"] == "checkbox-bool-nullable-disabled"
    for proof in (
        "seventh Checkbox family renders real Bluent checkbox through interactive search",
        "Checkbox real unchecked indeterminate nullable and disabled checked states exist",
        "native Space on real Checkbox toggles bool and updates Blazor binding",
        "native Space changes nullable indeterminate Checkbox to checked bool true",
        "native disabled Checkbox cannot receive keyboard focus or drop its checked state",
        "disabled Checkbox has a real pointer hit target inside its own disabled container",
        "real hit-tested pointer cannot toggle public disabled Checkbox",
        "Checkbox generated Razor contains true bool nullable indeterminate and disabled API",
        "source queue #434 links unfinished Checkbox issue and its actual runnable pilot",
        "source queue launches seventh current Checkbox specimen without falsely completing #434",
    ):
        assert proof in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")

    assert data["families"][5]["id"] == "textfield"
    assert data["families"][5]["existingDemoRoute"] == "/components/text-fields"
    assert data["families"][5]["classification"] == "representative_only"
    actual_tf = (ROOT/"src/Bluent.UI/Components/TextFieldComponent/TextField.razor.cs").read_text(encoding="utf-8-sig")
    base_field = (ROOT/"src/Bluent.UI/Components/BluentFieldComponentBase.cs").read_text(encoding="utf-8-sig")
    assert all(f"public {kind}" in actual_tf for kind in ("int? Rows", "bool ResizeTextarea"))
    assert 'public string BindValueEvent' in base_field
    for expected_gate in (
        "sixth TextField family is a live current Bluent field in filtered catalog",
        "TextField current-API pilot renders input, textarea, disabled/readOnly, transforms, addons, sizes, resize and GainFocus",
        "TextField Bluent Label derives Display name, native label association and required marker from ForExpression",
        "TextField additional native attributes reach the input while Class and Style remain on the wrapper",
        "TextField StartAddon and EndAddon render independently without an opposite slot",
        "TextField action addon is an accessible independent button even when the native input is disabled",
        "TextField default BindValueEvent remains onchange before native change event",
        "TextField default onchange commits ValueChanged on native change event",
        "TextField DigitOnly preserves ASCII, Persian and Arabic-Indic digits and removes other characters",
        "TextField AsciiDigits normalizes Persian and Arabic-Indic numerals to ASCII",
        "TextField ArabicToPersianConversion normalizes Arabic kaf and yeh variants",
        "TextField DigitOnly normalizes a real native Ctrl+V clipboard paste",
        "TextField AsciiDigits normalizes a real native Ctrl+V clipboard paste",
        "TextField caret regression fixture establishes native focus and selection at index 2",
        "TextField native CDP insertion normalizes the mid-string value to 129345",
        "TextField mid-string normalized value commits to the Blazor binding",
        "TextField AsciiDigits restores the native caret to mapped mid-string offset 3",
        "TextField ArabicToPersianConversion normalizes a real native Ctrl+V clipboard paste",
        "TextField DigitOnly plus AsciiDigits keeps only Unicode digits then normalizes them to ASCII on native Ctrl+V",
        "TextField DigitOnly plus ArabicToPersianConversion filters non-digits before Persian-character conversion on native Ctrl+V",
        "TextField AsciiDigits plus ArabicToPersianConversion normalize one real native Ctrl+V clipboard paste",
        "TextField all three transforms preserve legacy order on mixed-script native Ctrl+V paste",
        "TextField all three transforms update the bound value after native mixed-script text entry",
        "TextField v2 DOM-composition simulation: ArabicToPersianConversion normalizes insertCompositionText",

        "TextField native readonly remains focusable/selectable and rejects edits, unlike disabled",
        "TextField inherited InputBase registers in EditContext and displays DataAnnotations invalid state",
        "TextField EditContext clears required DataAnnotations error after valid binding and submit",
        "native Chromium text entry updates TextField oninput ValueChanged Blazor binding",
        "TextField native label focuses current field and disabled input remains unfocusable",
        "sixth TextField copyable Razor includes native states, transforms, addons, sizes, focus and validation",
        "source queue launches sixth real TextField preview from issue 432",
    ):
        assert expected_gate in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    probe = (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    for probe_marker in ("const pasteClipboard=async", "clipboardReadWrite", "TextField DigitOnly normalizes a real native Ctrl+V clipboard paste", "TextField AsciiDigits normalizes a real native Ctrl+V clipboard paste", "TextField ArabicToPersianConversion normalizes a real native Ctrl+V clipboard paste", "TextField DigitOnly plus AsciiDigits keeps only Unicode digits then normalizes them to ASCII on native Ctrl+V", "TextField DigitOnly plus ArabicToPersianConversion filters non-digits before Persian-character conversion on native Ctrl+V", "TextField AsciiDigits plus ArabicToPersianConversion normalize one real native Ctrl+V clipboard paste", "TextField all three transforms preserve legacy order on mixed-script native Ctrl+V paste", "insertCompositionText", "isComposing"):
        assert probe_marker in probe, f"TextField browser probe evidence missing: {probe_marker}"
    assert set(data["families"][5]["propertiesDemonstrated"]) == {
        "Value", "ValueChanged", "BindValueEvent", "Rows", "ResizeTextarea",
        "DigitOnly", "AsciiDigits", "ArabicToPersianConversion",
        "StartAddon", "EndAddon", "Size", "readonly", "disabled", "GainFocus",
        "EditContext", "DataAnnotationsValidator", "ValidationMessage", "Label", "Display",
        "Required", "InputAdditionalAttributes", "Class", "Style", "InteractiveAddon", "Keyboard", "Clipboard", "Paste", "ImeCompositionSimulation", "TransformCombinations", "AllTransformFlagCombinations"
    }
    for marker in ('new("textfield", "TextField"', 'class="lab-textfield-grid"',
                   'id="lab-tf-input"', 'id="lab-tf-notes"', 'id="lab-tf-disabled"',
                   'id="lab-tf-readonly"', 'id="lab-tf-digits-only"', 'id="lab-tf-ascii-digits"',
                   'id="lab-tf-persian-chars"', 'id="lab-tf-digit-ascii"', 'id="lab-tf-digit-persian"', 'id="lab-tf-ascii-persian"', 'id="lab-tf-all-transforms"', 'id="lab-tf-addons"', 'id="lab-tf-large"',
                   'id="lab-tf-resizable"', 'id="lab-tf-gain-focus"', 'id="lab-tf-required"', 'id="lab-tf-validation-form"', 'lab-tf-validation-state', 'DataAnnotationsValidator', 'id="lab-tf-addon-action"', 'id="lab-tf-addon-action-button"', 'ClearLabTextAddonAction', 'OnValidSubmit="OnLabTextFieldValid"', 'GainFocus', 'DigitOnly', 'AsciiDigits', 'ArabicToPersianConversion',
                   '<StartAddon>', '<EndAddon>', 'Size="FieldSize.Small"', 'Size="FieldSize.Large"',
                   'BindValueEvent="oninput"', 'Rows="3"', 'ResizeTextarea="false"', 'ResizeTextarea="true"',
                   'SelectedTextFieldRazor', 'DigitOnly AsciiDigits', 'DigitOnly ArabicToPersianConversion', 'AsciiDigits ArabicToPersianConversion', 'DigitOnly AsciiDigits ArabicToPersianConversion', '52</strong> not yet demonstrated'):
        assert marker in source, "Live current TextField specimen contract missing: " + marker
    assert '.lab-canvas.narrow .lab-textfield-grid' in css
    assert '.lab-canvas.compact .lab-textfield-card' in css
    q = (ROOT/"docs/v3/quality/COMPONENT-LAB-FAMILY-QUEUE.json")
    textfield_queue = next(e for e in json.loads(q.read_text(encoding="utf-8-sig"))["families"]
                           if e["family"] == "TextField")
    assert textfield_queue["scenarioId"] == "textfield-binding-validation-focus-transforms-addons-sizing-native-states-label-attrs-interactive-addon-clipboard-ime-observation-all-transform-combinations"
    assert all(f["classification"]=="representative_only" for f in data["families"])

    assert len({entry["id"] for entry in data["families"]}) == 18
    assert '@page "/component-lab"' in source
    assert 'Href="component-lab"' in menu
    assert '@bind:event="oninput"' in source
    for feature in ('id="lab-direction"', 'id="lab-viewport"', 'id="lab-density"',
                    'id="lab-contrast"', 'dir="@_direction"', 'CopySourceAsync',
                    'role="status"', 'aria-pressed=', 'navigator.clipboard.writeText'):
        assert feature in source, f"pilot control missing: {feature}"
    assert 'global theme' in source, "canvas preview MUST not impersonate real app theme"
    assert "max-width:320px" in css and "prefers-reduced-motion:reduce" in css
    for token in ('id="lab-icon-value"', 'id="lab-icon-variant"',
                  'Enum.GetValues<IconVariant>()', 'Variant="@_iconVariant"',
                  'Class="lab-selected-icon"', 'SelectedIconRazor',
                  'id="lab-label-size"', 'id="lab-label-required"',
                  'Enum.GetValues<LabelSize>()', 'Enum.GetValues<LabelRequiredState>()',
                  'ForExpression="() => LabEmail"', 'Size="@_labelSize"',
                  'Required="@_labelRequired"', 'RequiredSymbol="!"',
                  'id="LabEmail"', '[Required] public string LabEmail',
                  '<Info>', 'Use a work email for contact.', 'SelectedLabelRazor'):
        assert token in source, "missing source-backed Icon/Label pilot: "+token
    assert ".lab-api-controls" in css and ".lab-form-example input:focus" in css
    assert ".lab-form-example input:focus-visible { outline:" not in css, "native illustrative input must use underline focus, not unwanted full ring"

    # Research fixture only: public Color variant belongs to Backlog #429.
    color_fixture=(ROOT/"src/Bluent.UI.Demo.Pages/Pages/Components/ComponentLabColorApps.cs")
    fixture=color_fixture.read_text(encoding="utf-8")
    assert "MIT @fluentui/svg-icons 1.1.344" in fixture
    assert "IconDefinition.FromSvg" in fixture
    assert fixture.count("<linearGradient id=") == 4
    assert "ComponentLabColorApps.Preview" in source
    assert "public IconVariant.Color is proposed in #429, not implemented" in source
    assert "@media (forced-colors: active)" in css
    assert ".lab-color-research ::deep .lab-color-preview-icon" in css
    assert ".lab-color-research ::deep .lab-color-preview-monochrome" in css
    assert "Color" not in (ROOT/"src/Bluent.UI/Icons/IconVariant.cs").read_text(encoding="utf-8")
    for gate in ("genuine MIT Fluent Color SVG renders four scoped gradients; demo explicitly labels API unavailable",
                 "default OS mode displays true Color SVG and hides monochrome fallback",
                 "Chromium emulated forced-colors media hides gradients and shows Filled source",
                 "leaving forced-colors restores exact original Color and hides Filled fallback"):
        assert gate in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8")


    for entry in data["families"]:
        assert entry["classification"] == "representative_only"
        modes=entry["renderModesVerified"]
        assert len(modes)==4, "Chrome/Edge x WASM/Server pilot evidence required"
        assert modes[0].startswith("Chrome/WebAssembly Dev01:")
        assert modes[1].startswith("Edge/WebAssembly Dev01:")
        assert modes[2].startswith("Chrome/Server Dev01:")
        assert modes[3].startswith("Edge/Server Dev01:")
        for i,mode in enumerate(modes):
            if entry["id"] == "badge":
                assert "Badge CDP" in mode, "Do not infer Badge OS/AT acceptance from a pilot"
                continue
            if entry["id"] == "file":
                if i < 2:
                    assert "real native synthetic InputFile single/multiple selection, OnChange and Card remove 228/228 PASS" in mode
                else:
                    assert "published InteractiveServer real synthetic InputFile selection + binding + removal 224/224 PASS" in mode
                continue
            if entry["id"] == "range":
                if i < 2:
                    assert "217/217 PASS including CDP pointer updates ValueRange<int> and ValueRange<decimal>" in mode
                else:
                    assert "213/213 PASS for rendering" in mode
                    assert "pointer binding deliberately NOT asserted" in mode
                continue
            if entry["id"] == "slider":
                if i < 2:
                    assert "real 208/208 PASS incl Slider CDP pointer ValueChanged" in mode
                else:
                    assert "206/206 PASS render/layout only" in mode
                    assert "pointer mutation not verified" in mode
                continue
            if entry["id"] == "otp":
                assert "real 199/199 Chrome DevTools Protocol assertions PASS including OTP" in mode
                continue
            if entry["id"] in ("textfield","checkbox","switch","numeric","radio","selectfield","datefield","timefield","masked"):
                expected_mode = (f"full shared Component Lab {278 if i < 2 else 275}/{278 if i < 2 else 275}" if entry["id"] == "textfield" else "Checkbox native Blazor browser" if entry["id"] == "checkbox" else "Switch native Blazor browser" if entry["id"] == "switch" else "NumericField native Blazor browser" if entry["id"] == "numeric" else "RadioGroup native Blazor browser" if entry["id"] == "radio" else "SelectField native Blazor browser" if entry["id"] == "selectfield" else "DateField native Blazor browser" if entry["id"] == "datefield" else "TimeField native Blazor browser" if entry["id"] == "timefield" else "real native source browser 187/187 PASS incl #440 MaskedField")
                assert expected_mode in mode
                continue
            assert "shared browser smoke 27/27" in mode
            if entry["id"] in ("button", "icon"):
                assert "interactive controls observed" in mode
            else:
                assert "native rendered markup observed" in mode
        assert entry["source"] == str(LAB.relative_to(ROOT)).replace("\\", "/")
        assert entry["labRoute"] == "/component-lab"
        demo_file = {"textfield": "TextFields.razor", "checkbox": "Checkboxes.razor", "switch": "Switches.razor", "numeric": "NumericFields.razor", "radio": "Radios.razor", "selectfield": "SelectFields.razor", "datefield": "DateFields.razor", "timefield": "TimeFields.razor", "masked": "MaskedFields.razor", "otp": "OtpFields.razor", "slider": "Sliders.razor", "range": "Sliders.razor", "file": "FileSelects.razor"}.get(entry["id"],entry["family"]+"s.razor")
        demo_path = ROOT / "src/Bluent.UI.Demo.Pages/Pages/Components" / demo_file
        assert demo_path.exists(), f"missing referenced demo: {demo_path}"
        assert f'@page "{entry["existingDemoRoute"]}"' in demo_path.read_text(encoding="utf-8-sig")
        assert f'new("{entry["id"]}", "{entry["family"]}"' in source
        assert entry["scenarioId"] and entry["propertiesDemonstrated"] and entry["remaining"]
    # Real existing-API Button enum selectors and synchronized Razor source.
    for token in ('id="lab-button-appearance"', 'id="lab-button-size"',
                  'id="lab-button-shape"', 'Enum.GetValues<ButtonAppearance>()',
                  'Enum.GetValues<ButtonSize>()', 'Enum.GetValues<ButtonShape>()',
                  'Appearance="@_buttonAppearance"', 'Size="@_buttonSize"',
                  'Shape="@_buttonShape"', 'ActiveRazor',
                  'Toggled="@_buttonToggled"', 'ToggledChanged="ButtonToggledAsync"',
                  'Href="getting-started"', 'class="lab-click-status"',
                  'class="lab-toggle-status"', 'private Task ButtonToggledAsync(bool toggled)',
                  'SecondaryText="Recent activity"', 'Compact="true"',
                  'BadgeHorizontalPosition="HorizontalSides.End"',
                  'BadgeVerticalPosition="VerticalSides.Bottom"',
                  'ShowDropdownIndicator="true"', 'DropdownPlacement="Placement.BottomEnd"',
                  'MenuItem Title="Export report"', 'MenuItem Title="Share summary"',
                  'class="lab-menu-status"', 'private Task ChooseExportAsync()',
                  'private Task ChooseShareAsync()'):
        assert token in source, f"Button runtime explorer/source missing: {token}"
    assert all(x in data["families"][0]["propertiesDemonstrated"]
               for x in ("Appearance", "Size", "Shape", "Toggled", "ToggledChanged", "Href",
                         "SecondaryText", "Compact", "Badge", "BadgeHorizontalPosition",
                         "BadgeVerticalPosition", "Dropdown", "ShowDropdownIndicator",
                         "DropdownPlacement"))
    assert set(data["families"][4]["propertiesDemonstrated"]) == {
        "Appearance", "Size", "Shape", "Color", "Icon", "Text", "DropShadow", "AnimateShadow"
    }
    badge_source = (ROOT/"src/Bluent.UI/Components/BadgeComponent/Badge.razor.cs").read_text(encoding="utf-8-sig")
    badge_parameters = set(re.findall(
        r"\[Parameter\]\s+public\s+[^\r\n{]+?\s+(\w+)\s*\{\s*get\s*;",
        badge_source))
    badge_represented = set(data["families"][4]["propertiesDemonstrated"])
    assert len(badge_parameters) == 8 and badge_parameters == badge_represented, (
        "Badge source public parameter drift: "
        +str({"missing": sorted(badge_parameters-badge_represented),
              "stale": sorted(badge_represented-badge_parameters)}))
    assert len(data["families"][0]["propertiesDemonstrated"])==21, "20 of 20 native [Parameter] names plus disabled additional attribute"
    # Fail closed if the REAL exported Button API changes. Do not freeze a
    # misleading "20/20" count based solely on the ledger's own entries.
    actual_button = (ROOT/"src/Bluent.UI/Components/ButtonComponent/Button.razor.cs").read_text(encoding="utf-8-sig")
    actual_parameters = set(re.findall(
        r"\[Parameter\]\s+public\s+[^\r\n{]+?\s+(\w+)\s*\{\s*get\s*;",
        actual_button))
    represented = set(data["families"][0]["propertiesDemonstrated"])-{"disabled"}
    assert len(actual_parameters)==20 and represented==actual_parameters, (
        "Declared public Button parameters drifted from representative Lab scenarios: "
        +str({"missing":sorted(actual_parameters-represented),
              "stale":sorted(represented-actual_parameters)}))

    for proof in ("live Button explorer uses source-backed default enum values",
                  "real Bluent Button responds to dynamic Danger/Large/Square parameters",
                  "generated Razor example matches all three selected Button values",
                  "public Toggled Button starts untoggled with zero EventCallback notifications",
                  "native keyboard Enter sets public Toggled state and invokes ToggledChanged once",
                  "native second Enter reverts Toggled state with exactly second callback",
                  "public Button Href renders native anchor with a real destination",
                  "copyable source reflects existing Button toggle callback and Href contracts",
                  "native Button Compact Compound Badge and end/bottom positions render",
                  "existing Dropdown Button exposes native focusable indicator trigger",
                  "native keyboard Enter opens actual Dropdown MenuList with two choices",
                  "real Export report menu click invokes exactly one Blazor callback",
                  "real Share summary menu click invokes exactly a second callback",
                  "copyable Razor includes badge/menu source and backing event handlers"):
        assert proof in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8")
    # The public Split Button combines an independent OnClick with Dropdown.
    # A demo is useful for #428 work, but is NOT full native AT approval.
    for needle in ('class="lab-advanced-group lab-split-action"', 'Text="Send now"',
                   'OnClick="ChooseSplitPrimaryAsync"',
                   'MenuItem Title="Schedule send" OnClick="ChooseSplitScheduleAsync"',
                   'private Task ChooseSplitPrimaryAsync()',
                   'private Task ChooseSplitScheduleAsync()'):
        assert needle in source, "existing Split Button live sample missing: "+needle
    for label in (
        "actual current public Split Button mounts independent primary and disclosure buttons",
        "native Enter on Split primary invokes only primary callback once",
        "native Enter on Split secondary opens Dropdown without primary callback",
        "real Split menu pointer action invokes only scheduled callback once",
        "copyable existing Split Button Razor includes both real event handlers",
    ):
        assert label in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(
            encoding="utf-8-sig"
        ), "missing Split Button runtime browser gate: "+label
    # Existing Split Button native-disabled state must be a real Blazor
    # specimen, not an image, and never be reported as v3 AT acceptance.
    for literal in ('class="lab-advanced-group lab-split-disabled"',
                    'Text="Send disabled"',
                    'MenuItem Title="Schedule disabled" OnClick="ChooseSplitScheduleAsync"'):
        assert literal in source, "Missing disabled Split Button specimen: "+literal
    for label in (
        "existing disabled Split Button disables both native primary and disclosure",
        "native Enter cannot focus or activate disabled Split primary",
        "native Enter cannot focus or open disabled Split disclosure",
        "pointer clicks within both disabled Split button bounds remain inert",
        "copyable disabled Split Razor passes native disabled attribute to both actions",
    ):
        assert label in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(
            encoding="utf-8-sig"
        ), "Missing disabled Split native browser guard: "+label
    # All four advanced cards must live inside one responsive CSS Grid.
    # This protects spacing in both RTL 320px preview and desktop.
    start = source.index('class="lab-advanced-actions"')
    end = source.index('class="lab-orientation-examples"', start)
    assert source[start:end].count('class="lab-advanced-group') == 4
    css = (ROOT/"src/Bluent.UI.Demo.Pages/Pages/Components/ComponentLab.razor.css").read_text(encoding="utf-8-sig")
    assert '.lab-advanced-actions { display:grid;' in css
    assert 'gap:.75rem;' in css
    assert '.lab-canvas.narrow .lab-advanced-actions { grid-template-columns:minmax(0,1fr); }' in css
    assert '.lab-canvas.narrow .lab-orientation-examples,' in css
    assert '.lab-canvas.narrow .lab-api-controls { grid-template-columns:minmax(0,1fr); }' in css
    assert 'RTL 320px preview Orientation and Rotated cards stack without overlap' in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    assert 'RTL 320px Icon API controls are one full-width column with visible gap' in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    assert '.lab-canvas.compact :is(.lab-advanced-actions,.lab-orientation-examples,.lab-api-controls) { gap:.5rem; }' in css
    assert '.lab-canvas.compact :is(.lab-advanced-group,.lab-orientation-group) { gap:.375rem; padding:.625rem; }' in css
    assert '.lab-canvas.compact .lab-api-demo { gap:.5rem; padding:.625rem; }' in css
    for name in (
        'RTL 320px compact density reduces advanced and Orientation card spacing without touching',
        'returning to default density restores full 12px advanced and Orientation gutters',
        'compact RTL 320px Icon API controls keep an 8px gutter with reduced padding',
    ):
        assert name in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    for label in (
        'desktop advanced Button cards have clear grid row and column spacing',
        'RTL narrow preview advanced Button cards retain visible vertical spacing',
    ):
        assert label in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig"), "missing actual browser card-spacing regression: "+label
    # In RTL samples, keep English specimen text LTR for punctuation,
    # while aligning labels with the canvas RTL edge.
    for cls in ('lab-advanced-label','lab-menu-status',
                'lab-split-status','lab-split-disabled-help'):
        assert f'class="{cls}" dir="ltr" lang="en"' in source
    assert '.lab-canvas[dir="rtl"] .lab-advanced-group > :is(' in css
    for label in (
        'RTL advanced specimen English captions retain LTR punctuation and right alignment',
        'LTR advanced specimen captions keep natural left text alignment',
    ):
        assert label in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    # Actual Chrome/Edge launch must fail closed. Cold Windows CI may need
    # >20s to start the CDP debug server when 8 parallel jobs compete.
    browser_probe=(ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8")
    assert "'DevToolsActivePort'" in browser_probe and "},60000);" in browser_probe
    assert "if(!tab)throw Error('Missing temporary Chrome page')" in browser_probe
    # Real existing Button API final four parameter-name specimens.
    for label in ("TextClass", "Icon", "Rotated", "Orientation"):
        assert label in data["families"][0]["propertiesDemonstrated"], label
    for needle in ('id="lab-button-vertical"', 'id="lab-button-rotated"',
                   'TextClass="lab-custom-button-text"', 'Icon="@FluentIcons.Settings"',
                   'Icon="@FluentIcons.Search"', 'Orientation="Orientation.Vertical"',
                   'Rotated="true"', 'class="lab-orientation-examples"'):
        assert needle in source, "Missing native Button API specimen: "+needle
    for needle in ("real Bluent Button", "native Tab"):
        assert needle in (ROOT/"scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8")
    for needle in (".lab-orientation-examples", ".lab-custom-button-text"):
        assert needle in css

    generated=(ROOT/"src/Bluent.UI.Demo.Pages/Pages/Components/ComponentLabFamilyQueue.g.cs")
    assert generated.is_file() and generated.read_text(encoding="utf-8-sig")==generated_ui_queue()
    assert "#nullable enable" in generated.read_text(encoding="utf-8")
    for token in ("Component implementation queue", 'id="lab-queue-search"',
                  "ComponentLabFamilyQueue.All.Where", "Live pilot · incomplete",
                  "Queued · no lab scenario", "https://github.com/vrassouli/Bluent/issues/"):
        assert token in source, token
    assert ".lab-queue-row" in css and ".lab-queue-list" in css
    queue = json.loads(QUEUE.read_text(encoding="utf-8"))
    assert queue == expected_full_queue(), "66-family queue must match canonical #494 census"
    assert queue["familyCount"] == 66 and queue["familiesWithRepresentativeLabScenario"] == 18
    assert queue["familiesWithRealBrowserSpecimen"] == 16
    assert queue["apiCoverageComplete"] is False
    assert [item["issue"] for item in queue["families"]] == list(range(428, 494))
    assert not any(item["completeDemoAcceptance"] or item["componentDesignAccepted"] or
                   item["browserMatrixAccepted"] or item["apiPropertiesEventsMapped"]
                   for item in queue["families"])
    for item in queue["families"]:
        assert all((ROOT / f).is_file() for f in item["candidateSourceFiles"])
        assert all((ROOT / f).is_file() for f in item["existingDocumentationFiles"])
        assert all((ROOT / f).is_file() for f in item["existingConsumerExampleFiles"])
    probe=(ROOT / "scripts/quality/probe_v3_component_lab.mjs").read_text(encoding="utf-8-sig")
    for literal in ("Badge real source component renders default Filled Medium Circular Brand and no icon/shadow",
                    "Badge actual Appearance Size Shape Color Text parameters rebind source CSS and content",
                    "Badge Icon DropShadow AnimateShadow are real live rendered public parameters",
                    "Badge copyable Razor contains all eight actual public parameter names and live enum values",
                    "Badge AnimateShadow without DropShadow does not emit animated shadow class",
                    "for(const family of ['Label','Link'])",
                    "native accessible markup",
                    "markup.tag==='label'",
                    "markup.tag==='a'",
                    "mobile 320px viewport has no unintended horizontal document clipping",
                    "canonical 66 candidate rows include eighteen incomplete real lab pilots",
                    "issue 432 search finds current TextField pilot without claiming completion",
                    "source queue opens actual previously tested Button specimen",
                    "full 66-family queue reflows without document overflow at 320px"):
        assert literal in probe, f"real-browser probe regression: {literal}"
    flow=(ROOT/".github/workflows/v3-component-lab.yml").read_text(encoding="utf-8-sig")
    owner=(ROOT/"scripts/quality/run_v3_component_lab.ps1").read_text(encoding="utf-8-sig")
    assert "browser: [Chrome, Edge]" in flow
    assert "matrix.browser" in flow and "msedge.exe" in flow
    # Per-run prefix prevents concurrent QA owners from cross-killing.
    for marker in ('$qaRunId = [guid]::NewGuid().ToString("N")',
                   '$profilePrefix = "bluent-v3-421-lab-$qaRunId-"',
                   '$env:BLUENT_V3_LAB_PROFILE_PREFIX = $profilePrefix',
                   'TcpListener]::new([Net.IPAddress]::Loopback, 0)',
                   '$_.CommandLine.Contains($profilePrefix)',
                   '-Filter "$profilePrefix*"',
                   '"bluent-v3-421-$qaRunId-stdout.log"'):
        assert marker in owner, f"missing per-run ownership isolation: {marker}"
    assert 'http://127.0.0.1:5280' not in owner
    assert 'http://127.0.0.1:5279' not in owner
    assert 'process.env.BLUENT_V3_LAB_PROFILE_PREFIX' in probe
    assert 'Unsafe QA-owned Chromium profile prefix' in probe
    for cleanup_guard in (
        "for($attempt = 0; $attempt -lt 20; $attempt++)",
        "Start-Sleep -Milliseconds 250",
        "QA owned Chromium cleanup incomplete:",
    ):
        assert cleanup_guard in owner, f"browser teardown must remain bounded and fail closed: {cleanup_guard}"
    assert owner.count("Name='chrome.exe' OR Name='msedge.exe'")==2
    assert "remaining=$($remaining.Count)" in owner
    assert "browserName=/msedge/i.test(chrome)?'Edge':'Chrome';" in probe
    # Actual published Server pilot verified; not full component acceptance.
    server=(ROOT/"src/Bluent.UI.Demo.SSR/Components/Pages/ComponentLabServerProbe.razor").read_text(encoding="utf-8-sig")
    notes=(ROOT/"docs/v3/quality/COMPONENT-LAB-RENDER-MODES.md").read_text(encoding="utf-8-sig")
    assert '@rendermode InteractiveServer' in server and '<ComponentLab />' in server
    assert '<Containers />' in server, "InteractiveServer Lab must host Popover/Tooltip in the same interactive render boundary"
    assert 'data-lab-interactive=' in source and 'OnAfterRenderAsync' in source
    assert 'BLUENT_V3_LAB_MODE' in probe and "renderMode==='Server'" in probe
    assert "const fullQueueTimeout=renderMode==='Server'?30000:12000;" in probe, 'restoring all 66 queue rows needs a bounded Server-aware render timeout'
    assert 'Timed out restoring the full 66-family queue in' in probe, 'queue reset timeout must retain state diagnostics'
    assert '[ValidateSet("WebAssembly", "Server")]' in owner
    assert '-Mode Server' in notes and '## Verified pilot: InteractiveServer' in notes
    assert all("Server" in entry["renderModesVerified"][i] for entry in data["families"] for i in (2,3))
    assert "-WorkingDirectory $hostDirectory" in owner
    assert "dotnet build $project --configuration $config --no-restore" in owner,         "WASM runner must rebuild current Razor fixtures, never serve stale Debug binaries"
    assert owner.index("dotnet build $project --configuration") < owner.index("Start-Process dotnet"),         "WASM QA build must precede host process startup"

    assert "framework JavaScript and stylesheet requests have no HTTP failures" in probe
    assert "browser reports no unhandled JavaScript exceptions" in probe
    # After 320px compact/RTL emulation the visual viewport and a nested
    # scrolling ancestor can disagree. Do not bring back window-only
    # scrolling or skip actual native hit-testing when Chrome CI is cold.
    for marker in ("Emulation.clearDeviceMetricsOverride",
                   "innerWidth>=700",
                   "e.scrollHeight>e.clientHeight+2",
                   "e.scrollTop+=y-h/2",
                   "document.elementFromPoint(x,y)",
                   "Copy source target cannot be safely clicked"):
        assert marker in probe, f"missing strict nested scroller/copy-source gate: {marker}"
    for behavior in ("real pointer activation completes Razor Copy source interop",
                     "enabled Bluent Button receives native keyboard focus",
                     "real Enter key activates native Bluent Button exactly once",
                     "disabled Bluent Button cannot receive native focus"):
        assert behavior in probe, f"missing real-browser interaction gate: {behavior}"
    for required_gate in (
        "native Icon Regular default renders a real library source element",
        "public Icon Value dynamically swaps actual CSS or SVG source",
        "public Icon Variant Filled changes actual source class or vector path",
        "Icon copyable Razor tracks current source-owned Value and Variant",
        "official Color SVG and Filled fallback are decorative aria-hidden and never native tab stops",
        "actual Chromium accessibility tree ignores the visible decorative Color SVG",
        "native keyboard Tab bypasses both decorative Icon variants",
        "visible Filled high-contrast fallback remains decorative with readable adjacent label",
        "Label ForExpression binds native input and detects DataAnnotations Required",
        "native pointer activation of Label focuses its exact form input",
        "Label public Size and NotRequired update actual CSS + no symbol",
        "explicit Label Required restores configured symbol",
        "Label copyable Razor includes actual ForExpression Size Required and model annotation",
        "Label public Info renders a focusable native Popover trigger",
        "native keyboard Enter opens actual Label Info Popover content",
        "Label copyable Razor includes nested Info content",
        "dedicated Icon showcase route hydrates in ",
        "dedicated Icon showcase establishes a live InteractiveServer circuit",
        "Network.webSocketHandshakeResponseReceived",
        "showcase covers CSS, trusted SVG and image roots with native accessible intent",
        "showcase size binding updates the inherited 1em viewport to 40px",
        "showcase variant binding switches the real CSS font glyph to Filled",
        "showcase proves Filled-to-Regular fallback without synthetic glyph",
        "showcase caller Style overrides the 1em default viewport",
        "showcase keeps parent Button action name separate from its decorative Icon",
        "dedicated Icon showcase has no horizontal overflow at 390px",
    ):
        assert required_gate in probe, "missing real browser Icon/Label contract: "+required_gate
    icon_image_wait = probe.index("const iconImageSettled=await poll")
    icon_source_snapshot = probe.index("const iconSourceRoots=await js")
    assert icon_image_wait < icon_source_snapshot
    assert "img.complete" in probe[icon_image_wait:icon_source_snapshot]
    # The prototype Color SVG and monochrome HCM alternate are both purely
    # decorative; the real Icon title is adjacent text, not duplicate icon names.
    assert 'Class="lab-color-preview-icon" aria-hidden="true"' in source
    assert 'Class="lab-color-preview-monochrome" aria-hidden="true"' in source
    assert "browser-lab-pilot:" in flow and "mode: [WebAssembly, Server]" in flow
    # #552: Validate the schema-v2 retrospective audit as a separate evidence ledger.
    # Its bounded dispositions must remain independent of representative Component Lab pilots.
    retro_path = ROOT / "docs/v3/quality/FLUENT-PARITY-RETRO-AUDIT.json"
    retro_doc = ROOT / "docs/v3/quality/FLUENT-PARITY-RETRO-AUDIT.md"
    retro = json.loads(retro_path.read_text(encoding="utf-8"))
    retro_doc_text = retro_doc.read_text(encoding="utf-8")
    live_queue = json.loads(QUEUE.read_text(encoding="utf-8"))["families"]
    validate_fluent_parity_retro_audit(retro, data["families"][:18], live_queue, retro_doc_text)
    print("Fluent 2 RETRO PLAN PASS: 18/18 original pilot families issue-mapped; "
          "parity approvals remain independent of Component Lab runtime checks")
    print("Component Lab family QUEUE PASS: 66/66 source-mapped, 18 live pilot specimens, ZERO complete components")
    print("Component Lab PILOT contract PASS: 18/18 source-linked families; NOT exhaustive acceptance")
    print("Component Lab platform gate PASS: PR #551 merged; 4 browser cells green; design review pending")
    return 0


if __name__ == "__main__":
    raise SystemExit(check())
