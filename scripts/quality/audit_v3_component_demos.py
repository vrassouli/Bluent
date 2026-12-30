#!/usr/bin/env python3
"""Fail-closed route/API ledger audit for Bluent V3 consumer component demos."""
from __future__ import annotations
import argparse, hashlib, json, re, sys
from collections import Counter, defaultdict
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
INV = ROOT / "docs/v3/inventory/public-component-sources.json"
CONTRACTS = ROOT / "docs/v3/inventory/public-component-contracts.json"
OVERRIDES = ROOT / "docs/v3/quality/COMPONENT-DEMO-ROUTE-OVERRIDES.json"
LEDGER = ROOT / "docs/v3/quality/COMPONENT-DEMO-ROUTE-LEDGER.json"
CATALOG = ROOT / "src/Bluent.UI.Demo.Pages/Pages/Components/ComponentDirectoryData.g.cs"
DEMO_ROOT = ROOT / "src/Bluent.UI.Demo.Pages"
SIDE = DEMO_ROOT / "Layout/Side.razor"
EXPECTED_COMPILED_CONTRACT_COUNT = 141
def read_json(path): return json.loads(path.read_text(encoding="utf-8"))
def sha(path):
    # Git checkouts may expose CRLF on Windows and LF on Linux. Generated
    # evidence ledgers must be byte-identical across developer and CI hosts.
    content = path.read_bytes().replace(b"\r\n", b"\n").replace(b"\r", b"\n")
    return hashlib.sha256(content).hexdigest()
def repo_relative(path):
    try:
        return Path(path).relative_to(ROOT).as_posix()
    except ValueError:
        return Path(path).as_posix()
def find_routes():
    routes, duplicates = {}, defaultdict(list)
    pages = sorted(DEMO_ROOT.rglob("*.razor"))
    for page in pages:
        text = page.read_text(encoding="utf-8-sig")
        for route in re.findall(r'^\s*@page\s+"([^\"]+)"', text, re.MULTILINE):
            rel = page.relative_to(DEMO_ROOT).as_posix()
            if route in routes: duplicates[route].extend([routes[route].relative_to(DEMO_ROOT).as_posix(), rel])
            else: routes[route] = page
    by_stem = defaultdict(list)
    for page in pages: by_stem[page.stem.casefold()].append(page)
    return routes, {k: sorted(set(v)) for k,v in duplicates.items()}, by_stem
def collect_rendered_markup(page, by_stem, source_by_tag, visited=None):
    """Follow Demo wrappers and package Razor sources to resolve composed child components."""
    if page is None:
        return ""
    visited = visited or set()
    resolved = page.resolve()
    if resolved in visited:
        return ""
    visited.add(resolved)
    text = page.read_text(encoding="utf-8-sig")
    parts = [text]
    for tag in re.findall(r'<([A-Z][A-Za-z0-9_]*)\b', text):
        local = by_stem.get(tag.casefold(), [])
        target = local[0] if len(local) == 1 else source_by_tag.get(tag.casefold())
        if target is not None:
            parts.append(collect_rendered_markup(target, by_stem, source_by_tag, visited))
    return "\n".join(parts)
def find_contract(candidate, contracts):
    matches=[]
    for key,c in contracts.items():
        if c.get("Package") != candidate.get("package"): continue
        terminal=c.get("Type","").split(".")[-1].split("`")[0]
        if terminal==candidate.get("markupName"): matches.append((key,c))
    return matches[0] if len(matches)==1 else (None,None)
def source_members(source: Path):
    """Read component parameter/cascading properties from a base-class source file."""
    if not source or not source.is_file():
        return [], [], None
    text = source.read_text(encoding="utf-8-sig")
    params, cascading = [], []
    pattern = re.compile(
        r"\[(?P<attributes>[^\]]*(?:Parameter|CascadingParameter)[^\]]*)\]\s*"
        r"public\s+(?P<type>[\w?.<>:,\[\] ]+?)\s+(?P<name>\w+)\s*\{",
        re.MULTILINE | re.DOTALL,
    )
    for match in pattern.finditer(text):
        attributes = match.group("attributes")
        value = (match.group("name"), match.group("type").strip())
        if "CascadingParameter" in attributes:
            cascading.append(value)
        elif "Parameter" in attributes:
            params.append(value)
    base_match = re.search(r"\bclass\s+\w+(?:\s*<[^>]+>)?\s*:\s*([\w.]+)", text)
    return params, cascading, (base_match.group(1) if base_match else None)


def contract_members(contract, contracts, source_by_stem, package):
    """Resolve direct compiled parameters plus inherited parameters/cascades from source."""
    direct_params, direct_cascade, callbacks = [], [], []
    inherited_params, inherited_cascade = [], []

    def read_properties(properties, inherited=False):
        for name, signature in properties.items():
            if "CascadingParameterAttribute" in signature:
                (inherited_cascade if inherited else direct_cascade).append(name)
            elif "ParameterAttribute" in signature:
                (inherited_params if inherited else direct_params).append(name)
                if "EventCallback" in signature:
                    callbacks.append(name)

    read_properties((contract or {}).get("Properties", {}))
    current_type = (contract or {}).get("BaseType")
    visited = set()
    while current_type and current_type not in visited:
        visited.add(current_type)
        terminal = current_type.split(".")[-1].split("`")[0]
        base_contract = next((candidate for candidate in contracts.values()
            if candidate.get("Package") == package
            and candidate.get("Type", "").split(".")[-1].split("`")[0] == terminal), None)
        if base_contract:
            read_properties(base_contract.get("Properties", {}), inherited=True)
            current_type = base_contract.get("BaseType")
            continue
        candidates = source_by_stem.get(terminal.casefold(), [])
        if not candidates:
            break
        package_path = Path("src") / package.replace(".", "/")
        source = next((path for path in candidates if package_path in path.parents), candidates[0])
        source_params, source_cascade, source_base = source_members(source)
        for name, type_name in source_params:
            inherited_params.append(name)
            if "EventCallback" in type_name:
                callbacks.append(name)
        inherited_cascade.extend(name for name, _ in source_cascade)
        current_type = source_base
    return (sorted(set(direct_params)), sorted(set(inherited_params)),
            sorted(set(direct_cascade + inherited_cascade)), sorted(set(callbacks)))

def deprecated_parameters(markup_name, source_by_stem, direct_parameters):
    """Return direct [Parameter] properties explicitly marked Obsolete in component source."""
    candidates = source_by_stem.get(markup_name.casefold(), [])
    source = next((path for path in candidates if path.name.casefold() == f"{markup_name}.razor.cs".casefold()), None)
    if source is None:
        return []
    text = source.read_text(encoding="utf-8-sig")
    pattern = re.compile(
        r"\[Obsolete(?:\([^\]]*\))?\]\s*"
        r"\[Parameter(?:\s*,[^\]]*)?\]\s*"
        r"public\s+[\w?.<>:,\[\] ]+?\s+(\w+)\s*\{",
        re.MULTILINE | re.DOTALL,
    )
    return sorted(set(pattern.findall(text)).intersection(direct_parameters))

def component_open_tags(text: str, tag: str) -> list[str]:
    """Extract opening-tag bodies without treating `>` inside quoted Razor values as tag end."""
    results = []
    for match in re.finditer(rf'<{re.escape(tag)}\b', text, re.IGNORECASE):
        start = match.end()
        index = start
        quote = None
        while index < len(text):
            char = text[index]
            if quote:
                if char == quote:
                    quote = None
            elif char in ('"', "'"):
                quote = char
            elif char == '>':
                results.append(text[start:index])
                break
            index += 1
    return results


def component_usage(text, tag, parameters):
    tags = component_open_tags(text, tag)
    if not tags:
        return [], False
    attrs = set()
    for opening in tags:
        attrs.update(re.findall(r'(?<![@\w.-])([A-Za-z_][\w.-]*)\s*=', opening))
        # Standard Blazor binding demonstrates Value, ValueChanged and ValueExpression.
        for bound in re.findall(r'@bind-([A-Za-z_][\w]*)', opening):
            attrs.add(bound)
            attrs.add(bound + "Changed")
            attrs.add(bound + "Expression")
        # Boolean Razor attributes omit an equals sign (e.g. Frozen, Wrap, DeferredLoading).
        for parameter in parameters:
            if re.search(rf'(?<![\w.-]){re.escape(parameter)}(?![\w.-])', opening):
                attrs.add(parameter)
        # Any unmatched native attribute demonstrates CaptureUnmatchedValues.
        names = set(re.findall(r'(?<![@\w.-])([A-Za-z_][\w.-]*)\s*(?:=|(?=\s|$))', opening))
        if names - set(parameters):
            attrs.add("AdditionalAttributes")
    # Named RenderFragment parameters are consumer API too. Include generic
    # templates, virtualization placeholders, and SplitPanel region slots.
    for slot in (
        "ChildContent", "HeaderAction", "DescriptionContent", "IconContent",
        "Logo", "Action", "Description", "Image", "FooterContent",
        "EmptyContent", "Options", "Dropdown", "Actions", "Header",
        "Columns", "MasterPanel", "DetailPanel", "Surface", "Trigger",
        "Items", "ItemTemplate", "PlaceHolder", "Placeholder", "Badge", "Info",
        "LeadingContent", "TrailingContent", "HeaderContent",
        "MoreActionsContent", "Defs", "ConnectorMarkerEnd", "Bottom", "Center", "End",
        "EndSide", "Footer", "Start", "StartSide", "Top",
    ):
        if component_open_tags(text, slot):
            attrs.add(slot)
    if "ChildContent" in parameters:
        # A family may have both empty and populated instances on one page.
        if re.search(rf'<{re.escape(tag)}\b[^>]*>.*?</{re.escape(tag)}\s*>', text, re.I | re.S):
            attrs.add("ChildContent")
    return sorted(attrs.intersection(parameters)), True

def default_exception(candidate):
    cls=candidate.get("classification"); source=candidate.get("source")
    reasons={
      "internal-path-review":"Source-derived inventory classified this type as an internal-path review candidate. A folder/name is not proof of public consumer API; review compiled accessibility, namespace, and consumer surface before creating a public Demo route. This remains an exception candidate, not an accepted public exclusion.",
      "infrastructure-review":"This type is classified as rendering/host infrastructure rather than a standalone consumer component. Its behavior belongs to a concrete parent/host composition; a standalone page can duplicate a singleton host or omit required cascading/service context. Retain source/compiled contract evidence and revisit if consumer API classification changes.",
      "internal-composite-review":"This type is classified as an internal composite renderer owned by another public component. It does not have an independently supported consumer composition; test and demonstrate it through its owning public component instead.",
      "abstract-public-api":"This public base is abstract and cannot be instantiated as a consumer-facing Razor element. Demonstrate its concrete derived consumers and retain the base contract as an explicit exception candidate."
    }
    return {"disposition":"exception_candidate","reviewStatus":"owner-disposition-required","reason":reasons.get(cls,"Source inventory requires classification review."),"evidence":[source,repo_relative(CONTRACTS)],"approval":None}
def build():
    inventory=read_json(INV); contracts=read_json(CONTRACTS)["Components"]; overrides=read_json(OVERRIDES)
    routes,duplicates,by_stem=find_routes(); rows=[]
    source_by_stem = defaultdict(list)
    for source in (ROOT / "src").rglob("*.cs"):
        source_by_stem[source.stem.casefold()].append(source)
    for source in (ROOT / "src").rglob("*.razor.cs"):
        source_by_stem[source.name.removesuffix(".razor.cs").casefold()].append(source)
    source_by_tag = {}
    for candidate in inventory["components"]:
        if candidate.get("sourceKind") == "razor":
            component_source = ROOT / candidate["source"]
            if component_source.is_file():
                source_by_tag.setdefault(candidate["markupName"].casefold(), component_source)
    for c in inventory["components"]:
        issue=c.get("componentIssue"); cls=c.get("classification"); key,contract=find_contract(c,contracts)
        direct_params,inherited_params,cascade,callbacks=contract_members(contract,contracts,source_by_stem,c.get("package"))
        deprecated_direct_params=deprecated_parameters(c.get("markupName", ""), source_by_stem, direct_params)
        required_direct_params=sorted(set(direct_params)-set(deprecated_direct_params))
        params=sorted(set(direct_params+inherited_params))
        requested=None; origin=None
        if issue is not None and str(issue) in overrides.get("componentIssueRoutes",{}): requested=overrides["componentIssueRoutes"][str(issue)]; origin="component-issue-route"
        else:
            requested=overrides.get("familyRoutes",{}).get(c.get("family")); origin="family-route" if requested else None
        actual=requested if requested in routes else None; page=routes.get(actual) if actual else None
        family_route=overrides.get("familyRoutes",{}).get(c.get("family")); context_route=family_route if family_route in routes else None
        if page is None and context_route: page=routes[context_route]; actual=context_route
        rendered=collect_rendered_markup(page,by_stem,source_by_tag) if page else ""
        used,tag_found=component_usage(rendered,c.get("markupName",""),params)
        direct_used=sorted(set(used).intersection(required_direct_params))
        inherited_used=sorted(set(used).intersection(inherited_params))
        exception=overrides.get("exceptions",{}).get(str(issue)) if issue is not None else None
        if cls!="public-candidate": status="exception-review-required"; exception=exception or default_exception(c)
        elif exception and exception.get("disposition")=="approved_architecture_pattern":
            approval=exception.get("approval")
            valid_approval=(exception.get("reviewStatus")=="owner-approved" and isinstance(approval,dict)
                and approval.get("decision")=="approved" and bool(approval.get("approver"))
                and bool(approval.get("approvedOn")) and bool(exception.get("consumerEntryPoint")))
            status="owner-composed-context-verified" if valid_approval else "exception-review-required"
        elif exception: status="exception-review-required"
        elif requested and requested in routes and tag_found:
            # Direct API is measured per component. Inherited APIs are documented in the shared base contract.
            status="dedicated-route-direct-api-verified" if not set(required_direct_params)-set(direct_used) and not set(callbacks)-set(used) else "dedicated-route-api-partial"
        elif requested and requested in routes and not tag_found: status="route-tag-missing"
        elif context_route and tag_found: status="embedded-only"
        else: status="missing"
        source=ROOT/c["source"]
        rows.append({"package":c.get("package"),"family":c.get("family"),"markupName":c.get("markupName"),"componentIssue":issue,"familyIssue":c.get("familyIssue"),"classification":cls,"sourceKind":c.get("sourceKind"),"source":c.get("source"),"sourceExists":source.is_file(),"sourceSha256":sha(source) if source.is_file() else None,"contractKey":key,"apiParameters":params,"directApiParameters":direct_params,"inheritedApiParameters":inherited_params,"cascadingParameters":cascade,"eventParameters":callbacks,"apiParameterCount":len(params),"directApiParameterCount":len(direct_params),"requiredDirectApiParameterCount":len(required_direct_params),"deprecatedDirectApiParameterCount":len(deprecated_direct_params),"deprecatedDirectParameters":deprecated_direct_params,"inheritedApiParameterCount":len(inherited_params),"eventParameterCount":len(callbacks),"requestedRoute":requested,"route":actual,"routeOrigin":origin,"pageFile":page.relative_to(ROOT).as_posix() if page else None,"pageExists":bool(page),"componentTagFound":tag_found,"demonstratedParameters":used,"demonstratedParameterCount":len(used),"demonstratedDirectParameters":direct_used,"undemonstratedDirectParameters":sorted(set(required_direct_params)-set(direct_used)),"directApiCoveragePercent":round(len(direct_used)/len(required_direct_params)*100,1) if required_direct_params else (100.0 if tag_found else 0.0),"demonstratedInheritedParameters":inherited_used,"undemonstratedInheritedParameters":sorted(set(inherited_params)-set(inherited_used)),"inheritedApiCoveragePercent":round(len(inherited_used)/len(inherited_params)*100,1) if inherited_params else 100.0,"undemonstratedParameters":sorted(set(params)-set(used)-set(deprecated_direct_params)),"undemonstratedEventParameters":sorted(set(callbacks)-set(used)),"apiCoveragePercent":round(len(direct_used)/len(required_direct_params)*100,1) if required_direct_params else (100.0 if tag_found else 0.0),"status":status,"exception":exception,"runtime":{"directUrl":"not-run","refresh":"not-run","renderModes":[],"browsers":[]},"evidence":{"demoRouteHint":c.get("demoRoute"),"consumerExampleHint":c.get("consumerExample"),"documentationRoute":c.get("documentationRoute"),"skillRoute":c.get("skillRoute"),"designRoute":c.get("designRoute")}})
    nav=re.findall(r'\bHref="([^"]+)"',SIDE.read_text(encoding="utf-8-sig")); broken=sorted({h for h in nav if h.startswith("components/") and "/"+h.strip("/") not in routes})
    public=[r for r in rows if r["classification"]=="public-candidate"]; pub=Counter(r["status"] for r in public); allc=Counter(r["status"] for r in rows)
    ledger={"schemaVersion":2,"issue":421,"baseBranch":"bluent-v3","sourceInventory":repo_relative(INV),"sourceInventoryStatus":inventory.get("status"),"sourceInventoryRecordCount":len(inventory["components"]),"sourceInventoryFamilyCount":inventory.get("retrievalFamiliesTotal"),"compiledContractSource":repo_relative(CONTRACTS),"compiledContractRecordCount":len(contracts),"pilotCount":18,"pilotFamilyQueueCount":66,"pilotAcceptanceStatus":"pilot_incomplete","counts":{"allSourceRecords":len(rows),"publicCandidates":len(public),"nonPublicReviewRecords":len(rows)-len(public),"publicStatuses":dict(pub),"allStatuses":dict(allc),"dedicatedRoute":pub["dedicated-route-api-partial"]+pub["dedicated-route-direct-api-verified"],"directApiVerified":pub["dedicated-route-direct-api-verified"],"apiPartial":pub["dedicated-route-api-partial"],"embeddedOnly":pub["embedded-only"],"missing":pub["missing"],"routeTagMissing":pub["route-tag-missing"],"publicOwnerComposedContextVerified":pub["owner-composed-context-verified"],"publicExceptionCandidates":pub["exception-review-required"],"nonPublicExceptionReview":sum(r["status"]=="exception-review-required" and r["classification"]!="public-candidate" for r in rows)},"routeAudit":{"totalDemoRoutes":len(routes),"duplicateRoutes":duplicates,"navigationComponentLinkCount":len([h for h in nav if h.startswith("components/")]),"brokenNavigationLinks":broken},"decision":"incomplete_not_accepted","families":rows}
    errors=[]
    if len(contracts)!=EXPECTED_COMPILED_CONTRACT_COUNT: errors.append(f"compiled contract record count changed: expected {EXPECTED_COMPILED_CONTRACT_COUNT}, found {len(contracts)}")
    if duplicates: errors.append(f"duplicate Razor routes: {sorted(duplicates)}")
    if broken: errors.append(f"broken Component navigation links: {broken}")
    for r in rows:
        if not r["sourceExists"]: errors.append(f"source file missing: {r['source']}")
        if r["classification"]=="public-candidate" and not r["componentIssue"]: errors.append(f"public component has no owning issue: {r['markupName']}")
        if r["status"]=="route-tag-missing": errors.append(f"route {r['route']} does not render {r['markupName']}")
        if r["status"]=="missing": errors.append(f"missing route for issue #{r['componentIssue']} {r['markupName']}; expected {r['requestedRoute']}")
        if r["status"]=="exception-review-required":
            e=r.get("exception")
            if not e or not e.get("reason") or not e.get("evidence"): errors.append(f"exception lacks documented reason/evidence: issue #{r['componentIssue']} {r['markupName']}")
            if e and e.get("disposition")=="approved_architecture_pattern": errors.append(f"approved architecture pattern has incomplete owner approval: issue #{r['componentIssue']} {r['markupName']}")
        if r["status"]=="owner-composed-context-verified":
            e=r.get("exception") or {}; approval=e.get("approval") or {}
            if not e.get("reason") or not e.get("evidence") or not e.get("consumerEntryPoint") or approval.get("decision")!="approved":
                errors.append(f"owner-composed route lacks approved consumer contract evidence: issue #{r['componentIssue']} {r['markupName']}")
    return ledger,errors
def catalog_source(ledger):
    entries=[r for r in ledger["families"] if r["classification"]=="public-candidate"]
    out=[
        "// <auto-generated />",
        "// Generated by scripts/quality/audit_v3_component_demos.py. Do not edit by hand.",
        "namespace Bluent.UI.Demo.Pages.Components;",
        "",
        "internal sealed record ComponentDirectoryEntry(string Name,string Family,string Package,int Issue,string Route,string Status,string ApiSummary);",
        "",
        "internal static class ComponentDirectoryData",
        "{",
        "    internal static readonly ComponentDirectoryEntry[] Entries =",
        "    ["
    ]
    for row in sorted(entries,key=lambda x:(x["family"],x["markupName"])):
        values = [
            json.dumps(row["markupName"], ensure_ascii=False),
            json.dumps(row["family"], ensure_ascii=False),
            json.dumps(row["package"], ensure_ascii=False),
            str(int(row["componentIssue"] or 0)),
            json.dumps(row["route"] or "", ensure_ascii=False),
            json.dumps(row["status"], ensure_ascii=False),
            json.dumps(
                f"Consumer surface · {row['exception'].get('consumerEntryPoint', 'approved composition')}"
                if row["status"] == "owner-composed-context-verified"
                else f"{row['directApiParameterCount']} direct / {row['inheritedApiParameterCount']} inherited · {row['eventParameterCount']} callbacks",
                ensure_ascii=False,
            )
        ]
        out.append("        new(" + ", ".join(values) + "),")
    out.extend(["    ];", "}", ""])
    return "\n".join(out)

def main():
    ap=argparse.ArgumentParser(); ap.add_argument("--write",action="store_true"); ap.add_argument("--check",action="store_true"); args=ap.parse_args()
    ledger,errors=build(); lt=json.dumps(ledger,ensure_ascii=False,indent=2)+"\n"; ct=catalog_source(ledger)
    if args.write: LEDGER.write_text(lt,encoding="utf-8"); CATALOG.write_text(ct,encoding="utf-8")
    else:
        for p,want in ((LEDGER,lt),(CATALOG,ct)):
            if not p.exists() or p.read_text(encoding="utf-8")!=want: errors.append(f"generated file stale: {p.relative_to(ROOT)}")
    print(json.dumps({"issue":421,"counts":ledger["counts"],"routes":ledger["routeAudit"],"errors":errors},ensure_ascii=False,indent=2))
    return 1 if args.check and errors else 0
if __name__=="__main__": sys.exit(main())
