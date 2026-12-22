#!/usr/bin/env python3
"""Compare Bluent package static-web-asset routes for the #424 Before/After consumers."""
from __future__ import annotations
import argparse, hashlib, json, re
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
PACKAGE_PREFIXES = ("Bluent.UI", "Bluent.Core", "Bluent.UI.Charts", "Bluent.UI.Diagrams", "Bluent.UI.Utilities")
ASSET_EXTENSIONS = {".css", ".js", ".mjs", ".svg", ".woff", ".woff2", ".ttf", ".otf"}
class LinkParser(HTMLParser):
    def __init__(self): super().__init__(); self.stylesheets=[]; self.scripts=[]
    def handle_starttag(self, tag, attrs):
        attrs=dict(attrs)
        if tag=="link" and "stylesheet" in (attrs.get("rel") or "").split(): self.stylesheets.append(attrs.get("href"))
        if tag=="script" and attrs.get("src"): self.scripts.append(attrs["src"])
def digest(path: Path) -> str:
    h=hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda:f.read(1024*1024),b""): h.update(chunk)
    return h.hexdigest()
def css_inventory(path: Path) -> dict:
    source=path.read_text(encoding="utf-8",errors="replace")
    variables=sorted(set(re.findall(r"--[a-zA-Z0-9_-]+(?=\s*:)",source)))
    classes=sorted(set(re.findall(r"\.([_a-zA-Z][-_a-zA-Z0-9]*)",source)))
    selectors=sorted(set(re.findall(r"(?:^|})\s*([^{}]+)\s*\{",source)))
    return {"bytes":path.stat().st_size,"sha256":digest(path),"cssVariables":variables,"classNames":classes,
            "classNameCount":len(classes),"selectorBlockCount":len(selectors)}
def stable_asset_identity(package: str, relative: str) -> str:
    """Return a package-relative asset ID independent of OS/cache paths."""
    normalized = relative.replace("\\", "/")
    return f"package://{package}/{PurePosixPath(normalized).as_posix()}"
def snapshot(folder: Path) -> dict:
    manifest=json.loads((folder/"obj/Release/net10.0/staticwebassets.build.json").read_text())
    endpoints=json.loads((folder/"obj/Release/net10.0/staticwebassets.build.endpoints.json").read_text())
    assets={}
    for item in manifest.get("Assets",[]):
        package=item.get("SourceId","")
        if not package.startswith(PACKAGE_PREFIXES): continue
        relative=item.get("RelativePath","")
        if Path(relative).suffix.lower() not in ASSET_EXTENSIONS: continue
        path=Path(item["Identity"])
        record={"package":package,"basePath":item.get("BasePath"),"relativePath":relative.replace("\\", "/"),"identity":stable_asset_identity(package, relative),"exists":path.is_file()}
        if path.is_file():
            record.update({"bytes":path.stat().st_size,"sha256":digest(path)})
            if path.suffix.lower()==".css": record["css"]=css_inventory(path)
        assets[f"{package}/{relative}"]=record
    routes={}
    for endpoint in endpoints.get("Endpoints",[]):
        route=endpoint.get("Route","")
        if not route.startswith("_content/Bluent."): continue
        headers={x["Name"].lower():x["Value"] for x in endpoint.get("ResponseHeaders",[])}
        props={x["Name"].lower():x["Value"] for x in endpoint.get("EndpointProperties",[])}
        routes[route]={"assetFile":endpoint.get("AssetFile"),"contentType":headers.get("content-type"),
                       "contentLength":headers.get("content-length"),"fingerprint":props.get("fingerprint"),"integrity":props.get("integrity")}
    parser=LinkParser(); parser.feed((folder/"wwwroot/index.html").read_text(encoding="utf-8"))
    return {"project":folder.name,"assets":assets,"routes":routes,"consumerStylesheetOrder":parser.stylesheets,"consumerScriptOrder":parser.scripts}
def main() -> int:
    ap=argparse.ArgumentParser(description=__doc__); ap.add_argument("--before",type=Path,required=True); ap.add_argument("--after",type=Path,required=True); ap.add_argument("--output",type=Path,required=True); args=ap.parse_args()
    before,after=snapshot(args.before),snapshot(args.after); old,new=before["assets"],after["assets"]; deltas=[]
    for key in sorted(old.keys()|new.keys()):
        a,b=old.get(key),new.get(key)
        if a is None or b is None: deltas.append({"asset":key,"change":"Added" if a is None else "Removed"})
        elif a.get("sha256")!=b.get("sha256"): deltas.append({"asset":key,"change":"Content changed","beforeSha256":a.get("sha256"),"afterSha256":b.get("sha256"),"beforeBytes":a.get("bytes"),"afterBytes":b.get("bytes")})
    report={"scope":"Compiled NuGet static-web-asset manifest + endpoint comparison; does not prove browser-computed cascade/layout.","before":before,"after":after,"assetDeltas":deltas,"stylesheetOrderChanged":before["consumerStylesheetOrder"]!=after["consumerStylesheetOrder"],"routeChanges":sorted(set(before["routes"])^set(after["routes"]))}
    args.output.parent.mkdir(parents=True,exist_ok=True); args.output.write_text(json.dumps(report,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
    print(json.dumps({"beforeAssetCount":len(old),"afterAssetCount":len(new),"assetDeltas":len(deltas),"beforeRouteCount":len(before["routes"]),"afterRouteCount":len(after["routes"]),"stylesheetOrderChanged":report["stylesheetOrderChanged"],"routeChanges":len(report["routeChanges"])},indent=2)); return 0
if __name__=="__main__": raise SystemExit(main())
