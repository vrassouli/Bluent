import json
import re
from collections import defaultdict
from pathlib import Path
import build_bluent_consumer_bundle as b

ROOT=b.ROOT
PKG=b.PACKAGE_IDS
REL={
"AccordionPanel":("Accordion","nested-child","AccordionPanel belongs inside Accordion content."),
"ActionCard":("ActionCardGroup","nested-child","ActionCard is a member of ActionCardGroup."),
"BreadcrumbItem":("Breadcrumb","nested-child","BreadcrumbItem is rendered by Breadcrumb."),
"CardContent":("Card","nested-child","CardContent is a Card content slot."),
"CardFloatingAction":("Card","nested-child","CardFloatingAction is a Card action slot."),
"CardFooter":("Card","nested-child","CardFooter is a Card footer slot."),
"CardHeader":("Card","nested-child","CardHeader is a Card header slot."),
"CardPreview":("Card","nested-child","CardPreview is a Card preview slot."),
"DataGridColumn":("DataGrid","nested-child","DataGridColumn is supplied through DataGrid.Columns."),
"DrawerContent":("Drawer","service-content","DrawerContent is hosted by Drawer; service workflows use IDrawerService."),
"ListItem":("ItemsList","nested-child","ListItem is an ItemsList child."),
"MenuItem":("MenuList","nested-child","MenuItem is a MenuList command item."),
"MenuItemGroup":("MenuList","nested-child","MenuItemGroup groups MenuList items."),
"MenuDivider":("MenuList","nested-child","MenuDivider separates MenuList items."),
"NavItem":("NavList","nested-child","NavItem is a NavList entry."),
"Radio":("RadioGroup","nested-child","Radio is a RadioGroup option."),
"Tab":("TabList","nested-child","Tab is a TabList entry."),
"TreeItem":("Tree","nested-child","TreeItem is a Tree node."),
"WizardStep":("Wizard","nested-child","WizardStep is a Wizard step."),
"ToolbarButton":("Toolbar","nested-child","ToolbarButton is a Toolbar action."),
"ToolbarButtonItem":("Toolbar","nested-child","ToolbarButtonItem is a Toolbar action item."),
"ToolbarDivider":("Toolbar","nested-child","ToolbarDivider separates Toolbar action groups."),
"RedoToolbarButton":("Toolbar","nested-child","RedoToolbarButton is a specialized Toolbar action."),
"SaveToolbarButton":("Toolbar","nested-child","SaveToolbarButton is a specialized Toolbar action."),
"UndoToolbarButton":("Toolbar","nested-child","UndoToolbarButton is a specialized Toolbar action."),
"MdiTab":("MdiTabList","nested-child","MdiTab is rendered by MdiTabList."),
"MdiTabToolbarItem":("MdiTab","nested-child","MdiTabToolbarItem contributes commands to its MdiTab."),
"Colors":("Chart","nested-child","Colors is Chart composition content."),
"Dataset":("Chart","nested-child","Dataset supplies a Chart series."),
"Legend":("Chart","nested-child","Legend configures the Chart legend."),
"Subtitle":("Chart","nested-child","Subtitle supplies the Chart subtitle."),
"Title":("Chart","nested-child","Title supplies the Chart title."),
"Tooltip":("Chart","nested-child","Tooltip configures Chart data-point tooltips, not general control tooltips."),
"XScale":("Chart","nested-child","XScale configures the Chart horizontal axis."),
"YScale":("Chart","nested-child","YScale configures the Chart vertical axis."),
"Circle":("DrawingCanvas","nested-shape","Circle is rendered inside DrawingCanvas or Diagram."),
"Line":("DrawingCanvas","nested-shape","Line is rendered inside DrawingCanvas or Diagram."),
"Rect":("DrawingCanvas","nested-shape","Rect is rendered inside DrawingCanvas or Diagram."),
}
ROLES={
"Containers":("shared-overlay-host","Mount once in the interactive layout/DI scope for service-driven overlays."),
"DockContainer":("dock-host","Presents active panel content for a named dock area."),
"DockBar":("dock-navigation","Presents navigation/actions for a named dock area."),
"DockPanel":("registered-panel-content","Registers content with IDockService; it is not a generic visual shell."),
"DrawingCanvas":("drawing-host","Root drawing surface for drawing primitives."),
"Diagram":("specialized-drawing-surface","Diagram specializes the drawing surface for diagram elements."),
"MasterContainer":("composition-container","Use only in the documented master/detail composition."),
}
PRIMARY={"ActionCard":"ActionCardGroup","Dialog":"Dialog","DockPanel":"DockContainer","Hierarchy":"HierarchyTreeBrowser","List":"ItemsList","MdiTab":"MdiTabList","Shapes":"DrawingCanvas","ToolbarButtons":"Toolbar"}
SPECIAL={
"Tooltip":("inherited-feature-and-service-only","General Bluent tooltip behavior is exposed through inherited BluentUiComponentBase tooltip parameters and ITooltipService; TooltipContainer and TooltipSurface are infrastructure, not standalone widgets.","references/services-theme-and-utilities.md"),
"Overflow":("abstract-shared-base-only","Overflow behavior is inherited through OverflowItemComponentBase. There is no standalone Overflow widget; use the owning Toolbar or TabList composition.","references/foundations-shared-base-contracts.md"),
}
REPLACEMENTS={
"BluentDynamicComponent":"Use the documented owning Bluent component or Blazor DynamicComponent for application-level dynamic rendering.",
"DialogContainer":"Mount Containers and use Dialog or IDialogService.","DialogDefaultContent":"Use Dialog and provide consumer-owned content.",
"MessageBoxDefaultContent":"Use IDialogService.ShowMessageBoxAsync.","DrawerContainer":"Mount Containers and use Drawer or IDrawerService.",
"PopoverContainer":"Mount Containers and use Popover or IPopoverService.","PopoverContainerBase":"Use Popover; the base type is not a consumer composition target.",
"PopoverSurface":"Use Popover content slots.","TooltipContainer":"Use inherited Tooltip parameters or ITooltipService.",
"TooltipSurface":"Use inherited Tooltip parameters or ITooltipService.","ToastContainer":"Mount Containers and use Toast or IToastService.",
"ToastDefaultContent":"Use IToastService or Toast content.","CursorLocation":"Use Diagram or DrawingCanvas; cursor rendering is owned by the drawing surface.",
"DataGridCell":"Use DataGrid and DataGridColumn; the cell renderer is grid-owned.","DataGridRow":"Use DataGrid; the row renderer is grid-owned.",
"DateFieldPicker":"Use DateField; its picker is an implementation detail.","HierarchyTreeItem":"Use HierarchyTreeBrowser; its tree-item renderer is owner-composed.",
"TabListTabItem":"Use TabList and Tab; the internal tab item is owner-composed.",
}
FAMILY_REPLACE={"DataGrid":"DataGrid","DateField":"DateField","PropertyEditor":"PropertyEditor","SplitPanel":"SplitPanelContainer","Diagram":"Diagram / DrawingCanvas","Hierarchy":"HierarchyTreeBrowser / HierarchyItemBrowser","TabList":"TabList / Tab","MenuList":"MenuList","Card":"Card and documented content slots","Dialog":"Containers / Dialog / IDialogService","Drawer":"Containers / Drawer / IDrawerService","Popover":"Containers / Popover / IPopoverService","Tooltip":"Inherited Tooltip parameters / ITooltipService","Toast":"Containers / Toast / IToastService","DockPanel":"DockContainer / DockBar / DockPanel","Shapes":"DrawingCanvas / Diagram","Overflow":"Toolbar / TabList and OverflowItemComponentBase"}

def simple(value):
    if not value: return None
    value=str(value).split(",",1)[0].strip()
    value=value.replace("System.Nullable"+chr(96)+"1<","").rstrip(">")
    value=re.sub(r"<.*$","",value)
    value=re.sub("["+chr(96)+r"]\d+$","",value)
    return value.rsplit(".",1)[-1].rstrip("?")

def package(path):
    for part in path.parts:
        if part in PKG: return PKG[part]
    return "unknown"

def namespace(path):
    text=path.read_text(encoding="utf-8-sig",errors="replace")
    m=re.search(r"^\s*namespace\s+([\w.]+)\s*[;{]",text,re.M)
    return m.group(1) if m else None

def source_index():
    roots=[ROOT/x for x in ("src/Bluent.Core","src/Bluent.UI","src/Bluent.UI.Charts","src/Bluent.UI.Diagrams","src/Bluent.UI.Utilities")]
    sources={}; enums=[]
    decl=re.compile(r"^\s*public\s+(?:(?:static|sealed|abstract|partial|readonly|ref|unsafe|new)\s+)*(class|interface|enum|struct|record)\s+([A-Za-z_]\w*)",re.M)
    delegate=re.compile(r"^\s*public\s+delegate\s+[^;]+\s+([A-Za-z_]\w*)\s*\(",re.M)
    for root in roots:
        for path in sorted(root.rglob("*.cs")):
            if any(x in {"bin","obj"} for x in path.parts): continue
            text=path.read_text(encoding="utf-8-sig",errors="replace")
            nsm=re.search(r"^\s*namespace\s+([\w.]+)\s*[;{]",text,re.M); ns=nsm.group(1) if nsm else None
            for m in decl.finditer(text):
                kind,name=m.group(1),m.group(2)
                sources.setdefault(name,path); sources.setdefault(f"{ns}.{name}" if ns else name,path)
                if kind!="enum" or "Internal" in path.parts: continue
                left=text.find("{",m.end())
                if left<0: continue
                depth=0; right=-1
                for pos in range(left,len(text)):
                    if text[pos]=="{": depth+=1
                    elif text[pos]=="}":
                        depth-=1
                        if depth==0: right=pos; break
                if right<0: continue
                body=re.sub(r"/\*.*?\*/|//[^\n]*","",text[left+1:right],flags=re.S)
                members=[]
                for token in body.split(","):
                    token=token.strip()
                    if not token: continue
                    item=re.match(r"([A-Za-z_]\w*)\s*(?:=\s*(.+))?$",token,re.S)
                    if item: members.append({"name":item.group(1),"value":item.group(2).strip() if item.group(2) else None})
                enums.append({"name":name,"fullName":f"{ns}.{name}" if ns else name,"namespace":ns,"package":package(path),"source":path.relative_to(ROOT).as_posix(),"members":members,"consumerReferencedBy":[]})
            for m in delegate.finditer(text):
                sources.setdefault(m.group(1),path); sources.setdefault(f"{ns}.{m.group(1)}" if ns else m.group(1),path)
    return sources,sorted(enums,key=lambda x:(x["package"],x["fullName"]))

def base_chain(contract,bases,all_contracts):
    lookup={}
    for item in list(bases.values())+list(all_contracts.values()):
        key=str(item.get("Type") or "").split(",",1)[0].strip()
        key=re.sub(r"<.*$","",key)
        if key: lookup.setdefault(key,item)
    current=str(contract.get("BaseType") or "").split(",",1)[0].strip()
    current=re.sub(r"<.*$","",current)
    chain=[]; seen=set()
    while current and current not in seen:
        seen.add(current); chain.append(current)
        item=lookup.get(current)
        if not item: break
        current=str(item.get("BaseType") or "").split(",",1)[0].strip()
        current=re.sub(r"<.*$","",current)
    return chain

def inherited_properties(contract, bases, all_contracts):
    lookup = {}
    for entry in list(bases.values()) + list(all_contracts.values()):
        type_name = str(entry.get("Type") or "").split(",", 1)[0].strip()
        type_name = re.sub(r"<.*$", "", type_name)
        if type_name:
            lookup.setdefault(type_name, entry)
    result = {}
    for type_name in base_chain(contract, bases, all_contracts):
        owner = lookup.get(type_name)
        if not owner:
            continue
        for name, signature in (owner.get("Properties") or {}).items():
            result.setdefault(name, signature)
    return result


def input_base_value_type(contract, bases, all_contracts, generic_parameters):
    lookup = {}
    for entry in list(bases.values()) + list(all_contracts.values()):
        type_name = str(entry.get("Type") or "").split(",", 1)[0].strip()
        type_name = re.sub(r"<.*$", "", type_name)
        if type_name:
            lookup.setdefault(type_name, entry)
    current = str(contract.get("BaseType") or "").split(",", 1)[0].strip()
    seen = set()
    while current and current not in seen:
        seen.add(current)
        type_name = re.sub(r"<.*$", "", current)
        match = re.search(r"<(.+)>$", current)
        args = [x.strip() for x in match.group(1).split(",")] if match else []
        if type_name.startswith("Microsoft.AspNetCore.Components.Forms.InputBase"):
            value_type = args[0] if args else (generic_parameters[0] if generic_parameters else "TValue")
            if value_type.startswith("!"):
                value_type = generic_parameters[0] if generic_parameters else "TValue"
            return value_type
        owner = lookup.get(type_name)
        if not owner:
            break
        base_type = str(owner.get("BaseType") or "").split(",", 1)[0].strip()
        for index, value in enumerate(args):
            base_type = base_type.replace(f"!{index}", value)
        current = base_type
    return None


def parameter_rows(props, cascading):
    result = []
    for name, signature in props.items():
        parsed = b.parse_prop(signature)
        attrs = parsed.get("attributes") or []
        is_cascading = "CascadingParameterAttribute" in attrs
        is_parameter = "ParameterAttribute" in attrs
        if cascading and not is_cascading:
            continue
        if not cascading and (not is_parameter or is_cascading):
            continue
        result.append({
            "name": name,
            "type": parsed.get("type"),
            "attributes": attrs,
            "defaultValue": None,
            "editorRequired": bool(parsed.get("editorRequired")),
            "kind": parsed.get("kind") or "parameter",
            "defaultStatus": "not-explicitly-initialized",
            "defaultSource": None,
            "enumType": None,
            "enumMembers": [],
        })
    return result


def initializer(path,name):
    if not path or not path.is_file(): return None
    text=path.read_text(encoding="utf-8-sig",errors="replace")
    m=re.search(r"\b"+re.escape(name)+r"\s*\{\s*get\s*;\s*(?:private\s+)?(?:set|init)\s*;\s*\}\s*=\s*([^;\n]+);",text,re.S)
    return m.group(1).strip() if m else None

def generic(path,clr_type):
    if not path or not path.is_file(): return {"parameters":[],"constraints":[]}
    text=path.read_text(encoding="utf-8-sig",errors="replace")
    name=simple(clr_type)
    arity_match=re.search(chr(96)+r"(\d+)$",str(clr_type or ""))
    target_arity=int(arity_match.group(1)) if arity_match else 0
    declarations=list(re.finditer(r"\b(?:class|struct|interface)\s+"+re.escape(name)+r"(?P<g>\s*<[^>{}]+>)?(?P<t>[^{};]*)\{",text,re.S))
    if not declarations: return {"parameters":[],"constraints":[]}
    matching=[]
    for declaration in declarations:
        raw=(declaration.group("g") or "").strip()
        params=[x.strip().split()[-1] for x in raw[1:-1].split(",") if x.strip()] if raw else []
        if len(params)==target_arity: matching.append((declaration,params))
    declaration,params=(matching or [(declarations[0],[])])[0]
    return {"parameters":params,"constraints":[x.strip() for x in re.findall(r"\bwhere\s+([^\n{]+)",declaration.group("t") or "")]}



def resolve_inherited_parameter_types(items, contract, bases, all_contracts):
    lookup = {}
    for entry in list(bases.values()) + list(all_contracts.values()):
        type_name = str(entry.get("Type") or "").split(",", 1)[0].strip()
        if type_name:
            lookup.setdefault(type_name, entry)
    chain = base_chain(contract, bases, all_contracts)
    for item in items:
        if item.get("type"):
            continue
        for type_name in chain:
            owner = lookup.get(type_name)
            signature = (owner.get("Properties") or {}).get(item.get("name")) if owner else None
            if not signature:
                continue
            parsed = b.parse_prop(signature)
            if parsed.get("type"):
                item["type"] = parsed["type"]
                item["attributes"] = parsed.get("attributes") or []
                item["kind"] = parsed.get("kind") or item.get("kind")
                item["editorRequired"] = bool(parsed.get("editorRequired"))
                break


def enrich_params(items,src,base_sources,enums):
    for item in items:
        candidates=([src] if item.get("kind")!="cascading-parameter" else [])+base_sources
        value=None; value_src=None
        for path in candidates:
            value=initializer(path,item["name"])
            if value is not None: value_src=path; break
        item["defaultValue"]=value
        item["defaultStatus"]="source-initializer" if value is not None else ("required" if item.get("editorRequired") else "not-explicitly-initialized")
        item["defaultSource"]=value_src.relative_to(ROOT).as_posix() if value_src else None
        enum=enums.get(simple(item.get("type")))
        item["enumType"]=enum["fullName"] if enum else None
        item["enumMembers"]=enum["members"] if enum else []

def component_relation(item,type_map):
    name=item["markupName"]
    if name in REL:
        parent,kind,reason=REL[name]; return {"kind":kind,"parentComponent":parent,"reason":reason}
    for param in item.get("api",{}).get("cascadingParameters",[]):
        parent=type_map.get(param.get("type")) or type_map.get(simple(param.get("type")))
        if parent and parent!=name:
            return {"kind":"nested-child","parentComponent":parent,"reason":f"{name} receives its owner through a cascading parameter from {parent}."}
    if name in ROLES:
        kind,reason=ROLES[name]; return {"kind":kind,"parentComponent":None,"reason":reason}
    return {"kind":"standalone-component","parentComponent":None,"reason":"No parent component is declared by the audited consumer contract."}



def make_families(rows,components):
    grouped=defaultdict(list)
    for row in rows:
        if row.get("family"): grouped[row["family"]].append(row)
    by_name={x["markupName"]:x for x in components}; result=[]
    for family,members in sorted(grouped.items()):
        public=[x for x in members if x.get("classification")=="public-candidate"]
        excluded=[x for x in members if x.get("classification")!="public-candidate"]
        special=SPECIAL.get(family); primary_name=PRIMARY.get(family)
        if not primary_name:
            names={x.get("markupName") for x in public}
            primary_name=family if family in names else next((x.get("markupName") for x in public if by_name.get(x.get("markupName"),{}).get("relationship",{}).get("parentComponent") is None),None)
        primary=by_name.get(primary_name) if primary_name else None
        if special: disposition,summary,ref=special
        else:
            disposition="public-consumer-family" if public else "excluded-only-family"
            summary="Select the primary component, then load only the child/component references required by the composition."
            ref=primary.get("reference") if primary else "references/foundations-public-api-types.md"
        result.append({
            "family":family,"packages":sorted({PKG.get(x.get("package"),x.get("package")) for x in members}),
            "sourceEntryCount":len(members),"publicCandidateCount":len(public),"excludedEntryCount":len(excluded),
            "disposition":disposition,"summary":summary,"parentFamily":{"Shapes":"Diagram","ToolbarButtons":"Toolbar"}.get(family),
            "primaryComponent":primary_name,"primaryReference":ref,"primaryDemoRoute":primary.get("demo",{}).get("route") if primary else None,
            "components":[{"markupName":x.get("markupName"),"contractKey":x.get("contractKey"),"reference":by_name.get(x.get("markupName"),{}).get("reference"),"relationship":by_name.get(x.get("markupName"),{}).get("relationship"),"demoRoute":x.get("route")} for x in sorted(public,key=lambda z:str(z.get("markupName","")).casefold())],
            "excludedTypes":[x.get("markupName") for x in sorted(excluded,key=lambda z:str(z.get("markupName","")).casefold())],
        })
    return result

def api_catalog(sources,enums,components,bases,contracts):
    specs=[
    ("IBluentTheme","Bluent.UI","Bluent.UI.Interops.Abstractions","AddBluentUI","theme-direction-service","references/services-theme-and-utilities.md"),
    ("IDialogService","Bluent.UI","Bluent.UI.Services.Abstractions","AddBluentUI","overlay-service","references/services-overlay-api.md"),
    ("IDrawerService","Bluent.UI","Bluent.UI.Services.Abstractions","AddBluentUI","overlay-service","references/services-overlay-api.md"),
    ("IPopoverService","Bluent.UI","Bluent.UI.Services.Abstractions","AddBluentUI","overlay-service","references/services-overlay-api.md"),
    ("ITooltipService","Bluent.UI","Bluent.UI.Services.Abstractions","AddBluentUI","overlay-service","references/services-theme-and-utilities.md"),
    ("IToastService","Bluent.UI","Bluent.UI.Services.Abstractions","AddBluentUI","feedback-service","references/services-overlay-api.md"),
    ("IDockService","Bluent.UI","Bluent.UI.Services.Abstractions","AddBluentUI","dock-service","references/services-dock-and-property-editor.md"),
    ("IDomHelper","Bluent.UI","Bluent.UI.Services.Abstractions","AddBluentUI","low-level-dom-interop","references/services-dom-interop.md"),
    ("IPropertyEditorProvider","Bluent.UI","Bluent.UI.Services.Abstractions","consumer-defined","property-editor-extension","references/services-dock-and-property-editor.md"),
    ("IPropertyEditorTypeRegistry","Bluent.UI","Bluent.UI.Services.Abstractions","consumer-defined","property-editor-extension","references/services-dock-and-property-editor.md"),
    ("IMdiService","Bluent.UI.Utilities","Bluent.UI.Utilities.Abstractions","AddBluentUtilities","mdi-service","references/services-theme-and-utilities.md"),
    ("IBusyIndicator","Bluent.UI.Utilities","Bluent.UI.Utilities.Abstractions","AddBluentUtilities","busy-indicator-service","references/services-theme-and-utilities.md")]
    services=[{"name":n,"package":PKG[p],"namespace":ns,"registeredBy":reg,"registrationLifetime":"Scoped by default" if reg.startswith("AddBluent") else None,"kind":kind,"consumerSelectable":True,"reference":ref} for n,p,ns,reg,kind,ref in specs]
    registrations=[
    {"method":"AddBluentUI","declaringType":"Bluent.UI.Extensions.ServiceCollectionExtensions","namespace":"Bluent.UI.Extensions","package":"Bluent.UI","signature":"IServiceCollection AddBluentUI(this IServiceCollection services, ServiceLifetime lifetime = ServiceLifetime.Scoped)","defaultLifetime":"Scoped","registers":["IBluentTheme","IDomHelper","IDialogService","IDrawerService","IPopoverService","IToastService","ITooltipService","IDockService"],"additionalBehavior":["AddLocalization","internal scoped ContainersHostRegistry"],"reference":"references/foundations-installation.md"},
    {"method":"AddBluentUtilities","declaringType":"Bluent.UI.Utilities.Extensions.ServiceCollectionExtensions","namespace":"Bluent.UI.Utilities.Extensions","package":"Bluent.UI.Utilities","signature":"IServiceCollection AddBluentUtilities(this IServiceCollection services, ServiceLifetime lifetime = ServiceLifetime.Scoped)","defaultLifetime":"Scoped","registers":["IMdiService","IBusyIndicator"],"reference":"references/services-theme-and-utilities.md"},
    {"method":"AddService<TService,TImplementation>","declaringType":"Bluent.UI.Extensions.ServiceCollectionExtensions","namespace":"Bluent.UI.Extensions","package":"Bluent.UI","signature":"void AddService<TService,TImplementation>(this IServiceCollection services, ServiceLifetime lifetime)","defaultLifetime":"caller-supplied","registers":[],"usagePolicy":"Low-level public helper; prefer AddBluentUI or AddBluentUtilities.","reference":"references/foundations-installation.md"}]
    config_names=["DialogConfiguration","DrawerConfiguration","ToastConfiguration","PopoverConfiguration","DialogConfigurator","DrawerConfigurator","ToastConfigurator","PopoverSettings","TooltipSettings","PortalThemeScope"]
    configs=[]
    for name in config_names:
        path=sources.get(name)
        if not path: continue
        text=path.read_text(encoding="utf-8-sig",errors="replace")
        access=re.findall(r"\b(public|internal|protected|private)\s+"+re.escape(name)+r"\s*\(",text)
        ctors=re.findall(r"\bpublic\s+"+re.escape(name)+r"\s*\(([^)]*)\)",text)
        props=re.findall(r"\bpublic\s+[\w?.<>,\[\]\s]+\s+([A-Za-z_]\w*)\s*\{\s*get\s*;",text)
        configs.append({"name":name,"namespace":namespace(path),"package":package(path),"source":path.relative_to(ROOT).as_posix(),"publicConstructors":ctors,"publicProperties":sorted(set(props)),"consumerCreatable":bool(ctors) or not access})
    data_specs=[
    ("IMdiDocument","Application document contract implemented by MDI document components."),
    ("IMdiTab","Public MDI tab identity contract."),
    ("DocumentToolbarItem","Abstract base for document toolbar commands and dividers."),
    ("DocumentToolbarCommand","MDI document command with icon, callback, optional text/tooltip and CanExecute."),
    ("DocumentToolbarDivider","Divider entry in an MDI document toolbar."),
    ("CommandManager","Command manager used by MDI document and toolbar command workflows."),
    ("ICommand","Command contract consumed by CommandManager."),
    ("BatchCommand","Composite command implementation used by the command workflow."),
    ("HierarchyItem","Data model for hierarchy browsers."),
    ("HierarchyRootItem","Root hierarchy data model."),
    ("HierarchyItemSelection","Selection result/model for hierarchy browsers."),
    ("HierarchyPathSelection","Path selection model for hierarchy browsers."),
    ("DropdownOption","Option model used by DropdownSelect."),
    ("SelectedFile","File selection result returned by FileSelect."),
    ("FilteredItemsProviderDelegate","Filtered DropdownList item-provider delegate."),
    ("ReadHierarchyItemsDelegate","Hierarchy browser data-provider delegate."),
    ("IconDefinition","Icon descriptor used by Icon and MDI document contracts."),
    ("DomRect","Browser geometry value returned by IDomHelper."),
    ("DockAreaUpdateEventArgs","IDockService event payload."),
    ("DockPanelUnregisteredEventArgs","IDockService panel-unregistration event payload.")]
    data=[]
    for name,purpose in data_specs:
        path=sources.get(name)
        if path: data.append({"name":name,"package":package(path),"namespace":namespace(path),"source":path.relative_to(ROOT).as_posix(),"purpose":purpose})
    enum_by_name={x["name"]:x for x in enums}
    for component in components:
        for param in component["api"]["directParameters"]+component["api"]["inheritedParameters"]+component["api"]["cascadingParameters"]:
            enum=enum_by_name.get(simple(param.get("type")))
            if enum: enum["consumerReferencedBy"].append(component["markupName"])
    for enum in enums: enum["consumerReferencedBy"]=sorted(set(enum["consumerReferencedBy"]))
    base_records=[]
    for key,base in bases.items():
        name=base.get("Type",key); path=sources.get(simple(name)); derived=[]
        for component in components:
            contract=contracts.get(component["evidence"]["contractKey"],{})
            if name in base_chain(contract,bases,contracts): derived.append(component["markupName"])
        base_records.append({"contractKey":key,"type":name,"namespace":name.rsplit(".",1)[0] if "." in name else None,"baseType":base.get("BaseType"),"abstract":base.get("IsAbstract"),"properties":base.get("Properties") or {},"methods":base.get("Methods") or [],"source":path.relative_to(ROOT).as_posix() if path else None,"derivedConsumerComponents":sorted(set(derived)),"reference":"references/foundations-shared-base-contracts.md"})
    return {"services":services,"registrations":registrations,"configurations":configs,"dataTypes":data,"enums":enums,"sharedBaseContracts":base_records}

def render_bases(records):
    out=["# Shared base contracts — Bluent 3.0.0","","These are inherited contracts, not standalone widgets. Their parameters are included in component references where applicable.",""]
    for x in records:
        out.extend([f"## {x['type']}","",f"- Base type: {x.get('baseType')}",f"- Abstract: {x.get('abstract')}",f"- Source: {x.get('source')}","","### Public properties",""])
        for name,signature in sorted((x.get("properties") or {}).items()): out.append(f"- {name} — {b.parse_prop(signature).get('type')}")
        out.extend(["","### Derived consumer components",""]); out.extend(f"- {name}" for name in x["derivedConsumerComponents"])
        if not x["derivedConsumerComponents"]: out.append("- No directly mapped component in the GA consumer inventory.")
        out.append("")
    out.extend(["## Consumer rules","","- BluentComponentBase supplies common attributes and component identity behavior.","- BluentUiComponentBase supplies tooltip-related parameters; this is not a standalone Tooltip widget.","- BluentInputComponentBase and BluentFieldComponentBase define shared Blazor input/field behavior; use concrete fields.","- ChartJs, Dataset and Scale are chart composition/base contracts; use concrete chart components.","- OverflowItemComponentBase is abstract shared behavior, not a consumer-created widget."])
    return "\n".join(out)+"\n"

def render_enums(enums):
    out=["# Public enum catalog — Bluent 3.0.0","","Enum names and members are read from the exact GA source tag. Do not infer values from Fluent UI or a later Bluent version.",""]
    for x in enums:
        out.extend([f"## {x['fullName']}","",f"- Package: {x['package']}",f"- Source: {x['source']}",f"- Consumer-referenced by: {', '.join(x['consumerReferencedBy']) if x['consumerReferencedBy'] else 'No direct component parameter reference found in the audited component contract.'}","","| Member | Explicit value |","|---|---|"])
        for m in x["members"]: out.append(f"| {m['name']} | {m['value'] if m['value'] is not None else 'implicit ordinal'} |")
        out.append("")
    return "\n".join(out)+"\n"

def render_types(data,configs,registrations):
    out=["# Public API data types, configuration and DI extensions","","This reference covers consumer-facing CLR contracts outside the Razor component parameter surface.","","## Dependency injection extensions",""]
    for x in registrations:
        out.extend([f"### {x['method']}","",f"- Package: {x['package']}",f"- Namespace: {x['namespace']}",f"- Default lifetime: {x['defaultLifetime']}",f"- Signature: {x['signature']}",f"- Registers: {', '.join(x['registers']) if x['registers'] else 'No Bluent service registrations.'}"])
        if x.get("additionalBehavior"): out.append(f"- Additional behavior: {', '.join(x['additionalBehavior'])}")
        if x.get("usagePolicy"): out.append(f"- Usage: {x['usagePolicy']}")
        out.append("")
    out.extend(["## Configuration and option types",""])
    for x in configs:
        out.extend([f"### {x['name']}","",f"- Namespace: {x['namespace'] or '(global namespace)'}",f"- Package: {x['package']}",f"- Source: {x['source']}",f"- Publicly constructible: {x['consumerCreatable']}"])
        if x["publicConstructors"]: out.append(f"- Public constructors: {'; '.join(x['publicConstructors'])}")
        if x["publicProperties"]: out.append(f"- Public properties: {', '.join(x['publicProperties'])}")
        out.append("")
    out.extend(["## Public data and extension contracts",""])
    for x in data: out.extend([f"### {x['name']}","",f"- Package: {x['package']}",f"- Namespace: {x['namespace']}",f"- Source: {x['source']}",f"- Purpose: {x['purpose']}",""])
    return "\n".join(out)+"\n"

def render_theme():
    return """# Theme, MDI and busy-indicator APIs

## Theme service

IBluentTheme (Bluent.UI.Interops.Abstractions, package Bluent.UI) is registered by AddBluentUI().

~~~csharp
Task<string> GetThemeModeAsync();
Task SetThemeModeAsync(string mode);
Task SetLightThemeModeAsync();
Task SetDarkThemeModeAsync();
Task<string> GetDirectionAsync();
Task SetDirectionAsync(string dir);
Task SetLtrDirectionAsync();
Task SetRtlDirectionAsync();
Task SetThemeAsync(string theme);
~~~

These methods are browser-backed asynchronous operations; do not call them during static rendering.

## Utilities registration

AddBluentUtilities() (Bluent.UI.Utilities.Extensions) has a default ServiceLifetime.Scoped and registers IMdiService and IBusyIndicator. It is separate from AddBluentUI().

## IMdiService and document contracts

Namespace: Bluent.UI.Utilities.Abstractions.

~~~csharp
void OpenDocument<TComponent>(string? id = null, CommandManager? commandManager = null, Dictionary<string, object?>? parameters = null)
    where TComponent : ComponentBase, IMdiDocument;
void TabItemStateHasChanged();
void CloseDocument(string id);
~~~

An application document component implements IMdiDocument:

~~~csharp
CommandManager CommandManager { get; set; }
string Title { get; }
IconDefinition Icon { get; }
List<DocumentToolbarItem> Items { get; }
bool HasChanges { get; }
void OnActivated();
void OnDeactivated();
~~~

DocumentToolbarCommand carries an IconDefinition, Func<Task> OnClick, optional Text/Tooltip, and Func<bool> CanExecute (default true). DocumentToolbarDivider represents a separator. Use the MDI component reference for MdiTab/MdiTabList/MdiTabToolbarItem composition and disposal rules.

## IBusyIndicator

Namespace: Bluent.UI.Utilities.Abstractions. Registered by AddBluentUtilities().

~~~csharp
bool IsBusy { get; }
event EventHandler<BusyIndicatorStatusChangedEventArgs>? StatusChanged;
void SetBusy();
void SetIdeal();
~~~

SetIdeal is the exact public member name in this version. Use try/finally or a disposable application wrapper so each SetBusy() has a matching SetIdeal(). AppBusyIndicator is the visual consumer component.
"""



def make_families(rows,components):
    grouped=defaultdict(list)
    for row in rows:
        if row.get("family"): grouped[row["family"]].append(row)
    by_name={x["markupName"]:x for x in components}; result=[]
    for family,members in sorted(grouped.items()):
        public=[x for x in members if x.get("classification")=="public-candidate"]
        excluded=[x for x in members if x.get("classification")!="public-candidate"]
        special=SPECIAL.get(family); primary_name=PRIMARY.get(family)
        if not primary_name:
            names={x.get("markupName") for x in public}
            primary_name=family if family in names else next((x.get("markupName") for x in public if by_name.get(x.get("markupName"),{}).get("relationship",{}).get("parentComponent") is None),None)
        primary=by_name.get(primary_name) if primary_name else None
        if special: disposition,summary,ref=special
        else:
            disposition="public-consumer-family" if public else "excluded-only-family"
            summary="Select the primary component, then load only the child/component references required by the composition."
            ref=primary.get("reference") if primary else "references/foundations-public-api-types.md"
        result.append({"family":family,"packages":sorted({PKG.get(x.get("package"),x.get("package")) for x in members}),"sourceEntryCount":len(members),"publicCandidateCount":len(public),"excludedEntryCount":len(excluded),"disposition":disposition,"summary":summary,"parentFamily":{"Shapes":"Diagram","ToolbarButtons":"Toolbar"}.get(family),"primaryComponent":primary_name,"primaryReference":ref,"primaryDemoRoute":primary.get("demo",{}).get("route") if primary else None,"components":[{"markupName":x.get("markupName"),"contractKey":x.get("contractKey"),"reference":by_name.get(x.get("markupName"),{}).get("reference"),"relationship":by_name.get(x.get("markupName"),{}).get("relationship"),"demoRoute":x.get("route")} for x in sorted(public,key=lambda z:str(z.get("markupName","")).casefold())],"excludedTypes":[x.get("markupName") for x in sorted(excluded,key=lambda z:str(z.get("markupName","")).casefold())]})
    return result

def api_catalog(sources,enums,components,bases,contracts):
    specs=[
    ("IBluentTheme","Bluent.UI","Bluent.UI.Interops.Abstractions","AddBluentUI","theme-direction-service","references/services-theme-and-utilities.md"),
    ("IDialogService","Bluent.UI","Bluent.UI.Services.Abstractions","AddBluentUI","overlay-service","references/services-overlay-api.md"),
    ("IDrawerService","Bluent.UI","Bluent.UI.Services.Abstractions","AddBluentUI","overlay-service","references/services-overlay-api.md"),
    ("IPopoverService","Bluent.UI","Bluent.UI.Services.Abstractions","AddBluentUI","overlay-service","references/services-overlay-api.md"),
    ("ITooltipService","Bluent.UI","Bluent.UI.Services.Abstractions","AddBluentUI","overlay-service","references/services-theme-and-utilities.md"),
    ("IToastService","Bluent.UI","Bluent.UI.Services.Abstractions","AddBluentUI","feedback-service","references/services-overlay-api.md"),
    ("IDockService","Bluent.UI","Bluent.UI.Services.Abstractions","AddBluentUI","dock-service","references/services-dock-and-property-editor.md"),
    ("IDomHelper","Bluent.UI","Bluent.UI.Services.Abstractions","AddBluentUI","low-level-dom-interop","references/services-dom-interop.md"),
    ("IPropertyEditorProvider","Bluent.UI","Bluent.UI.Services.Abstractions","consumer-defined","property-editor-extension","references/services-dock-and-property-editor.md"),
    ("IPropertyEditorTypeRegistry","Bluent.UI","Bluent.UI.Services.Abstractions","consumer-defined","property-editor-extension","references/services-dock-and-property-editor.md"),
    ("IMdiService","Bluent.UI.Utilities","Bluent.UI.Utilities.Abstractions","AddBluentUtilities","mdi-service","references/services-theme-and-utilities.md"),
    ("IBusyIndicator","Bluent.UI.Utilities","Bluent.UI.Utilities.Abstractions","AddBluentUtilities","busy-indicator-service","references/services-theme-and-utilities.md")]
    services=[{"name":n,"package":PKG[p],"namespace":ns,"registeredBy":reg,"registrationLifetime":"Scoped by default" if reg.startswith("AddBluent") else None,"kind":kind,"consumerSelectable":True,"reference":ref} for n,p,ns,reg,kind,ref in specs]
    registrations=[
    {"method":"AddBluentUI","namespace":"Bluent.UI.Extensions","package":"Bluent.UI","signature":"IServiceCollection AddBluentUI(this IServiceCollection services, ServiceLifetime lifetime = ServiceLifetime.Scoped)","defaultLifetime":"Scoped","registers":["IBluentTheme","IDomHelper","IDialogService","IDrawerService","IPopoverService","IToastService","ITooltipService","IDockService"],"reference":"references/foundations-installation.md"},
    {"method":"AddBluentUtilities","namespace":"Bluent.UI.Utilities.Extensions","package":"Bluent.UI.Utilities","signature":"IServiceCollection AddBluentUtilities(this IServiceCollection services, ServiceLifetime lifetime = ServiceLifetime.Scoped)","defaultLifetime":"Scoped","registers":["IMdiService","IBusyIndicator"],"reference":"references/services-theme-and-utilities.md"},
    {"method":"AddService<TService,TImplementation>","namespace":"Bluent.UI.Extensions","package":"Bluent.UI","signature":"void AddService<TService,TImplementation>(this IServiceCollection services, ServiceLifetime lifetime)","defaultLifetime":"caller-supplied","registers":[],"usagePolicy":"Low-level helper; prefer AddBluentUI or AddBluentUtilities."}]
    config_names=["DialogConfiguration","DrawerConfiguration","ToastConfiguration","PopoverConfiguration","DialogConfigurator","DrawerConfigurator","ToastConfigurator","PopoverSettings","TooltipSettings","PortalThemeScope"]
    configs=[]
    for name in config_names:
        path=sources.get(name)
        if not path: continue
        text=path.read_text(encoding="utf-8-sig",errors="replace")
        access=re.findall(r"\b(public|internal|protected|private)\s+"+re.escape(name)+r"\s*\(",text)
        ctors=re.findall(r"\bpublic\s+"+re.escape(name)+r"\s*\(([^)]*)\)",text)
        props=re.findall(r"\bpublic\s+[\w?.<>,\[\]\s]+\s+([A-Za-z_]\w*)\s*\{\s*get\s*;",text)
        configs.append({"name":name,"namespace":namespace(path),"package":package(path),"source":path.relative_to(ROOT).as_posix(),"publicConstructors":ctors,"publicProperties":sorted(set(props)),"consumerCreatable":bool(ctors) or not access})
    data_names=["ChartTitlePlugin","ChartTooltipPlugin","ChartPlugin","IMdiDocument","IMdiTab","DocumentToolbarItem","DocumentToolbarCommand","DocumentToolbarDivider","CommandManager","ICommand","BatchCommand","HierarchyItem","HierarchyRootItem","HierarchyItemSelection","HierarchyPathSelection","DropdownOption","SelectedFile","FilteredItemsProviderDelegate","ReadHierarchyItemsDelegate","IconDefinition","DomRect","DockAreaUpdateEventArgs","DockPanelUnregisteredEventArgs"]
    data=[]
    for name in data_names:
        path=sources.get(name)
        if path: data.append({"name":name,"package":package(path),"namespace":namespace(path),"source":path.relative_to(ROOT).as_posix()})
    enum_by_name={x["name"]:x for x in enums}
    for c in components:
        for p in c["api"]["directParameters"]+c["api"]["inheritedParameters"]+c["api"]["cascadingParameters"]:
            enum=enum_by_name.get(simple(p.get("type")))
            if enum: enum["consumerReferencedBy"].append(c["markupName"])
    for enum in enums: enum["consumerReferencedBy"]=sorted(set(enum["consumerReferencedBy"]))
    base_records=[]
    for key,base in bases.items():
        name=base.get("Type",key); path=sources.get(simple(name)); derived=[]
        for c in components:
            if name in base_chain(contracts.get(c["evidence"]["contractKey"],{}),bases,contracts): derived.append(c["markupName"])
        base_records.append({"contractKey":key,"type":name,"namespace":name.rsplit(".",1)[0] if "." in name else None,"baseType":base.get("BaseType"),"abstract":base.get("IsAbstract"),"properties":base.get("Properties") or {},"methods":base.get("Methods") or [],"source":path.relative_to(ROOT).as_posix() if path else None,"derivedConsumerComponents":sorted(set(derived)),"reference":"references/foundations-shared-base-contracts.md"})
    return {"services":services,"registrations":registrations,"configurations":configs,"dataTypes":data,"enums":enums,"sharedBaseContracts":base_records}

def render_bases(records):
    out=["# Shared base contracts — Bluent 3.0.0","","These are inherited contracts, not standalone widgets. Their parameters are included in component references where applicable.",""]
    for x in records:
        out.extend([f"## {x['type']}","",f"- Base type: {x.get('baseType')}",f"- Abstract: {x.get('abstract')}",f"- Source: {x.get('source')}","","### Public properties",""])
        for name,signature in sorted((x.get("properties") or {}).items()): out.append(f"- {name} — {b.parse_prop(signature).get('type')}")
        out.extend(["","### Derived consumer components",""]); out.extend(f"- {name}" for name in x["derivedConsumerComponents"])
        if not x["derivedConsumerComponents"]: out.append("- No directly mapped component in the GA consumer inventory.")
        out.append("")
    out.extend(["## Consumer rules","","- BluentComponentBase supplies common attributes and component identity behavior.","- BluentUiComponentBase supplies tooltip-related parameters; this is not a standalone Tooltip widget.","- BluentInputComponentBase and BluentFieldComponentBase define shared Blazor input/field behavior; use concrete fields.","- ChartJs, Dataset and Scale are chart composition/base contracts; use concrete chart components.","- OverflowItemComponentBase is abstract shared behavior, not a consumer-created widget."])
    return "\n".join(out)+"\n"

def render_enums(enums):
    out=["# Public enum catalog — Bluent 3.0.0","","Enum names and members are read from the exact GA source tag. Do not infer values from Fluent UI or a later Bluent version.",""]
    for x in enums:
        out.extend([f"## {x['fullName']}","",f"- Package: {x['package']}",f"- Source: {x['source']}",f"- Consumer-referenced by: {', '.join(x['consumerReferencedBy']) if x['consumerReferencedBy'] else 'No direct component parameter reference found in the audited component contract.'}","","| Member | Explicit value |","|---|---|"])
        for m in x["members"]: out.append(f"| {m['name']} | {m['value'] if m['value'] is not None else 'implicit ordinal'} |")
        out.append("")
    return "\n".join(out)+"\n"

def render_types(data,configs,registrations):
    out=["# Public API data types, configuration and DI extensions","","This reference covers consumer-facing CLR contracts outside the Razor component parameter surface.","","## Dependency injection extensions",""]
    for x in registrations:
        out.extend([f"### {x['method']}","",f"- Package: {x['package']}",f"- Namespace: {x['namespace']}",f"- Default lifetime: {x['defaultLifetime']}",f"- Signature: {x['signature']}",f"- Registers: {', '.join(x['registers']) if x['registers'] else 'No Bluent service registrations.'}"])
        if x.get("usagePolicy"): out.append(f"- Usage: {x['usagePolicy']}")
        out.append("")
    out.extend(["## Configuration and option types",""])
    for x in configs:
        out.extend([f"### {x['name']}","",f"- Namespace: {x['namespace'] or '(global namespace)'}",f"- Package: {x['package']}",f"- Source: {x['source']}",f"- Publicly constructible: {x['consumerCreatable']}"])
        if x["publicConstructors"]: out.append(f"- Public constructors: {'; '.join(x['publicConstructors'])}")
        if x["publicProperties"]: out.append(f"- Public properties: {', '.join(x['publicProperties'])}")
        out.append("")
    out.extend(["## Public data and extension contracts",""])
    for x in data: out.extend([f"### {x['name']}","",f"- Package: {x['package']}",f"- Namespace: {x['namespace']}",f"- Source: {x['source']}",""])
    return "\n".join(out)+"\n"

def render_theme():
    return """# Theme, MDI and busy-indicator APIs

## Theme service

IBluentTheme (Bluent.UI.Interops.Abstractions, package Bluent.UI) is registered by AddBluentUI().

~~~csharp
Task<string> GetThemeModeAsync();
Task SetThemeModeAsync(string mode);
Task SetLightThemeModeAsync();
Task SetDarkThemeModeAsync();
Task<string> GetDirectionAsync();
Task SetDirectionAsync(string dir);
Task SetLtrDirectionAsync();
Task SetRtlDirectionAsync();
Task SetThemeAsync(string theme);
~~~

These methods are browser-backed asynchronous operations; do not call them during static rendering.

## Utilities registration

AddBluentUtilities() (Bluent.UI.Utilities.Extensions) has a default ServiceLifetime.Scoped and registers IMdiService and IBusyIndicator. It is separate from AddBluentUI().

## IMdiService and document contracts

Namespace: Bluent.UI.Utilities.Abstractions.

~~~csharp
void OpenDocument<TComponent>(string? id = null, CommandManager? commandManager = null, Dictionary<string, object?>? parameters = null)
    where TComponent : ComponentBase, IMdiDocument;
void TabItemStateHasChanged();
void CloseDocument(string id);
~~~

An application document component implements IMdiDocument:

~~~csharp
CommandManager CommandManager { get; set; }
string Title { get; }
IconDefinition Icon { get; }
List<DocumentToolbarItem> Items { get; }
bool HasChanges { get; }
void OnActivated();
void OnDeactivated();
~~~

DocumentToolbarCommand carries an IconDefinition, Func<Task> OnClick, optional Text/Tooltip, and Func<bool> CanExecute (default true). DocumentToolbarDivider represents a separator. Use the MDI component reference for MdiTab/MdiTabList/MdiTabToolbarItem composition and disposal rules.

## IBusyIndicator

Namespace: Bluent.UI.Utilities.Abstractions. Registered by AddBluentUtilities().

~~~csharp
bool IsBusy { get; }
event EventHandler<BusyIndicatorStatusChangedEventArgs>? StatusChanged;
void SetBusy();
void SetIdeal();
~~~

SetIdeal is the exact public member name in this version. Use try/finally or a disposable application wrapper so each SetBusy() has a matching SetIdeal(). AppBusyIndicator is the visual consumer component.
"""



def make_schema():
    parameter = {
        "type": "object",
        "required": ["name", "type", "attributes", "editorRequired", "kind", "defaultValue", "defaultStatus", "enumMembers"],
        "properties": {
            "name": {"type": "string"},
            "type": {"type": ["string", "null"]},
            "attributes": {"type": "array", "items": {"type": "string"}},
            "editorRequired": {"type": "boolean"},
            "kind": {"type": "string"},
            "defaultValue": {"type": ["string", "null"]},
            "defaultStatus": {"type": "string"},
            "defaultSource": {"type": ["string", "null"]},
            "enumMembers": {"type": "array"},
            "enumType": {"type": ["string", "null"]},
        },
        "additionalProperties": True,
    }
    component = {
        "type": "object",
        "required": ["markupName", "family", "package", "nugetPackageId", "namespace", "clrType", "consumerSelectable", "consumerKind", "relationship", "reference", "api", "evidence"],
        "properties": {
            "markupName": {"type": "string"},
            "family": {"type": "string"},
            "package": {"type": "string"},
            "nugetPackageId": {"type": "string"},
            "namespace": {"type": ["string", "null"]},
            "clrType": {"type": "string"},
            "consumerSelectable": {"const": True},
            "consumerKind": {"type": "string"},
            "reference": {"type": "string"},
            "relationship": {"type": "object", "required": ["kind", "parentComponent", "reason"]},
            "api": {
                "type": "object",
                "required": ["directParameters", "inheritedParameters", "cascadingParameters", "eventParameters", "declaredPublicMethods", "declaredClrEvents", "referencedTypes"],
                "properties": {
                    "directParameters": {"type": "array", "items": {"$ref": "#/$defs/parameter"}},
                    "inheritedParameters": {"type": "array", "items": {"$ref": "#/$defs/parameter"}},
                    "cascadingParameters": {"type": "array", "items": {"$ref": "#/$defs/parameter"}},
                    "eventParameters": {"type": "array", "items": {"$ref": "#/$defs/parameter"}},
                    "declaredPublicMethods": {"type": "array", "items": {"type": "string"}},
                    "declaredClrEvents": {"type": "object"},
                    "referencedTypes": {"type": "array", "items": {"type": "string"}},
                },
                "additionalProperties": True,
            },
            "evidence": {"type": "object", "required": ["contractKey", "compiledContractVerified", "sourceFile"]},
        },
        "additionalProperties": True,
    }
    return {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "title": "Bluent 3.0 Consumer Skill Manifest",
        "type": "object",
        "required": ["schemaVersion", "skill", "compatibility", "source", "inventory", "packages", "retrievalFamilies", "components", "frameworkBaseContracts", "sharedBaseContracts", "sharedBaseContractRecords", "excludedTypes", "typeDispositions", "services", "publicApiCatalog", "references", "verification"],
        "properties": {
            "schemaVersion": {"const": "1.0.0"},
            "skill": {"type": "object", "required": ["name", "version", "entryPoint", "license"]},
            "compatibility": {"type": "object", "required": ["bluentVersion", "targetFramework", "verifiedPackageVersions", "supportedClients", "skillFormat"]},
            "source": {"type": "object", "required": ["tag", "commit"]},
            "inventory": {"type": "object", "required": ["sourceCandidates", "compiledContractEntries", "publicCandidates", "excludedTypes", "sourceInventoryRetrievalFamilies", "publicConsumerFamilies", "sharedBaseContracts", "generatedConsumerSkillRoutes", "unresolvedConsumerSkillRoutes"]},
            "packages": {"type": "array", "minItems": 5, "maxItems": 5},
            "retrievalFamilies": {"type": "array", "minItems": 67, "maxItems": 67},
            "components": {"type": "array", "minItems": 107, "maxItems": 107, "items": {"$ref": "#/$defs/component"}},
            "frameworkBaseContracts": {"type": "array"},
            "sharedBaseContracts": {"type": "object", "minProperties": 8, "maxProperties": 8},
            "sharedBaseContractRecords": {"type": "array", "minItems": 8, "maxItems": 8},
            "excludedTypes": {"type": "array", "minItems": 34, "maxItems": 34},
            "typeDispositions": {"type": "array", "minItems": 141, "maxItems": 141},
            "services": {"type": "array", "minItems": 12},
            "publicApiCatalog": {"type": "object", "required": ["registrations", "configurations", "dataTypes", "enums", "sharedBaseContracts", "frameworkBaseContracts"]},
            "references": {"type": "array", "uniqueItems": True, "items": {"type": "string"}},
            "verification": {"type": "object", "required": ["compiledContract", "demoRouteAudit", "publishedNuGetCompileFixture", "enumValues", "agentSkillsFrontmatter", "aiEvaluation"]},
        },
        "$defs": {"parameter": parameter, "component": component},
        "additionalProperties": True,
    }


def render_index(manifest):
    counts=defaultdict(int)
    for c in manifest["components"]: counts[c["nugetPackageId"]]+=1
    out=["# Bluent 3.0 Consumer Component Index","","Baseline v3.0.0: 107 public consumer components across 67 inventory families. 65 families contain consumer-selectable components; Tooltip and Overflow are feature/base-only families.","","Search this index first and load only the selected reference.","","| NuGet package | Components |","|---|---:|"]
    for package_name,count in sorted(counts.items()): out.append(f"| {package_name} | {count} |")
    out.extend(["","## Components by family",""])
    for family in manifest["retrievalFamilies"]:
        out.extend([f"### {family['family']}","",family["summary"],""])
        if family["components"]:
            for c in family["components"]: out.append(f"- {c['markupName']} — [{Path(c['reference']).name}]({c['reference']}) · {c.get('demoRoute')}")
        else: out.append(f"- No standalone consumer component. See {family['primaryReference']}.")
        if family.get("parentFamily"): out.append(f"- Composition family: {family['parentFamily']}")
        out.append("")
    out.extend(["## Foundations, services and public API","","- [Installation and DI registration](references/foundations-installation.md)","- [Design language](references/foundations-design-language.md)","- [RTL and accessibility](references/foundations-rtl-accessibility.md)","- [Shared base contracts](references/foundations-shared-base-contracts.md)","- [Enum catalog](references/foundations-enum-catalog.md)","- [Public API data types and configuration](references/foundations-public-api-types.md)","- [Overlay host](references/services-overlay-host.md)","- [Overlay service API](references/services-overlay-api.md)","- [Dock and PropertyEditor services](references/services-dock-and-property-editor.md)","- [Theme, MDI and busy-indicator APIs](references/services-theme-and-utilities.md)","- [DOM/browser interoperability](references/services-dom-interop.md)","","34 non-standalone/infrastructure entries are individually classified in manifest.json and excluded from standalone component selection."])
    return "\n".join(out)+"\n"






def render_parameter_table(title, parameters):
    out=[f"### {title}",""]
    if not parameters:
        out.append("None recorded in the compiled contract.")
        out.append("")
        return "\n".join(out)
    out.extend(["| Name | CLR type | Kind | EditorRequired | Default |","|---|---|---|---:|---|"])
    for item in parameters:
        default=item.get("defaultValue")
        if default is None: default="Not explicitly initialized in source"
        default=str(default).replace("|","\\|").replace("\n"," ")
        clr_type=str(item.get("type") or "UNRESOLVED").replace("|","\\|")
        out.append(f"| {item['name']} | {clr_type} | {item.get('kind','parameter')} | {'Yes' if item.get('editorRequired') else 'No'} | {default} |")
    out.append("")
    return "\n".join(out)


def enrich_outputs(outputs):
    manifest=json.loads(outputs["manifest.json"])
    inventory=json.loads((ROOT/"docs/v3/inventory/public-component-sources.json").read_text(encoding="utf-8-sig"))
    contract_doc=json.loads((ROOT/"docs/v3/inventory/public-component-contracts.json").read_text(encoding="utf-8-sig"))
    ledger=json.loads((ROOT/"docs/v3/quality/COMPONENT-DEMO-ROUTE-LEDGER.json").read_text(encoding="utf-8-sig"))
    contracts=contract_doc.get("Components") or {}; bases=contract_doc.get("SharedBaseContracts") or {}; rows=ledger.get("families") or []
    sources,enums=source_index(); enum_by_name={x["name"]:x for x in enums}; type_map={}
    for c in manifest["components"]:
        type_map[c.get("clrType")]=c["markupName"]; type_map[simple(c.get("clrType"))]=c["markupName"]
    for c in manifest["components"]:
        src=sources.get(simple(c.get("clrType"))); contract=contracts.get(c["evidence"]["contractKey"],{})
        base_sources=[sources.get(simple(x)) for x in base_chain(contract,bases,contracts)]
        base_sources=[x for x in base_sources if x]
        generic_info=generic(src,c.get("clrType"))
        inherited_contracts=inherited_properties(contract,bases,contracts)
        own_properties=contract.get("Properties") or {}
        all_properties=dict(inherited_contracts)
        all_properties.update(own_properties)
        c["api"]["directParameters"]=parameter_rows(own_properties,False)
        c["api"]["inheritedParameters"]=parameter_rows(inherited_contracts,False)
        c["api"]["cascadingParameters"]=parameter_rows(all_properties,True)
        value_type=input_base_value_type(contract,bases,contracts,generic_info.get("parameters") or [])
        if value_type:
            changed_type=f"Microsoft.AspNetCore.Components.EventCallback<{value_type}>"
            expression_type=f"System.Linq.Expressions.Expression<System.Func<{value_type}>>"
            synthetic=[("Value",value_type,"parameter"),("ValueChanged",changed_type,"event-callback"),("ValueExpression",expression_type,"parameter")]
            existing={p["name"] for p in c["api"]["inheritedParameters"]}
            for parameter_name,parameter_type,kind in synthetic:
                if parameter_name not in existing:
                    c["api"]["inheritedParameters"].append({"name":parameter_name,"type":parameter_type,"attributes":["ParameterAttribute"],"defaultValue":None,"editorRequired":False,"kind":kind,"defaultStatus":"framework-default-not-explicit","defaultSource":None,"enumType":None,"enumMembers":[]})
            c["api"]["frameworkBase"]="Microsoft.AspNetCore.Components.Forms.InputBase<TValue>"
            c["api"]["bindingContract"]={"value":"Value","valueType":value_type,"changed":"ValueChanged","changedType":changed_type,"expression":"ValueExpression","expressionType":expression_type,"editContext":"Cascading EditContext is supplied by EditForm; it is not consumer-settable."}
        c["api"]["eventParameters"]=[p for p in c["api"]["directParameters"]+c["api"]["inheritedParameters"] if "EventCallback" in str(p.get("type"))]
        enrich_params(c["api"]["directParameters"],src,base_sources,enum_by_name)
        enrich_params(c["api"]["inheritedParameters"],None,base_sources,enum_by_name)
        enrich_params(c["api"]["cascadingParameters"],None,base_sources,enum_by_name)
        rel=REL.get(c["markupName"])
        if rel: c["relationship"]={"parentComponent":rel[0],"kind":rel[1],"reason":rel[2]}
        else:
            c["relationship"]={"parentComponent":None,"kind":"standalone-component","reason":"No parent component is declared by the audited consumer contract."}
            if c["markupName"] in ROLES:
                role=ROLES[c["markupName"]]; c["relationship"]={"parentComponent":None,"kind":role[0],"reason":role[1]}
        c["consumerKind"]=c["relationship"]["kind"]
        c["generic"]=generic(src,c.get("clrType"))
        if not c["generic"]["parameters"]:
            match=re.search(chr(96)+r"(\d+)$",c.get("clrType",""))
            if match: c["generic"]["parameters"]=[f"T{i}" for i in range(int(match.group(1)))]
        c["evidence"]["sourceFile"]=src.relative_to(ROOT).as_posix() if src else c.get("evidence",{}).get("sourceFile") or "source path unavailable"
        c["evidence"]["compiledContractVerified"]=True
        c["evidence"]["runtimeVerifiedByThisManifest"]=False
        for key in ("status","routeOrigin","directApiCoveragePercent"): c["demo"].pop(key,None)
        c["api"]["enumReferences"]={p["enumType"]:p["enumMembers"] for p in c["api"]["directParameters"]+c["api"]["inheritedParameters"]+c["api"]["cascadingParameters"] if p.get("enumType")}

    families=make_families(rows,manifest["components"])
    if len(families)!=67 or sum(1 for x in families if x["publicCandidateCount"])!=65:
        raise ValueError(f"Expected 67 families (65 public), got {len(families)}.")

    for item in manifest["excludedTypes"]:
        name=item.get("markupName"); item["consumerSelectable"]=False
        item["consumerReplacement"]=REPLACEMENTS.get(name) or FAMILY_REPLACE.get(item.get("family")) or "Excluded from standalone consumer selection; follow the source-backed exclusion reason."
        item["disposition"]={"infrastructure-review":"host-or-runtime-infrastructure","internal-composite-review":"owner-composed-internal-child","internal-path-review":"internal-path-or-render-helper","abstract-public-api":"abstract-base-not-instantiable"}.get(item.get("classification"),"non-consumer-entry")
        item["reviewStatus"]="source-inventory-and-route-ledger-reviewed"; item.pop("routeStatus",None)
        if not item.get("reason"): raise ValueError(f"Excluded type {name} has no documented reason.")

    public={c["evidence"]["contractKey"]:c for c in manifest["components"]}
    excluded={x.get("contractKey"):x for x in manifest["excludedTypes"]}
    dispositions=[]
    for row in rows:
        key=row.get("contractKey")
        if key in public:
            c=public[key]
            dispositions.append({"markupName":c["markupName"],"package":c["nugetPackageId"],"family":c["family"],"contractKey":key,"classification":"public-candidate","disposition":"consumer-component","consumerSelectable":True,"consumerKind":c["consumerKind"],"parentComponent":c["relationship"].get("parentComponent"),"reference":c["reference"],"source":c["evidence"].get("sourceFile"),"reason":c["relationship"].get("reason"),"reviewStatus":"compiled-contract-and-consumer-route-mapped"})
        else:
            x=excluded.get(key)
            if not x: raise ValueError(f"Type {key} has no explicit disposition.")
            dispositions.append({"markupName":x.get("markupName"),"package":x.get("nugetPackageId"),"family":x.get("family"),"contractKey":key,"classification":x.get("classification"),"disposition":x.get("disposition"),"consumerSelectable":False,"reference":SPECIAL.get(x.get("family"),(None,None,None))[2],"source":row.get("source"),"reason":x.get("reason"),"consumerReplacement":x.get("consumerReplacement"),"reviewStatus":x.get("reviewStatus")})
    if len(dispositions)!=141: raise ValueError(f"Expected 141 type dispositions, got {len(dispositions)}.")

    catalog=api_catalog(sources,enums,manifest["components"],bases,contracts)
    input_components=[c for c in manifest["components"] if c["api"].get("frameworkBase")]
    framework_base_records=[]
    if input_components:
        framework_base_records.append({"type":"Microsoft.AspNetCore.Components.Forms.InputBase<TValue>","assembly":"Microsoft.AspNetCore.Components.Forms","parameters":[{"name":"Value","type":"TValue","kind":"parameter"},{"name":"ValueChanged","type":"EventCallback<TValue>","kind":"event-callback"},{"name":"ValueExpression","type":"Expression<Func<TValue>>","kind":"parameter"}],"cascadingContext":[{"name":"EditContext","type":"EditContext","consumerSettable":False,"providedBy":"EditForm"}],"usedBy":[c["markupName"] for c in input_components],"reference":"references/foundations-blazor-input-base.md"})
    outputs["references/foundations-blazor-input-base.md"] = """# Blazor InputBase binding contract

Bluent input and field components that inherit Microsoft.AspNetCore.Components.Forms.InputBase<TValue> expose the standard Blazor field binding contract.

## Inherited parameters

| Parameter | Type | Purpose |
|---|---|---|
| Value | TValue | Current field value |
| ValueChanged | EventCallback<TValue> | Two-way binding callback |
| ValueExpression | Expression<Func<TValue>> | Field identity for EditContext and validation |

Use @bind-Value for ordinary two-way binding. Use Value, ValueChanged and ValueExpression explicitly only when a custom binding workflow requires it. The exact TValue for each component is recorded in manifest.json.

## EditForm and validation

- Place the field inside EditForm when using EditContext-based validation.
- EditContext is a cascading framework context supplied by EditForm; it is not a consumer-settable component parameter.
- Keep DataAnnotationsValidator/ValidationMessage or the chosen Blazor validation components in the form. A field's binding does not itself create validation rules.
- Do not invent a separate ValueChanged event when the component already exposes the inherited EventCallback<TValue>.
- The concrete component reference remains authoritative for additional Bluent-specific parameters, parsing, culture, keyboard behavior and rendering.

## Components inheriting InputBase<TValue>

The exact component list and resolved TValue types are recorded in manifest.json and the inherited parameter tables.
"""
    manifest["frameworkBaseContracts"]=framework_base_records
    counts={"sourceCandidates":len(inventory.get("components") or []),"compiledContractEntries":len(contracts),"publicCandidates":len(manifest["components"]),"excludedTypes":len(manifest["excludedTypes"]),"infrastructureReview":sum(1 for x in manifest["excludedTypes"] if x["classification"]=="infrastructure-review"),"internalCompositeReview":sum(1 for x in manifest["excludedTypes"] if x["classification"]=="internal-composite-review"),"internalPathReview":sum(1 for x in manifest["excludedTypes"] if x["classification"]=="internal-path-review"),"abstractPublicApi":sum(1 for x in manifest["excludedTypes"] if x["classification"]=="abstract-public-api"),"sourceInventoryRetrievalFamilies":len(families),"publicConsumerFamilies":sum(1 for x in families if x["publicCandidateCount"]),"excludedOnlyFamilies":sum(1 for x in families if not x["publicCandidateCount"]),"packageScopedPublicFamilies":len({(x["package"],x["family"]) for x in manifest["components"]}),"sharedBaseContracts":len(bases),"componentDocumentationFiles":len(list(b.DOCS.glob("*.md"))),"historicalPendingSkillRoutesAtGA":sum(1 for x in rows if (x.get("evidence") or {}).get("skillRoute")=="pending-per-component-skill"),"generatedConsumerSkillRoutes":len(manifest["components"]),"unresolvedConsumerSkillRoutes":0,"unassignedExcludedTypes":sum(1 for x in rows if x.get("classification")!="public-candidate" and not x.get("family")),"demoRouteAudit":ledger.get("counts") or {}}
    expected={"sourceCandidates":141,"compiledContractEntries":141,"publicCandidates":107,"excludedTypes":34,"infrastructureReview":13,"internalCompositeReview":2,"internalPathReview":18,"abstractPublicApi":1,"sharedBaseContracts":8}
    for key,value in expected.items():
        if counts.get(key)!=value: raise ValueError(f"Unexpected GA inventory {key}: {counts.get(key)} != {value}")


    manifest["inventory"]=counts
    manifest["retrievalFamilies"]=families
    manifest["sharedBaseContracts"]=bases
    manifest["sharedBaseContractRecords"]=catalog["sharedBaseContracts"]
    manifest["typeDispositions"]=dispositions
    manifest["services"]=catalog["services"]
    manifest["publicApiCatalog"]={"registrations":catalog["registrations"],"configurations":catalog["configurations"],"dataTypes":catalog["dataTypes"],"enums":catalog["enums"],"sharedBaseContracts":catalog["sharedBaseContracts"],"frameworkBaseContracts":framework_base_records}
    manifest["verification"]={"compiledContract":"source-backed","demoRouteAudit":"source/API route verified; runtime not implied","publishedNuGetCompileFixture":"pending","enumValues":"source-inventoried","agentSkillsFrontmatter":"spec-validated-by-quality-gate","aiEvaluation":"pending"}

    for c in manifest["components"]:
        path=c["reference"]
        if path not in outputs: continue
        text=outputs[path]; name=c["markupName"]; start=text.find(f"## {name}\n")
        if start<0: continue
        end=text.find("\n## ",start+1); end=end if end>=0 else len(text); block=text[start:end]
        block=re.sub(r"(?ms)^## Source-backed public API\s.*?(?=^## |\Z)", "", block)
        block=re.sub(r"^- Route/API evidence:.*\n","",block,flags=re.M)
        api_start=block.find("### Direct parameters")
        if api_start>=0:
            candidates=[x for x in (block.find("### Declared public CLR methods",api_start),block.find("### Defaults and content slots",api_start)) if x>=0]
            api_end=min(candidates) if candidates else len(block)
            api_text=render_parameter_table("Direct parameters",c["api"]["directParameters"])
            api_text+=render_parameter_table("Inherited Bluent and framework parameters",c["api"]["inheritedParameters"])
            api_text+=render_parameter_table("Cascading parameters (not consumer-settable)",c["api"]["cascadingParameters"])
            block=block[:api_start]+api_text+block[api_end:]
        insert=f"- Consumer role: {c['consumerKind']}\n"
        parent=c["relationship"].get("parentComponent")
        if parent: insert+=f"- Parent component: {parent}\n"
        insert+=f"- Composition: {c['relationship'].get('reason','')}\n"
        demo=re.search(r"^- Demo route:.*$",block,re.M)
        if demo: block=block[:demo.end()]+"\n"+insert.rstrip()+block[demo.end():]
        for group in ("directParameters","inheritedParameters","cascadingParameters"):
            for p in c["api"][group]:
                pattern=re.compile(r"^(\|\s*"+re.escape(p["name"])+r"\s*\|[^|\n]*\|[^|\n]*\|\s*(?:Yes|No)\s*\|)([^|\n]*)(\|)$",re.M)
                default=p.get("defaultValue") or ("Required" if p.get("editorRequired") else "Not explicitly initialized in source")
                block=pattern.sub(lambda m:m.group(1)+" "+str(default)+" "+m.group(3),block)
        block=block.replace("Enum member values are not in the compiled component snapshot. Do not infer enum values from type names.", "Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.")
        block=block.replace("Enum member values are not in the compiled component snapshot. Do not infer enum values from type names.", "Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.")
        block=block.replace("Default values are not encoded in the compiled contract snapshot. RenderFragment parameters are content slots; use the exact names and types above. Do not infer defaults or parent/child relationships.","Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.")
        if name=="Button" and "No consumer-safe narrative section was available" in block:
            block=block.replace("No consumer-safe narrative section was available in the canonical component page. Use the compiled API tables and linked Demo route; do not invent behavior or composition rules.", """## Purpose

Button is Bluent's action and navigation control. Use it for an in-place command with OnClick or for navigation with Href. Text is the visible label; Appearance, Size and Shape control its visual treatment.

## Usage examples

~~~razor
<Button Text="Save" Appearance="ButtonAppearance.Primary" OnClick="SaveAsync" />
<Button Text="View orders" Href="/orders" />
~~~

~~~csharp
private Task SaveAsync()
{
    // Execute the page-owned save operation.
    return Task.CompletedTask;
}
~~~

Use the Button component instead of recreating its focus, disabled, tooltip, badge and dropdown behavior with a native element. Choose an appearance that preserves hierarchy; reserve Primary for the principal action.""")
        if c["api"].get("bindingContract"):
            block += "\n### Blazor InputBase binding\n\nThis component inherits Value, ValueChanged and ValueExpression from Microsoft.AspNetCore.Components.Forms.InputBase<TValue>. Use @bind-Value for standard two-way binding. EditContext is supplied by EditForm and is not set directly. See [Blazor InputBase binding](foundations-blazor-input-base.md).\n"
        enum_refs=c["api"].get("enumReferences",{})
        if enum_refs:
            enum_text="\n### Enum members\n\n"
            for enum_name,members in enum_refs.items():
                enum_text+=f"#### {enum_name}\n\n"+", ".join(x["name"]+(f" = {x['value']}" if x["value"] is not None else "") for x in members)+"\n\n"
            block=block.replace("### Defaults and content slots",enum_text+"### Defaults and content slots",1)
        gen=c.get("generic") or {}
        if gen.get("parameters") or gen.get("constraints"):
            gen_text="\n### Generic parameters and constraints\n\n"
            if gen.get("parameters"): gen_text+="- Parameters: "+", ".join(gen["parameters"])+"\n"
            for x in gen.get("constraints",[]): gen_text+="- Constraint: "+x+"\n"
            block=block.replace("### Direct parameters",gen_text+"\n### Direct parameters",1)
        outputs[path]=text[:start]+block+text[end:]

    outputs["COMPONENT-INDEX.md"]=render_index(manifest)
    outputs["references/foundations-shared-base-contracts.md"]=render_bases(catalog["sharedBaseContracts"])
    outputs["references/foundations-enum-catalog.md"]=render_enums(catalog["enums"])
    outputs["references/foundations-public-api-types.md"]=render_types(catalog["dataTypes"],catalog["configurations"],catalog["registrations"])
    outputs["references/services-theme-and-utilities.md"]=render_theme()
    install=outputs["INSTALL.md"]
    install=install.replace("https://developers.openai.com/plugins/build/skills","https://learn.chatgpt.com/docs/build-skills")
    install=install.replace("https://cursor.com/docs/skills","https://cursor.com/docs/context/skills")
    install=install.replace("https://docs.grok.com/build/agents-window/agent-sdk/reference/skills","https://cursor.com/docs/context/skills")
    install=install.replace("Cursor Agents","Cursor")
    install=install.replace("Cursor / Grok Build","Cursor")
    install=install.replace("Grok Build","Cursor")
    install=install.replace("Codex and ChatGPT desktop: project .agents/skills/ or user ~/.agents/skills/.","Codex and ChatGPT: project .agents/skills/ or user ~/.agents/skills/.")
    install=install.replace("Cursor / Grok Build: project .agents/skills/ or .cursor/skills/; user ~/.agents/skills/ or ~/.cursor/skills/.","Cursor / Grok Build: project .cursor/skills/ (also accepts .agents/skills/); user ~/.cursor/skills/.")
    install=install.replace("~/.agents/skills/bluent-v3-consumer/ for Codex/ChatGPT desktop, ~/.claude/skills/bluent-v3-consumer/ for Claude Code, and ~/.cursor/skills/bluent-v3-consumer/ for Cursor Agents.","Codex/ChatGPT desktop: ~/.agents/skills/bluent-v3-consumer/; Claude Code: ~/.claude/skills/bluent-v3-consumer/; Cursor Agents: ~/.cursor/skills/bluent-v3-consumer/.")
    install=install.replace("This preview is verified","This bundle is verified")
    install += "\n## Installer\n\nThe bundle includes a local installer. From the extracted bundle directory:\n\n~~~powershell\npython install.py --agent codex --scope project --target-root C:/path/to/app\npython install.py --agent all --scope user\n~~~\n\nUse --force only when intentionally replacing an existing installation. Manual copy remains supported.\n"
    outputs["INSTALL.md"]=install
    outputs["VERSION.md"]=outputs["VERSION.md"].replace("0.1.0-preview.1",b.SKILL_VERSION).replace("This preview is verified","This bundle is verified")
    skill=outputs["SKILL.md"]
    skill=skill.replace("5. Use manifest.json for exact package, namespace, CLR type, parameter, inherited/cascading parameter, callback and evidence metadata.","5. Use manifest.json for exact package, namespace, CLR type, parameter, inherited/cascading parameter, callback, enum, service, registration, Blazor InputBase binding and evidence metadata.")
    skill=skill.replace("6. Follow the relevant references/pattern-*.md for application composition.","6. Load service, enum, shared-base and public data-type references only when needed.\\n7. Follow the relevant references/pattern-*.md for application composition.")
    skill=skill.replace("- If a default, enum member, lifecycle rule, responsive behavior or accessibility behavior is unverified, state that it is unknown; do not guess.","- Use only source-recorded defaults and enum members; if no initializer is recorded, do not infer a default.\\n- Use nested components only inside their recorded parent. Do not instantiate excludedTypes or abstract shared bases as widgets.")
    skill=skill.replace("\\n", "\n")
    skill=skill.replace(chr(92)+"n", chr(10))
    outputs["SKILL.md"]=skill
    installation=outputs.get("references/foundations-installation.md","")
    if "AddBluentUtilities" not in installation:
        installation+="\n\n## Utilities services\n\nWhen using MDI or AppBusyIndicator, register the separate Utilities services:\n\n~~~csharp\nusing Bluent.UI.Utilities.Extensions;\nbuilder.Services.AddBluentUtilities();\n~~~\n\nAddBluentUtilities has a default Scoped lifetime and registers IMdiService and IBusyIndicator. AddBluentUI does not register these Utilities services.\n"
    outputs["references/foundations-installation.md"]=installation
    overlay=outputs.get("references/services-overlay-host.md","").replace("component-ui-tooltip.md","services-theme-and-utilities.md")
    overlay=overlay.replace("Tooltip is non-interactive; interactive content belongs in Popover.","Tooltip is descriptive and exposed through inherited tooltip parameters or ITooltipService; it is not a standalone widget. Interactive content belongs in Popover.")
    outputs["references/services-overlay-host.md"]=overlay
    for path,content in list(outputs.items()):
        if path.startswith("references/pattern-") or path=="DECISION-GUIDE.md":
            content=content.replace("ChartTitle","Title").replace("ChartLegend","Legend").replace("ChartTooltip","Tooltip")
            content=content.replace("List for simple rows","ItemsList for simple rows").replace("List for compact rows","ItemsList for compact rows")
            content=content.replace("DataGrid, DataList and List are not interchangeable.","DataGrid, DataList and ItemsList are not interchangeable.")
            outputs[path]=content
    outputs["install.py"] = """#!/usr/bin/env python3
from __future__ import annotations
import argparse
import shutil
from pathlib import Path

AGENTS = {
    "codex": { "project": Path(".agents/skills"), "user": Path.home() / ".agents/skills" },
    "claude": { "project": Path(".claude/skills"), "user": Path.home() / ".claude/skills" },
    "cursor": { "project": Path(".cursor/skills"), "user": Path.home() / ".cursor/skills" },
}

def main():
    parser = argparse.ArgumentParser(description="Install the Bluent 3 Consumer Agent Skill.")
    parser.add_argument("--agent", choices=["codex", "claude", "cursor", "all"], default="codex")
    parser.add_argument("--scope", choices=["project", "user"], default="project")
    parser.add_argument("--target-root", type=Path, default=Path.cwd(), help="Project root when scope=project.")
    parser.add_argument("--force", action="store_true", help="Replace an existing destination.")
    args = parser.parse_args()
    source = Path(__file__).resolve().parent
    # Cursor also discovers .agents/skills; install one shared copy instead of a duplicate .cursor/skills copy.
    agents = ["codex", "claude"] if args.agent == "all" else [args.agent]
    failures = 0
    for agent in agents:
        root = args.target_root.resolve() if args.scope == "project" else Path.home()
        destination = (root / AGENTS[agent][args.scope] / "bluent-v3-consumer").resolve()
        if destination == source:
            print(f"{agent}: already installed at {destination}")
            continue
        if destination.exists():
            if not args.force:
                print(f"{agent}: skipped existing destination {destination}; pass --force to replace")
                failures += 1
                continue
            shutil.rmtree(destination)
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copytree(source, destination, ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
        print(f"{agent}: installed to {destination}")
    return 1 if failures else 0

if __name__ == "__main__":
    raise SystemExit(main())
"""
    manifest["references"]=sorted(set([x for x in outputs if x.startswith("references/")]+["COMPONENT-INDEX.md","DECISION-GUIDE.md"]))
    manifest["verification"] = {
        "compiledContract": "Verified against the Bluent v3.0.0 compiled public-contract snapshot; 141 classified entries.",
        "demoRouteAudit": "All 107 public consumer components have a documented route/reference disposition; route mapping is not a runtime navigation test.",
        "publishedNuGetCompileFixture": "Independent net10.0 consumer fixture built against published NuGet packages version 3.0.0; only included fixture examples are compile-verified.",
        "enumValues": "65 public enum types inventoried from the compiled API snapshot.",
        "agentSkillsFrontmatter": "Validated against the open Agent Skills specification; required and optional frontmatter fields are checked.",
        "aiEvaluation": "15-scenario prompt pack and scorer are available; an isolated fresh-agent execution has not yet been performed."
    }
    install=install.replace("https://developers.openai.com/plugins/build/skills","https://learn.chatgpt.com/docs/build-skills")
    install=install.replace("https://docs.grok.com/build/agents-window/agent-sdk/reference/skills","https://cursor.com/docs/context/skills")
    install=install.replace("Cursor / Grok Build","Cursor").replace("Grok Build","Cursor")
    if "Cursor also discovers the shared .agents/skills directory" not in install:
        install += "\n\nCursor also discovers the shared .agents/skills directory. The --agent all installer mode places one shared copy for Codex/ChatGPT/Cursor plus one Claude Code copy to avoid duplicate discovery.\n"
    if "## Update and rollback" not in install:
        install += "\n\n## Update and rollback\n\nBefore replacing an existing installation, back up the complete `bluent-v3-consumer` directory and note its `VERSION.md` value. Install each release as a complete directory; do not overlay a new release onto old files, because removed references can otherwise remain discoverable.\n\nTo update, install the new version into a clean destination or use `--force` after taking the backup. The installer replaces the existing directory and does not retain a backup. To roll back, remove the new directory and restore the complete saved directory from the previous release, then reload the agent client so it rescans the Skill.\n\nThe current bundle is verified only for Bluent NuGet version `3.0.0`. A different 3.0.x patch or major version requires an explicitly updated compatibility declaration and revalidation; do not assume compatibility from the version prefix.\n"
    outputs["INSTALL.md"]=install
    outputs["manifest.json"]=json.dumps(manifest,ensure_ascii=False,indent=2,sort_keys=True)+"\n"
    outputs["manifest.schema.json"]=json.dumps(make_schema(),ensure_ascii=False,indent=2,sort_keys=True)+"\n"
    return outputs
