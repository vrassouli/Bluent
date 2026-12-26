from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import audit_v3_component_demos as audit


class ComponentDemoAuditTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.ledger, cls.errors = audit.build()

    def test_inventory_routes_each_public_candidate_or_records_exception(self) -> None:
        public = [row for row in self.ledger["families"] if row["classification"] == "public-candidate"]
        self.assertEqual(len(public), 107)
        self.assertFalse(self.errors)
        self.assertEqual(self.ledger["counts"]["missing"], 0)
        self.assertEqual(self.ledger["counts"]["routeTagMissing"], 0)
        statuses = self.ledger["counts"]["publicStatuses"]
        self.assertEqual(statuses.get("dedicated-route-direct-api-verified"), 103)
        self.assertEqual(statuses.get("dedicated-route-api-partial", 0), 0)
        self.assertEqual(statuses.get("owner-composed-context-verified"), 4)
        self.assertEqual(statuses.get("exception-review-required", 0), 0)
        self.assertEqual(self.ledger["counts"]["publicOwnerComposedContextVerified"], 4)

    def test_directory_summary_separates_direct_and_inherited_api_counts(self) -> None:
        accordion = next(row for row in self.ledger["families"] if row["markupName"] == "Accordion")
        self.assertEqual(accordion["directApiParameterCount"], 3)
        self.assertEqual(accordion["inheritedApiParameterCount"], 8)
        catalog = audit.catalog_source(self.ledger)
        self.assertIn('"3 direct / 8 inherited · 0 callbacks"', catalog)
        self.assertNotIn('"11 params · 0 callbacks"', catalog)

    def test_browser_probe_checks_visible_direct_and_inherited_summary(self) -> None:
        probe = (audit.ROOT / "scripts/quality/probe_v3_component_demos.mjs").read_text(encoding="utf-8")
        self.assertIn("Component Directory separates direct and inherited API counts", probe)
        self.assertIn("accordionSummary === '3 direct / 8 inherited · 0 callbacks'", probe)

    def test_directory_shows_public_consumer_surfaces_for_approved_compositions(self) -> None:
        catalog = audit.catalog_source(self.ledger)
        self.assertIn('"Consumer surface · IDialogService"', catalog)
        self.assertIn('"Consumer surface · IToastService"', catalog)
        self.assertIn('"Consumer surface · One Containers host per interactive DI scope"', catalog)
        self.assertIn('"Consumer surface · MdiTabList / MDI workspace"', catalog)
        component = (audit.ROOT / "src/Bluent.UI.Demo.Pages/Pages/Components/ComponentDirectory.razor").read_text(encoding="utf-8")
        self.assertIn('API coverage / consumer surface', component)

    def test_browser_probe_checks_visible_owner_composition_contracts(self) -> None:
        probe = (audit.ROOT / "scripts/quality/probe_v3_component_demos.mjs").read_text(encoding="utf-8")
        self.assertIn("Dialog directory entry shows its public service consumer API", probe)
        self.assertIn("MdiTab directory entry shows its public parent composition", probe)
        self.assertIn("Consumer surface · IDialogService", probe)
        self.assertIn("Consumer surface · MdiTabList / MDI workspace", probe)


    def test_browser_probe_checks_mobile_directory_reflow_without_overflow(self) -> None:
        probe = (audit.ROOT / "scripts/quality/probe_v3_component_demos.mjs").read_text(encoding="utf-8")
        self.assertIn("Component Directory reflows at 320px without horizontal overflow", probe)
        self.assertIn("width: 320, height: 900", probe)
        self.assertIn("mobileDirectory.horizontalOverflow", probe)

    def test_source_hash_is_independent_of_windows_and_unix_line_endings(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            root = Path(temp_dir)
            lf = root / "lf.razor"
            crlf = root / "crlf.razor"
            lf.write_bytes(b"@page \"/sample\"\n<div>Sample</div>\n")
            crlf.write_bytes(b"@page \"/sample\"\r\n<div>Sample</div>\r\n")
            self.assertEqual(audit.sha(lf), audit.sha(crlf))

    def test_directory_route_map_has_no_duplicates_or_broken_nav_links(self) -> None:
        self.assertEqual(self.ledger["routeAudit"]["duplicateRoutes"], {})
        self.assertEqual(self.ledger["routeAudit"]["brokenNavigationLinks"], [])

    def test_18_pilot_and_66_family_queue_remain_distinct_from_public_inventory(self) -> None:
        self.assertEqual(self.ledger["pilotCount"], 18)
        self.assertEqual(self.ledger["pilotFamilyQueueCount"], 66)
        self.assertEqual(self.ledger["counts"]["publicCandidates"], 107)
        self.assertEqual(self.ledger["pilotAcceptanceStatus"], "pilot_incomplete")
        self.assertEqual(self.ledger["decision"], "incomplete_not_accepted")

    def test_deprecated_avatar_alias_is_recorded_but_not_required_as_new_demo_usage(self) -> None:
        avatar = next(row for row in self.ledger["families"] if row["markupName"] == "Avatar")
        self.assertIn("InitialsSeperator", avatar["directApiParameters"])
        self.assertEqual(avatar["deprecatedDirectParameters"], ["InitialsSeperator"])
        self.assertNotIn("InitialsSeperator", avatar["undemonstratedDirectParameters"])
        self.assertEqual(avatar["status"], "dedicated-route-direct-api-verified")

    def test_inherited_datalist_callback_is_present_in_live_sample(self) -> None:
        datalist = next(row for row in self.ledger["families"] if row["markupName"] == "DataList")
        self.assertIn("SelectedItemsChanged", datalist["eventParameters"])
        self.assertIn("SelectedItemsChanged", datalist["demonstratedParameters"])
        self.assertEqual(datalist["undemonstratedEventParameters"], [])

    def test_diagram_inherited_selection_callback_is_present_in_live_sample(self) -> None:
        diagram = next(row for row in self.ledger["families"] if row["markupName"] == "Diagram")
        self.assertIn("OnSelectionChanged", diagram["eventParameters"])
        self.assertIn("OnSelectionChanged", diagram["demonstratedParameters"])
        self.assertEqual(diagram["undemonstratedEventParameters"], [])

    def test_quote_aware_parser_does_not_stop_inside_lambda_expression(self) -> None:
        markup = '<DataGridColumn Field="row => row.DisplayName" Width="180" />'
        tags = audit.component_open_tags(markup, "DataGridColumn")
        self.assertEqual(len(tags), 1)
        self.assertIn('row => row.DisplayName', tags[0])

    def test_bind_syntax_expands_to_value_change_and_expression_contract(self) -> None:
        used, found = audit.component_usage(
            '<TextField @bind-Value="Model.Name" />',
            "TextField",
            ["Value", "ValueChanged", "ValueExpression"],
        )
        self.assertTrue(found)
        self.assertEqual(set(used), {"Value", "ValueChanged", "ValueExpression"})

    def test_boolean_attributes_count_as_api_usage(self) -> None:
        used, found = audit.component_usage(
            '<Wizard AllowPrevious="false" DisplayStepTitles SubmitWhenDone />',
            "Wizard",
            ["AllowPrevious", "DisplayStepTitles", "SubmitWhenDone"],
        )
        self.assertTrue(found)
        self.assertEqual(set(used), {"AllowPrevious", "DisplayStepTitles", "SubmitWhenDone"})

    def test_named_render_fragment_slots_count_as_api_usage(self) -> None:
        markup = '<Label Text="Billing"><Info><p>Help</p></Info></Label>'
        used, found = audit.component_usage(markup, "Label", ["Text", "Info"])
        self.assertTrue(found)
        self.assertEqual(set(used), {"Text", "Info"})

    def test_missing_component_markup_is_not_accepted(self) -> None:
        used, found = audit.component_usage('<p>Not the requested control</p>', "DataGrid", ["Items"])
        self.assertFalse(found)
        self.assertEqual(used, [])

    def test_duplicate_route_injection_fails_the_audit(self) -> None:
        routes, _, by_stem = audit.find_routes()
        duplicate = {"/components/duplicate-fixture": ["One.razor", "Two.razor"]}
        with patch.object(audit, "find_routes", return_value=(routes, duplicate, by_stem)):
            _, errors = audit.build()
        self.assertTrue(any("duplicate Razor routes" in error for error in errors))

    def test_broken_navigation_injection_fails_the_audit(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            side = Path(temp_dir) / "Side.razor"
            side.write_text('<NavLink Href="components/does-not-exist">Broken</NavLink>', encoding="utf-8")
            with patch.object(audit, "SIDE", side):
                _, errors = audit.build()
        self.assertTrue(any("broken Component navigation links" in error for error in errors))

    def test_missing_source_in_injected_inventory_fails_the_audit(self) -> None:
        inventory = json.loads(audit.INV.read_text(encoding="utf-8"))
        inventory["components"][0]["source"] = "src/Definitely.Missing/Component.razor"
        with tempfile.TemporaryDirectory() as temp_dir:
            path = Path(temp_dir) / "inventory.json"
            path.write_text(json.dumps(inventory), encoding="utf-8")
            with patch.object(audit, "INV", path):
                _, errors = audit.build()
        self.assertTrue(any("source file missing" in error for error in errors))

    def test_approved_composition_requires_complete_owner_disposition(self) -> None:
        overrides = json.loads(audit.OVERRIDES.read_text(encoding="utf-8"))
        overrides["exceptions"]["492"]["consumerEntryPoint"] = ""
        with tempfile.TemporaryDirectory() as temp_dir:
            path = Path(temp_dir) / "overrides.json"
            path.write_text(json.dumps(overrides), encoding="utf-8")
            with patch.object(audit, "OVERRIDES", path):
                _, errors = audit.build()
        self.assertTrue(any("approved architecture pattern has incomplete owner approval" in error for error in errors))

    def test_four_public_compositions_reflect_explicit_owner_approval(self) -> None:
        approved = [row for row in self.ledger["families"] if row["classification"] == "public-candidate" and row["status"] == "owner-composed-context-verified"]
        self.assertEqual({row["componentIssue"] for row in approved}, {459, 470, 492, 544})
        self.assertEqual(len(approved), 4)
        for row in approved:
            approval = row["exception"]["approval"]
            self.assertEqual(row["exception"]["disposition"], "approved_architecture_pattern")
            self.assertEqual(row["exception"]["reviewStatus"], "owner-approved")
            self.assertEqual(approval["decision"], "approved")
            self.assertEqual(approval["approver"], "vrassouli")
            self.assertEqual(approval["approvedOn"], "2026-12-22")
            self.assertTrue(row["exception"]["consumerEntryPoint"])

    def test_unapproved_exception_remains_pending(self) -> None:
        default = audit.default_exception({"classification": "abstract-public-api", "source": "src/Example/Example.cs"})
        self.assertEqual(default["disposition"], "exception_candidate")
        self.assertEqual(default["reviewStatus"], "owner-disposition-required")
        self.assertIsNone(default["approval"])


if __name__ == "__main__":
    unittest.main()
