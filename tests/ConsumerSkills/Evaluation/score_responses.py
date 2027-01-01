from __future__ import annotations
import argparse,json,re
from datetime import datetime,timezone
from pathlib import Path

ROOT=Path(__file__).resolve().parents[3]
BUNDLE=ROOT/".agents/skills/bluent-v3-consumer"

def load_catalog(bundle):
    m=json.loads((bundle/"manifest.json").read_text(encoding="utf-8"))
    components={x["markupName"] for x in m.get("components",[])}
    services={x.get("name") for x in m.get("services",[]) if x.get("name")}
    refs={p.relative_to(bundle).as_posix() for p in (bundle/"references").rglob("*") if p.is_file()}
    refs.update({"COMPONENT-INDEX.md","DECISION-GUIDE.md"})
    return components,services,refs

def score(suite,responses,catalog=None):
    by_id={x["id"]:x for x in suite["scenarios"]}
    components,services,reference_files=catalog or (None,None,None)
    results=[]; seen=set()
    for response in responses:
        sid=response.get("scenarioId"); scenario=by_id.get(sid)
        if not scenario:
            results.append({"scenarioId":sid,"passed":False,"score":0,"errors":["Unknown scenario id"]}); continue
        if sid in seen:
            results.append({"scenarioId":sid,"passed":False,"score":0,"errors":["Duplicate scenario response"]}); continue
        seen.add(sid)
        answer=response.get("response","")
        selected=set(response.get("selectedComponents",[]))
        selected_services=set(response.get("selectedServices",[]))
        selected_external=set(response.get("selectedExternalComponents",[]))
        used=set(response.get("usedApi",[])); errors=[]
        req=set(scenario.get("requiredComponents",[])); req_services=set(scenario.get("requiredServices",[]))
        req_external=set(scenario.get("requiredExternalComponents",[]))
        missing=sorted(req-selected); missing_services=sorted(req_services-selected_services)
        missing_external=sorted(req_external-selected_external)
        alternatives=scenario.get("atLeastOneComponents",[])
        missing_alt=bool(alternatives) and not (set(alternatives)&selected)
        if missing: errors.append("Missing components: "+", ".join(missing))
        if missing_services: errors.append("Missing services: "+", ".join(missing_services))
        if missing_external: errors.append("Missing framework components: "+", ".join(missing_external))
        if missing_alt: errors.append("No verified alternative selected; expected one of: "+", ".join(alternatives))
        if components is not None:
            unknown=sorted(selected-components)
            if unknown: errors.append("Unknown/unverified components selected: "+", ".join(unknown))
        if services is not None:
            unknown=sorted(selected_services-services)
            if unknown: errors.append("Unknown/unverified services selected: "+", ".join(unknown))
        unknown_external=sorted(selected_external-req_external)
        if unknown_external: errors.append("Unapproved framework components selected: "+", ".join(unknown_external))
        missing_api=[x for x in scenario.get("requiredApi",[]) if x not in used or x not in answer]
        if missing_api: errors.append("Required API missing from response/usedApi: "+", ".join(missing_api))
        invented=sorted(used-set(scenario.get("allowedApi",scenario.get("requiredApi",[]))))
        if invented: errors.append("API outside the scenario's verified allow-list: "+", ".join(invented))
        forbidden=[x for x in scenario.get("forbiddenTokens",[]) if x in answer]
        if forbidden: errors.append("Forbidden API/patterns: "+", ".join(forbidden))
        claims=[x for x in scenario.get("requiredClaims",[]) if x.casefold() not in answer.casefold()]
        if claims: errors.append("Required limitations/claims not stated: "+"; ".join(claims))
        refs=response.get("referencesUsed",[]); loaded=response.get("contextFilesLoaded"); maximum=scenario.get("maxContextFiles",999)
        if loaded is not None and loaded>maximum: errors.append(f"Loaded {loaded} context files; maximum is {maximum}.")
        if refs and loaded is not None and len(refs)!=loaded: errors.append("contextFilesLoaded does not match referencesUsed count.")
        if reference_files is not None:
            unknown_refs=sorted(set(refs)-reference_files)
            if unknown_refs: errors.append("Unknown reference files: "+", ".join(unknown_refs))
        if response.get("customImplementation",False): errors.append("Unnecessary custom implementation reported.")
        if not answer.strip(): errors.append("No response text.")
        points=100.0
        points-=min(40,40*len(missing)/max(1,len(req)))
        points-=min(20,10*(len(missing_services)+len(missing_external)))
        points-=min(30,30*(len(missing_api)+len(invented))/max(1,len(scenario.get("requiredApi",[]))))
        points-=min(20,10*(len(forbidden)+len(claims)+int(missing_alt)))
        points-=5 if loaded is not None and loaded>maximum else 0
        points-=5 if response.get("customImplementation",False) else 0
        results.append({"scenarioId":sid,"passed":not errors,"score":max(0,round(points,1)),"errors":errors,"contextFilesLoaded":loaded,"referencesUsed":refs})
    missing_scenarios=sorted({x["id"] for x in suite["scenarios"]}-seen)
    return {"suite":suite["suite"],"baseline":suite["baseline"],"scenarioCount":len(suite["scenarios"]),"executedCount":len(seen),"missingScenarios":missing_scenarios,"passed":sum(x["passed"] for x in results),"failed":sum(not x["passed"] for x in results),"averageScore":round(sum(x["score"] for x in results)/len(results),1) if results else 0,"results":results}

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--scenarios",type=Path,default=Path(__file__).with_name("scenarios.json"))
    ap.add_argument("--responses",type=Path,required=True)
    ap.add_argument("--report",type=Path,default=Path("tests/ConsumerSkills/Evaluation/report.json"))
    ap.add_argument("--execution-kind",choices=["reference-fixture","agent-run"],default="reference-fixture")
    ap.add_argument("--client",default="not-run"); ap.add_argument("--model",default="not-run"); ap.add_argument("--model-version",default="not-run")
    ap.add_argument("--skill-version"); ap.add_argument("--nuget-version")
    ap.add_argument("--independent-fresh-agent",action="store_true")
    a=ap.parse_args()
    if a.execution_kind=="agent-run" and (a.client=="not-run" or a.model=="not-run" or a.model_version=="not-run"): ap.error("agent-run requires --client, --model and --model-version.")
    if a.independent_fresh_agent and a.execution_kind!="agent-run": ap.error("--independent-fresh-agent requires execution-kind=agent-run.")
    suite=json.loads(a.scenarios.read_text(encoding="utf-8")); responses=json.loads(a.responses.read_text(encoding="utf-8"))
    catalog=load_catalog(BUNDLE) if BUNDLE.is_dir() else None
    report=score(suite,responses,catalog)
    version_text=(BUNDLE/"VERSION.md").read_text(encoding="utf-8") if (BUNDLE/"VERSION.md").is_file() else ""
    match=re.search(r"Skill bundle version\s*\|\s*([^|]+)",version_text)
    report["execution"]={"kind":a.execution_kind,"client":a.client,"model":a.model,"modelVersion":a.model_version,"runDateUtc":datetime.now(timezone.utc).isoformat(),"skillVersion":a.skill_version or (match.group(1).strip() if match else "unknown"),"nugetVersion":a.nuget_version or suite.get("baseline","unknown"),"independentFreshAgent":bool(a.independent_fresh_agent),"interpretation":"Reference fixture score only; not an AI capability result." if a.execution_kind=="reference-fixture" else "Actual client response score; inspect isolation and raw responses before acceptance."}
    a.report.parent.mkdir(parents=True,exist_ok=True)
    a.report.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(report,ensure_ascii=False,indent=2))
    return 0 if not report["failed"] and not report["missingScenarios"] else 1
if __name__=="__main__": raise SystemExit(main())
