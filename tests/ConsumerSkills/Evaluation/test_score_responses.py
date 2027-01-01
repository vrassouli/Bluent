from __future__ import annotations
import importlib.util,unittest
from pathlib import Path
spec=importlib.util.spec_from_file_location("score_responses",Path(__file__).with_name("score_responses.py"))
module=importlib.util.module_from_spec(spec); spec.loader.exec_module(module)

class EvaluationScorerTests(unittest.TestCase):
    def setUp(self):
        self.suite={"suite":"test","baseline":"3.0.0","scenarios":[{"id":"ok","requiredComponents":["Button"],"requiredServices":["IToastService"],"requiredExternalComponents":["EditForm"],"atLeastOneComponents":["Calendar","DateField"],"requiredApi":["OnClick"],"allowedApi":["OnClick","Text"],"forbiddenTokens":["FakeEvent"],"requiredClaims":["No invented event"],"maxContextFiles":2}]}
    def response(self,**updates):
        x={"scenarioId":"ok","response":"Use Button with OnClick and Text. No invented event.","selectedComponents":["Button","Calendar"],"selectedServices":["IToastService"],"selectedExternalComponents":["EditForm"],"usedApi":["OnClick","Text"],"contextFilesLoaded":2,"referencesUsed":["references/component-ui-button.md","COMPONENT-INDEX.md"],"customImplementation":False}
        x.update(updates); return x
    def test_complete_response_passes(self):
        r=module.score(self.suite,[self.response()]); self.assertEqual(r["passed"],1); self.assertEqual(r["failed"],0); self.assertEqual(r["missingScenarios"],[])
    def test_missing_component_fails(self):
        r=module.score(self.suite,[self.response(selectedComponents=["Calendar"])]); self.assertTrue(any("Missing components" in x for x in r["results"][0]["errors"]))
    def test_missing_verified_alternative_fails(self):
        r=module.score(self.suite,[self.response(selectedComponents=["Button"])]); self.assertTrue(any("No verified alternative" in x for x in r["results"][0]["errors"]))
    def test_forbidden_api_fails(self):
        r=module.score(self.suite,[self.response(response="Use Button FakeEvent. No invented event.")]); self.assertTrue(any("Forbidden API" in x for x in r["results"][0]["errors"]))
    def test_invented_api_fails(self):
        r=module.score(self.suite,[self.response(usedApi=["OnClick","FakeEvent"],response="Use Button OnClick FakeEvent. No invented event.")]); self.assertTrue(any("allow-list" in x for x in r["results"][0]["errors"]))
    def test_required_api_must_appear_in_response_and_metadata(self):
        r=module.score(self.suite,[self.response(usedApi=["OnClick"],response="Use Button. No invented event.")]); self.assertTrue(any("Required API missing" in x for x in r["results"][0]["errors"]))
    def test_missing_required_claim_fails(self):
        r=module.score(self.suite,[self.response(response="Use Button with OnClick and Text.")]); self.assertTrue(any("Required limitations/claims" in x for x in r["results"][0]["errors"]))
    def test_context_overload_fails(self):
        r=module.score(self.suite,[self.response(contextFilesLoaded=3)]); self.assertTrue(any("context files" in x for x in r["results"][0]["errors"]))
    def test_reference_count_must_match_context_count(self):
        r=module.score(self.suite,[self.response(referencesUsed=["references/component-ui-button.md"])]); self.assertTrue(any("does not match referencesUsed" in x for x in r["results"][0]["errors"]))
    def test_unknown_component_and_service_fail(self):
        c=({"Button","Calendar"},{"IToastService"},{"references/component-ui-button.md","COMPONENT-INDEX.md"})
        r=module.score(self.suite,[self.response(selectedComponents=["Button","FakeWidget"],selectedServices=["IToastService","IFakeService"])],c)
        e=r["results"][0]["errors"]; self.assertTrue(any("Unknown/unverified components" in x for x in e)); self.assertTrue(any("Unknown/unverified services" in x for x in e))
    def test_unknown_reference_fails(self):
        c=({"Button","Calendar"},{"IToastService"},{"COMPONENT-INDEX.md"})
        r=module.score(self.suite,[self.response()],c); self.assertTrue(any("Unknown reference files" in x for x in r["results"][0]["errors"]))
    def test_missing_scenarios_are_reported(self):
        r=module.score(self.suite,[]); self.assertEqual(r["missingScenarios"],["ok"])
if __name__=="__main__": unittest.main(verbosity=2)
