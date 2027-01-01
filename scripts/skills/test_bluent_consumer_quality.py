from __future__ import annotations

import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from scripts.skills.validate_bluent_consumer_bundle import BUNDLE, validate


class ConsumerBundleQualityTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.bundle = Path(self.temp.name) / "bundle"
        shutil.copytree(BUNDLE, self.bundle)

    def tearDown(self):
        self.temp.cleanup()

    def read_manifest(self):
        path = self.bundle / "manifest.json"
        return path, json.loads(path.read_text(encoding="utf-8"))

    def write_manifest(self, path, manifest):
        path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    def test_current_bundle_passes(self):
        result = validate(self.bundle)
        self.assertTrue(result["passed"], result["errors"])

    def test_missing_component_reference_fails(self):
        manifest = json.loads((self.bundle / "manifest.json").read_text(encoding="utf-8"))
        ref = manifest["components"][0]["reference"]
        (self.bundle / ref).unlink()
        result = validate(self.bundle)
        self.assertFalse(result["passed"])
        self.assertTrue(any("missing component reference" in x.lower() for x in result["errors"]))

    def test_wrong_compiled_parameter_type_fails(self):
        path, manifest = self.read_manifest()
        text_field = next(x for x in manifest["components"] if x["markupName"] == "TextField")
        value = next(x for x in text_field["api"]["inheritedParameters"] if x["name"] == "Value")
        value["type"] = "System.Guid"
        self.write_manifest(path, manifest)
        result = validate(self.bundle)
        self.assertFalse(result["passed"])
        self.assertTrue(any("differs from compiled contract" in x for x in result["errors"]))

    def test_developer_history_is_rejected(self):
        path = self.bundle / "SKILL.md"
        path.write_text(path.read_text(encoding="utf-8") + "\nIssue #999 must be closed.\n", encoding="utf-8")
        result = validate(self.bundle)
        self.assertFalse(result["passed"])
        self.assertTrue(any("Developer workflow/history" in x for x in result["errors"]))

    def test_excluded_type_requires_reason_and_replacement(self):
        path, manifest = self.read_manifest()
        manifest["excludedTypes"][0]["reason"] = ""
        self.write_manifest(path, manifest)
        result = validate(self.bundle)
        self.assertFalse(result["passed"])
        self.assertTrue(any("excluded disposition incomplete" in x for x in result["errors"]))

    def test_installer_supports_all_major_clients(self):
        target=Path(self.temp.name)/"install-target"
        result=subprocess.run([sys.executable,str(self.bundle/"install.py"),"--agent","all","--scope","project","--target-root",str(target)],capture_output=True,text=True)
        self.assertEqual(result.returncode,0,result.stdout+"\n"+result.stderr)
        for relative in (".agents/skills/bluent-v3-consumer",".claude/skills/bluent-v3-consumer"):
            self.assertTrue((target/relative/"SKILL.md").is_file(),relative)
        self.assertFalse((target/".cursor/skills/bluent-v3-consumer").exists())

    def test_input_base_binding_is_mandatory(self):
        path, manifest = self.read_manifest()
        text_field = next(x for x in manifest["components"] if x["markupName"] == "TextField")
        text_field["api"]["inheritedParameters"] = [
            x for x in text_field["api"]["inheritedParameters"] if x["name"] != "ValueExpression"
        ]
        self.write_manifest(path, manifest)
        result = validate(self.bundle)
        self.assertFalse(result["passed"])
        self.assertTrue(any("inheritedParameters differs" in x for x in result["errors"]))


    def test_frontmatter_license_and_compatibility_are_optional(self):
        path=self.bundle/"SKILL.md"
        text=path.read_text(encoding="utf-8")
        text=text.replace("license: Apache-2.0\n","")
        text=text.replace("compatibility: Bluent NuGet packages version 3.0.0; .NET 10; any Agent Skills-compatible client.\n","")
        path.write_text(text,encoding="utf-8")
        result=validate(self.bundle)
        self.assertTrue(result["passed"],result["errors"])

    def test_frontmatter_compatibility_limit_is_enforced(self):
        path=self.bundle/"SKILL.md"
        text=path.read_text(encoding="utf-8")
        text=text.replace("compatibility: Bluent NuGet packages version 3.0.0; .NET 10; any Agent Skills-compatible client.","compatibility: "+"x"*501)
        path.write_text(text,encoding="utf-8")
        result=validate(self.bundle)
        self.assertFalse(result["passed"])
        self.assertTrue(any("compatibility exceeds 500" in x for x in result["errors"]))

    def test_manifest_reference_inventory_must_be_complete(self):
        path=self.bundle/"manifest.json"
        manifest=json.loads(path.read_text(encoding="utf-8"))
        manifest["references"].remove("references/foundations-design-language.md")
        path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf-8")
        result=validate(self.bundle)
        self.assertFalse(result["passed"])
        self.assertTrue(any("Reference files missing from manifest" in x for x in result["errors"]))

    def test_missing_service_reference_fails(self):
        path=self.bundle/"manifest.json"
        manifest=json.loads(path.read_text(encoding="utf-8"))
        manifest["services"][0]["reference"]="references/missing-service.md"
        path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf-8")
        result=validate(self.bundle)
        self.assertFalse(result["passed"])
        self.assertTrue(any("missing service reference" in x for x in result["errors"]))

    def test_invented_component_parameter_fails(self):
        path=self.bundle/"manifest.json"
        manifest=json.loads(path.read_text(encoding="utf-8"))
        button=next(x for x in manifest["components"] if x["markupName"]=="Button")
        button["api"]["directParameters"].append({"name":"NotARealParameter","type":"System.String","attributes":["ParameterAttribute"],"editorRequired":False,"kind":"parameter","defaultValue":None,"defaultStatus":"not-explicitly-initialized","defaultSource":None,"enumMembers":[],"enumType":None})
        path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf-8")
        result=validate(self.bundle)
        self.assertFalse(result["passed"])
        self.assertTrue(any("directParameters differs from compiled contract" in x for x in result["errors"]))

    def test_broken_markdown_link_fails(self):
        ref=next((self.bundle/"references").glob("component-*.md"))
        ref.write_text(ref.read_text(encoding="utf-8")+"\n[missing](does-not-exist.md)\n",encoding="utf-8")
        result=validate(self.bundle)
        self.assertFalse(result["passed"])
        self.assertTrue(any("Broken link" in x for x in result["errors"]))

if __name__ == "__main__":
    unittest.main(verbosity=2)
