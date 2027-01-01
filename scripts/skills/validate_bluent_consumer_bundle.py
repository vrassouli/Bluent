from __future__ import annotations
import argparse, importlib.util, json, re
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
BUNDLE=ROOT/".agents/skills/bluent-v3-consumer"

def input_base_value_type(contract, bases, all_contracts, generic_parameters):
    lookup={}
    for entry in list(bases.values())+list(all_contracts.values()):
        type_name=re.sub(r"<.*$","",str(entry.get("Type") or "").split(",",1)[0].strip())
        if type_name: lookup.setdefault(type_name,entry)
    current=str(contract.get("BaseType") or "").split(",",1)[0].strip()
    seen=set()
    while current and current not in seen:
        seen.add(current)
        type_name=re.sub(r"<.*$","",current)
        match=re.search(r"<(.+)>$",current)
        args=[x.strip() for x in match.group(1).split(",")] if match else []
        if type_name.startswith("Microsoft.AspNetCore.Components.Forms.InputBase"):
            value_type=args[0] if args else (generic_parameters[0] if generic_parameters else "TValue")
            if value_type.startswith("!"): value_type=generic_parameters[0] if generic_parameters else "TValue"
            return value_type
        owner=lookup.get(type_name)
        if not owner: break
        base_type=str(owner.get("BaseType") or "").split(",",1)[0].strip()
        for index,value in enumerate(args): base_type=base_type.replace(f"!{index}",value)
        current=base_type
    return None


def validate(bundle=BUNDLE):
    errors=[]; warnings=[]
    def err(msg): errors.append(msg)
    manifest=json.loads((bundle/"manifest.json").read_text(encoding="utf-8"))
    schema=json.loads((bundle/"manifest.schema.json").read_text(encoding="utf-8"))
    skill=(bundle/"SKILL.md").read_text(encoding="utf-8")
    front=skill.split("---",2)[1] if skill.startswith("---") else ""
    try:
        import yaml
        frontmatter=yaml.safe_load(front) if front else None
    except Exception as exc:
        frontmatter=None
        err("Invalid Agent Skill YAML frontmatter: "+str(exc))
    if not isinstance(frontmatter,dict):
        frontmatter={}
        err("Agent Skill frontmatter must be a YAML mapping.")
    for key in ("name","description"):
        if not isinstance(frontmatter.get(key),str) or not frontmatter[key].strip():
            err("Missing or invalid required frontmatter field: "+key)
    name=frontmatter.get("name","")
    description=frontmatter.get("description","")
    if name!="bluent-v3-consumer" or len(name)>64 or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*",name):
        err("Invalid Agent Skill name.")
    if len(description)>1024: err("Skill description exceeds 1024 characters.")
    license_value=frontmatter.get("license")
    if license_value is not None and not isinstance(license_value,str):
        err("Optional frontmatter license must be a string when present.")
    compatibility_value=frontmatter.get("compatibility")
    if compatibility_value is not None:
        if not isinstance(compatibility_value,str):
            err("Optional frontmatter compatibility must be a string when present.")
        elif len(compatibility_value)>500:
            err("Skill compatibility exceeds 500 characters.")
    metadata=frontmatter.get("metadata",{})
    if not isinstance(metadata,dict) or any(not isinstance(k,str) or not isinstance(v,str) for k,v in metadata.items()):
        err("Optional frontmatter metadata must be a string-to-string mapping.")
        metadata={}
    if metadata.get("skill-version")!=manifest["skill"]["version"]:
        err("Skill version differs from manifest.")
    if license_value is not None and license_value!=manifest["skill"].get("license"):
        err("Skill license differs from manifest.")
    inv=manifest["inventory"]
    expected={"sourceCandidates":141,"compiledContractEntries":141,"publicCandidates":107,"excludedTypes":34,"sourceInventoryRetrievalFamilies":67,"publicConsumerFamilies":65,"sharedBaseContracts":8,"historicalPendingSkillRoutesAtGA":98,"generatedConsumerSkillRoutes":107,"unresolvedConsumerSkillRoutes":0}
    for k,v in expected.items():
        if inv.get(k)!=v: err(f"Inventory {k}: expected {v}, got {inv.get(k)}")
    if len(manifest["components"])!=107 or len(manifest["retrievalFamilies"])!=67 or len(manifest["typeDispositions"])!=141: err("Manifest inventory array counts are inconsistent.")
    if len(manifest["services"])!=12: err("Expected 12 consumer services.")
    if len(manifest.get("frameworkBaseContracts",[]))!=1: err("Expected the Blazor InputBase framework contract.")
    if manifest.get("frameworkBaseContracts") and manifest["frameworkBaseContracts"][0].get("type")!="Microsoft.AspNetCore.Components.Forms.InputBase<TValue>": err("Unexpected framework base contract.")
    if len(manifest["excludedTypes"])!=34: err("Expected 34 excluded types.")
    names={c["markupName"] for c in manifest["components"]}
    for c in manifest["components"]:
        ref=c.get("reference")
        if not ref or not (bundle/ref).is_file(): err(f"{c['markupName']}: missing component reference {ref}")
        if c.get("namespace")!=c.get("clrType","").rsplit(".",1)[0]: err(f"{c['markupName']}: namespace/CLR type mismatch")
        parent=c.get("relationship",{}).get("parentComponent")
        if parent and parent not in names: err(f"{c['markupName']}: unknown parent {parent}")
        for group in ("directParameters","inheritedParameters","cascadingParameters"):
            for p in c["api"][group]:
                if not p.get("type"): err(f"{c['markupName']}.{p['name']}: missing CLR type")
                if not p.get("defaultStatus"): err(f"{c['markupName']}.{p['name']}: missing default status")
    for x in manifest["excludedTypes"]:
        if x.get("consumerSelectable") is not False or not x.get("reason") or not x.get("consumerReplacement"): err(f"{x.get('markupName')}: excluded disposition incomplete")
    listed_references=manifest.get("references",[])
    if len(listed_references)!=len(set(listed_references)):
        err("Manifest references contain duplicate paths.")
    actual_reference_files={p.relative_to(bundle).as_posix() for p in (bundle/"references").rglob("*") if p.is_file()}
    listed_reference_files={x for x in listed_references if x.startswith("references/")}
    if listed_reference_files!=actual_reference_files:
        missing=sorted(actual_reference_files-listed_reference_files)
        extra=sorted(listed_reference_files-actual_reference_files)
        if missing: err("Reference files missing from manifest: "+", ".join(missing[:10]))
        if extra: err("Manifest references do not exist: "+", ".join(extra[:10]))
    for entrypoint in ("COMPONENT-INDEX.md","DECISION-GUIDE.md"):
        if entrypoint not in listed_references or not (bundle/entrypoint).is_file():
            err("Missing manifest entry point: "+entrypoint)
    for ref in listed_references:
        if not (bundle/ref).is_file(): err("Missing manifest reference: "+ref)
    for service in manifest["services"]:
        ref=service.get("reference")
        if not ref or not (bundle/ref).is_file():
            err(f"{service.get('name','service')}: missing service reference {ref}")
    if len(manifest.get("sharedBaseContracts",{}))!=8 or len(manifest.get("sharedBaseContractRecords",[]))!=8:
        err("Expected all 8 shared base contracts and their records.")
    if re.search(r"no released v3 public api|bluent 3\.0\.0.{0,60}(?:unreleased|not released)",skill,re.I):
        err("Consumer Skill entry point contains stale Bluent 3 release guidance.")
    for md in bundle.rglob("*.md"):
        text=md.read_text(encoding="utf-8")
        if re.search(r"\bIssue\s*#\d+|\bPR\s*#\d+|github\.com/vrassouli/Bluent|Penpot|Figma|bluent-v3/issue-",text,re.I):
            err(f"Developer workflow/history leaked into {md.relative_to(bundle)}")
        for target in re.findall(r"\]\(([^)]+)\)",text):
            if target.startswith(("http://","https://","mailto:","#")): continue
            relative=target.split("#",1)[0]
            if relative and not (md.parent/relative).is_file(): err(f"Broken link in {md.relative_to(bundle)}: {target}")
    alltext="\n".join(p.read_text(encoding="utf-8",errors="ignore") for p in bundle.rglob("*") if p.is_file() and p.suffix.lower() in {".md",".json",".py"})
    for bad in ("This preview is verified","C:\\Projects\\Bluent","D:\\Workspaces"):
        if bad in alltext: err("Stale/machine-specific content: "+bad)
    if re.search(r"<\s*(?:ChartTitle|ChartLegend|ChartTooltip)\b", alltext): err("A chart helper type is incorrectly used as a standalone Razor component.")
    if (bundle/"manifest.schema.json").is_file():
        try:
            import jsonschema
            jsonschema.Draft202012Validator.check_schema(schema)
            jsonschema.validate(manifest,schema)
        except ImportError: warnings.append("jsonschema not installed; structural validation only.")
        except Exception as exc: err("JSON Schema validation: "+str(exc))
    # Compare exact component parameter names/types with the compiled API snapshot.
    contracts_file=ROOT/"docs/v3/inventory/public-component-contracts.json"
    if contracts_file.is_file():
        spec=importlib.util.spec_from_file_location("builder",ROOT/"scripts/skills/build_bluent_consumer_bundle.py")
        builder=importlib.util.module_from_spec(spec); spec.loader.exec_module(builder)
        doc=json.loads(contracts_file.read_text(encoding="utf-8-sig"))
        contracts=doc["Components"]; bases=doc["SharedBaseContracts"]
        for c in manifest["components"]:
            key=c["evidence"]["contractKey"]; contract=contracts.get(key)
            if not contract: err(f"{c['markupName']}: contract key missing"); continue
            if c["clrType"]!=contract.get("Type"): err(f"{c['markupName']}: CLR type mismatch")
            direct=contract.get("Properties") or {}
            lookup={}
            for entry in list(bases.values())+list(contracts.values()):
                type_name=re.sub(r"<.*$","",str(entry.get("Type") or "").split(",",1)[0].strip())
                if type_name: lookup.setdefault(type_name,entry)
            inherited={}
            current=re.sub(r"<.*$","",str(contract.get("BaseType") or "").split(",",1)[0].strip())
            seen=set()
            while current and current not in seen:
                seen.add(current)
                owner=lookup.get(current)
                if not owner: break
                for prop_name,signature in (owner.get("Properties") or {}).items():
                    inherited.setdefault(prop_name,signature)
                current=re.sub(r"<.*$","",str(owner.get("BaseType") or "").split(",",1)[0].strip())
            def expected(props,cascade):
                found={}
                for n,sig in props.items():
                    p=builder.parse_prop(sig); attrs=p.get("attributes") or []
                    isc="CascadingParameterAttribute" in attrs
                    isp="ParameterAttribute" in attrs
                    if (isc and cascade) or (isp and not isc and not cascade): found[n]=p.get("type")
                return found
            exp={"directParameters":expected(direct,False),"inheritedParameters":expected(inherited,False)}
            value_type=input_base_value_type(contract,bases,contracts,c.get("generic",{}).get("parameters") or [])
            if value_type:
                exp["inheritedParameters"].update({"Value":value_type,"ValueChanged":f"Microsoft.AspNetCore.Components.EventCallback<{value_type}>","ValueExpression":f"System.Linq.Expressions.Expression<System.Func<{value_type}>>"})
                if c["api"].get("frameworkBase")!="Microsoft.AspNetCore.Components.Forms.InputBase<TValue>": err(f"{c['markupName']}: missing InputBase framework inheritance metadata.")
                binding=c["api"].get("bindingContract") or {}
                if binding.get("valueType")!=value_type: err(f"{c['markupName']}: InputBase TValue does not match the compiled base chain.")
            elif c["api"].get("frameworkBase"):
                err(f"{c['markupName']}: InputBase metadata is present but the compiled base chain does not reach InputBase.")
            casc=expected(direct,True); casc.update(expected(inherited,True)); exp["cascadingParameters"]=casc
            for group,wanted in exp.items():
                actual={p["name"]:p.get("type") for p in c["api"][group]}
                if actual!=wanted: err(f"{c['markupName']} {group} differs from compiled contract.")
    report={"passed":not errors,"errorCount":len(errors),"warningCount":len(warnings),"errors":errors,"warnings":warnings,"metrics":{"components":len(manifest["components"]),"families":len(manifest["retrievalFamilies"]),"publicConsumerFamilies":inv.get("publicConsumerFamilies",0),"services":len(manifest["services"]),"frameworkBaseContracts":len(manifest.get("frameworkBaseContracts",[])),"sharedBaseContracts":len(manifest.get("sharedBaseContracts",{})),"enums":len(manifest["publicApiCatalog"]["enums"]),"dispositions":len(manifest["typeDispositions"]),"componentReferenceFiles":len({c.get("reference") for c in manifest["components"]}),"referenceFiles":len(actual_reference_files),"manifestEntryPoints":2}}
    return report

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--bundle",type=Path,default=BUNDLE)
    parser.add_argument("--report",type=Path,default=ROOT/"docs/v3/skills/consumer-quality-report.json")
    args=parser.parse_args()
    report=validate(args.bundle.resolve())
    args.report.parent.mkdir(parents=True,exist_ok=True)
    args.report.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(report,ensure_ascii=False,indent=2))
    return 0 if report["passed"] else 1

if __name__=="__main__":
    raise SystemExit(main())
