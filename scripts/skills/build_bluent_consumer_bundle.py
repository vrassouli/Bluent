#!/usr/bin/env python3
"""Generate the standalone Bluent 3.0 consumer Agent Skill."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import zipfile
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs/v3/components"
SKILL = ROOT / ".agents/skills/bluent-v3-consumer"
INVENTORY = ROOT / "docs/v3/inventory/public-component-sources.json"
CONTRACTS = ROOT / "docs/v3/inventory/public-component-contracts.json"
LEDGER = ROOT / "docs/v3/quality/COMPONENT-DEMO-ROUTE-LEDGER.json"

NAME = "bluent-v3-consumer"
SKILL_VERSION = os.environ.get("BLUENT_SKILL_VERSION", "1.0.0")
BLUENT_VERSION = "3.0.0"
SOURCE_TAG = "v3.0.0"
SOURCE_COMMIT = "1886403f11e4c547d9b394b0d269e743c15f3dd5"

PACKAGE_IDS = {
    "Bluent.Core": "Bluent.UI.Core",
    "Bluent.UI": "Bluent.UI",
    "Bluent.UI.Charts": "Bluent.UI.Charts",
    "Bluent.UI.Diagrams": "Bluent.UI.Diagrams",
    "Bluent.UI.Utilities": "Bluent.UI.Utilities",
}
PACKAGE_SLUGS = {
    "Bluent.UI": "ui",
    "Bluent.UI.Charts": "charts",
    "Bluent.UI.Diagrams": "diagrams",
    "Bluent.UI.Utilities": "utilities",
}
SPECIAL_DOCS = {
    ("Bluent.UI", "AccordionPanel"): "accordion",
    ("Bluent.UI", "DrawerContent"): "drawer",
    ("Bluent.UI", "DockContainer"): "dock-panel",
    ("Bluent.UI", "MdiTab"): "mdi-tabs",
    ("Bluent.UI", "MdiTabList"): "mdi-tabs",
    ("Bluent.UI", "MdiTabToolbarItem"): "mdi-tabs",
    ("Bluent.UI.Charts", "Chart"): "chart-composition",
    ("Bluent.UI.Charts", "ChartJs"): "chart-composition",
    ("Bluent.UI.Charts", "Dataset"): "chart-dataset",
    ("Bluent.UI.Charts", "Legend"): "chart-legend",
    ("Bluent.UI.Charts", "Subtitle"): "chart-subtitle",
    ("Bluent.UI.Charts", "Title"): "chart-title",
    ("Bluent.UI.Charts", "Tooltip"): "chart-tooltip",
    ("Bluent.UI.Charts", "XScale"): "chart-x-scale",
    ("Bluent.UI.Charts", "YScale"): "chart-y-scale",
    ("Bluent.UI.Charts", "Colors"): "colors",
    ("Bluent.UI.Diagrams", "Circle"): "basic-shapes",
    ("Bluent.UI.Diagrams", "Line"): "line",
    ("Bluent.UI.Diagrams", "Rect"): "rect",
    ("Bluent.UI.Diagrams", "DrawingCanvas"): "drawing-canvas",
    ("Bluent.UI.Diagrams", "Diagram"): "diagram",
    ("Bluent.UI.Utilities", "MdiTab"): "mdi-tabs",
    ("Bluent.UI.Utilities", "MdiTabList"): "mdi-tabs",
    ("Bluent.UI.Utilities", "MdiTabToolbarItem"): "mdi-tabs",
}

PATTERNS = {
    "application-shell": ("Application Shell", ["NavList", "Toolbar", "Stack", "TileLayout", "Containers", "Breadcrumb"], ["Use NavList for primary route hierarchy.", "Use Toolbar for page/workspace commands.", "Use Stack or TileLayout for content regions.", "Mount one Containers host in the interactive layout when service-driven overlays are used."]),
    "crud-pages": ("CRUD Pages", ["DataGrid", "DataGridColumn", "DataPager", "DataList", "Dialog", "Drawer", "Toast"], ["Choose DataGrid for dense tabular data and DataList for record cards.", "Use DataGridColumn for column-specific contracts.", "Use Dialog for blocking decisions and Drawer for larger side workflows.", "Keep paging and selection state in one owner."]),
    "master-detail": ("Master / Detail", ["SplitPanelContainer", "MasterContainer", "DataGrid", "DataList", "Card"], ["Use SplitPanelContainer for user-resizable regions.", "Choose DataGrid or DataList for the master collection based on density.", "Keep selection state in the owning page unless a documented service owns it."]),
    "forms-validation": ("Forms and Validation", ["TextField", "NumericField", "DateField", "TimeField", "SelectField", "Checkbox", "RadioGroup", "Switch", "MaskedField", "OtpField"], ["Choose fields by value semantics.", "Use EditForm and the documented Blazor validation integration.", "Read each field reference for TValue, Value/ValueChanged, parsing, culture and keyboard behavior.", "Do not assume a universal Value/OnChange signature."]),
    "search-filtering": ("Search and Filtering", ["TextField", "SelectField", "DateField", "DataGrid", "DataList", "DataPager"], ["Use fields matching each filter's data type.", "Keep filter state in the page/view model.", "Use only the documented DataPager callback or URL mode.", "Do not infer server-side filtering from a component's data-source parameter."]),
    "data-management": ("Data Management", ["DataGrid", "DataGridColumn", "DataList", "ItemsList", "ListItem", "Tree", "TreeItem", "HierarchyTreeBrowser"], ["Use DataGrid for columns, DataList for rich repeated templates and List for simple rows.", "Use Tree for nested nodes.", "Use specialized hierarchy browsers only for their documented workflows."]),
    "dashboard": ("Dashboard", ["Card", "Chart", "Gauge", "ProgressBar", "Skeleton", "Spinner", "MessageBar"], ["Use Card for independent dashboard sections.", "Use Chart for series and Gauge for bounded scalar values.", "Use ProgressBar for determinate task progress.", "Use Skeleton for known content placeholders."]),
    "navigation": ("Navigation", ["NavList", "Breadcrumb", "TabList", "MdiTabList", "Menu", "MenuList", "Link"], ["Use NavList for primary navigation and Breadcrumb for location context.", "Use TabList for peer views and MDI components for document tabs.", "Use Menu/MenuList for commands, not route hierarchy."]),
    "enterprise-workspace": ("Enterprise Workspace / IDE", ["DockPanel", "DockBar", "DockContainer", "SplitPanelContainer", "MdiTabList", "PropertyEditor", "Toolbar"], ["Use DockPanel services for named dock regions and active-panel state.", "Use SplitPanelContainer for region geometry and resizing.", "Use MDI components for document tabs.", "Use PropertyEditor only through documented extension points."]),
    "mdi": ("Multi-document Interface", ["MdiTabList", "MdiTab", "MdiTabToolbarItem"], ["Load the MDI family reference before creating document tabs.", "Keep document identity and persistence in the documented service contract.", "Do not infer MDI service methods from ordinary tabs."]),
    "property-editor": ("Property Editor", ["PropertyEditor", "TextField", "NumericField", "SelectField", "Checkbox"], ["Use PropertyEditor for supported dynamic property mappings.", "Use fixed Bluent fields for known schemas.", "Do not reflect arbitrary runtime objects into custom editors."]),
    "overlay-workflows": ("Dialog, Drawer and Overlay Workflows", ["Containers", "Dialog", "Drawer", "Popover", "Menu", "ContextMenu", "Toast", "ITooltipService"], ["Use Dialog for blocking decisions, Drawer for larger side workflows and Popover for anchored interactive content.", "Tooltip is non-interactive descriptive content.", "Use ContextMenu for native context invocation.", "Mount one Containers host per interactive DI scope."]),
    "charts-diagrams": ("Charts and Diagrams", ["Chart", "Dataset", "Title", "Legend", "Tooltip", "Gauge", "Diagram", "DrawingCanvas", "Rect", "Line"], ["Use Chart/Dataset for quantitative series and Gauge for one bounded value.", "Use Diagram/DrawingCanvas for editable geometry.", "Do not treat canvas output as an accessible data table."]),
    "responsive-layout": ("Responsive Layout", ["Stack", "TileLayout", "SplitPanelContainer", "MediaQuery", "Spacer", "Card"], ["Use Stack for straightforward composition, TileLayout for tile placement and SplitPanelContainer for user-resizable regions.", "Use MediaQuery only by its documented breakpoint/lifecycle contract.", "Prefer logical CSS properties for direction-aware layout."]),
    "persian-rtl": ("Persian and RTL Applications", ["DateField", "Calendar", "TimeField", "DataGrid", "Breadcrumb", "NavList", "Menu"], ["Set document language and direction at the application root.", "Use the documented culture/value contract for date, time and numeric inputs.", "Validate both fa-IR and an LTR culture.", "Do not claim Jalali support unless the component reference says so."]),
    "loading-feedback": ("Loading and Feedback", ["Skeleton", "Spinner", "AppBusyIndicator", "ProgressBar", "MessageBar", "Toast"], ["Use Skeleton for known content placeholders.", "Use Spinner/AppBusyIndicator for indeterminate work.", "Use ProgressBar for measurable completion.", "Use MessageBar for persistent status and Toast for transient feedback."]),
    "wizard-workflows": ("Wizard Workflows", ["Wizard", "WizardStep", "ProgressBar", "Button"], ["Use Wizard and WizardStep for the documented step model.", "Keep validation and domain submission in the owning form/page.", "Do not invent navigation events or step registration APIs."]),
}

DECISIONS = [
    ("Tabular records", "DataGrid", "DataList for card templates; List for simple rows", "Choose by data density and column behavior, not by whether the data is enumerable."),
    ("Repeated record cards", "DataList", "List for compact rows; DataGrid for columns", "Use the documented item template and selection contract."),
    ("Simple selectable rows", "ItemsList", "DataList for rich templates; MenuList for commands", "ItemsList/ListItem is the list family; MenuList is for commands."),
    ("Hierarchical data", "Tree", "HierarchyTreeBrowser / HierarchyItemBrowser for specialized workflows", "Use TreeItem only in the documented Tree composition."),
    ("Blocking decision", "Dialog / IDialogService", "Drawer for a larger side workflow", "Dialog is service-driven and uses the shared Containers host."),
    ("Large side workflow", "Drawer / IDrawerService", "Dialog for blocking decisions; Popover for anchored content", "DrawerContent is not a standalone widget."),
    ("Anchored interactive content", "Popover", "Menu for commands; inherited Tooltip parameters for descriptions", "There is no standalone general Tooltip widget; use the documented inherited Tooltip parameters or ITooltipService."),
    ("Target-anchored commands", "Menu / MenuList", "ContextMenu for native context invocation", "MenuList owns menu semantics and keyboard behavior."),
    ("Right-click or long-press context actions", "ContextMenu", "Menu for explicit trigger-based commands", "Preserve native editing context menus."),
    ("Transient operation feedback", "Toast / IToastService", "MessageBar for persistent status", "Use the shared host; do not hand-build live regions."),
    ("Persistent page warning", "MessageBar", "Toast for transient feedback", "Choose by persistence and interruption level."),
    ("Indeterminate activity", "Spinner / AppBusyIndicator", "Skeleton for known content; ProgressBar for measurable progress", "Do not show a percentage without determinate progress."),
    ("Known content loading", "Skeleton", "Spinner for compact activity", "Preserve layout stability."),
    ("Determinate completion", "ProgressBar", "Gauge for a bounded value", "Use ProgressBar for task completion."),
    ("Scalar value with range zones", "Gauge", "ProgressBar for task progress; Chart for series", "Read the Gauge reference for bounds and color precedence."),
    ("Multi-series visualization", "Chart", "DataGrid for exact values; Gauge for one value", "Chart uses the Charts package and separate Dataset/Title/Legend/Tooltip contracts."),
    ("Editable diagram or drawing", "Diagram / DrawingCanvas", "Chart for quantitative series", "Do not model editable geometry as a chart."),
    ("Primary navigation", "NavList", "Breadcrumb for location; TabList for peer views; Menu for commands", "Navigation, tabs and command menus have different semantics."),
    ("Dockable IDE workspace", "DockPanel family", "SplitPanelContainer for fixed resizable regions", "DockService owns active panel state; SplitPanelContainer owns region geometry."),
    ("Multi-document workspace", "MdiTab family", "TabList for ordinary peer views", "Do not emulate MDI with ordinary tabs."),
    ("Structured property editing", "PropertyEditor", "Fixed form fields for known schemas", "Use documented type mappings and extension points."),
    ("Guided multi-step workflow", "Wizard / WizardStep", "TabList for peer views", "Wizard owns step navigation and lifecycle."),
    ("Responsive layout", "Stack / TileLayout / SplitPanelContainer / MediaQuery", "CSS grid/flex only when Bluent has no matching responsibility", "Do not recreate component-owned resize behavior."),
    ("Persian / RTL UI", "Same semantic component with RTL foundations", "No separate Persian-only widget choice", "Set document direction and validate component-specific behavior."),
]


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def kebab(value):
    value = re.sub(r"([a-z0-9])([A-Z])", r"\1-\2", value)
    value = re.sub(r"([A-Z])([A-Z][a-z])", r"\1-\2", value)
    return re.sub(r"[^a-zA-Z0-9]+", "-", value).strip("-").lower()


def parse_prop(signature):
    if not signature:
        return {"type": None, "attributes": [], "editorRequired": False, "kind": "unknown", "defaultValue": None}
    parts = [part.strip() for part in signature.split("|")]
    type_name = parts[0] if parts else None
    attrs = [x.strip() for x in (parts[2] if len(parts) > 2 else "").split(",") if x.strip()]
    if "CascadingParameterAttribute" in attrs:
        kind = "cascading-parameter"
    elif type_name and "EventCallback" in type_name:
        kind = "event-callback"
    elif type_name and "RenderFragment" in type_name:
        kind = "render-fragment"
    elif "ParameterAttribute" in attrs:
        kind = "parameter"
    else:
        kind = "public-property"
    return {"type": type_name, "attributes": attrs, "editorRequired": "EditorRequiredAttribute" in attrs, "kind": kind, "defaultValue": None}


def base_properties(contract, bases, all_contracts=None):
    def normalize(type_name):
        if not type_name:
            return None
        value = str(type_name).split(',', 1)[0].strip()
        return re.sub(r'<.*$', '', value).strip()
    by_type = {}
    for item in list(bases.values()) + list((all_contracts or {}).values()):
        key = normalize(item.get('Type'))
        if key:
            by_type.setdefault(key, item)
    found = {}
    current = normalize(contract.get('BaseType'))
    visited = set()
    while current and current not in visited:
        visited.add(current)
        base = by_type.get(current)
        if not base:
            break
        for name, signature in (base.get('Properties') or {}).items():
            found.setdefault(name, signature)
        current = normalize(base.get('BaseType'))
    return found

def doc_slug(row):
    package, name = row.get("package", ""), row.get("markupName", "")
    if (package, name) in SPECIAL_DOCS:
        return SPECIAL_DOCS[(package, name)]
    direct = kebab(name)
    if (DOCS / f"{direct}.md").is_file():
        return direct
    family = kebab(row.get("family", ""))
    if (DOCS / f"{family}.md").is_file():
        return family
    if package == "Bluent.UI" and row.get("family") == "Hierarchy":
        return "hierarchy-tree-browser"
    return direct


def extract_narrative(text):
    lines = text.splitlines()
    headings = []
    for i, line in enumerate(lines):
        match = re.match(r"^(#{2})\s+(.+)$", line)
        if match:
            headings.append((i, match.group(2).strip()))
    include = re.compile(r"\b(purpose|use|usage|quick start|basic|public api|public contract|parameter|event|callback|binding|method|render fragment|slot|composition|behavior|state|selection|interaction|accessibility|keyboard|rtl|direction|theme|styling|responsive|layout|data|lifecycle|setup|installation|hosting|render mode|limitation|boundary|migration|format|validation|example|value|range|sorting|filter|paging|focus|command|content|placement|size|shape|semantics|label|loading|failure|appearance|child|service|registration|fluent 2 mapping)\b", re.I)
    exclude = re.compile(r"\b(identity|provenance|demo|verification|evidence|acceptance|design provenance|source-backed public api|public api|implementation api|chart.js and fluent theme behavior|sources of truth|issue|release boundary|implementation scope|reproducible commands|validation ledger|change log|source and evidence|related sources|local verification|status snapshot|ownership and exclusions|development workflow)\b", re.I)
    developer_line = re.compile(r"\b(Issue\s*#\d+|PR\s*#\d+|github\.com/vrassouli/Bluent|Penpot|Figma|task branch|bluent-v3|unreleased|merged into|merge commit|GitHub Project|release candidate|release gate|human designer|AI-performed review|source file|repository path|implementation detail|internal implementation|migration M\d+|issue|migration|pull request|commit|test|runtime|evidence|current public API has no|OnParametersSet|JavaScript implementation|internal implementation|script package|Chart.js and Fluent theme behavior|published Production|local Edge|browser run|source file|native assistive-technology)\b|(?<!\w)#\d{2,}|(?:^|\s)(?:src|docs|tests|scripts)/|\.(?:razor|cs)\b", re.I)
    result = []
    for pos, (start, heading) in enumerate(headings):
        end = headings[pos + 1][0] if pos + 1 < len(headings) else len(lines)
        if exclude.search(heading) or not include.search(heading):
            continue
        body = []
        for line in lines[start + 1:end]:
            if developer_line.search(line) or re.search(r"[A-Z]:\\", line):
                continue
            line = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", line)
            body.append(line)
        section = "\n".join(body).strip()
        section = re.sub(r"\n{3,}", "\n\n", section)
        if section:
            result.append(f"## {heading}\n\n{section}")
    return result


def param_rows(names, props, force_cascading=False):
    rows = []
    for name in names:
        item = parse_prop(props.get(name))
        if force_cascading:
            item["kind"] = "cascading-parameter"
        rows.append({"name": name, **item})
    return rows


def component_record(row, contract, bases, ref, all_contracts=None):
    direct_names = list(row.get('directApiParameters') or [])
    inherited_names = list(row.get('inheritedApiParameters') or [])
    cascading_names = list(row.get('cascadingParameters') or [])
    event_names = set(row.get('eventParameters') or [])
    direct = param_rows(direct_names, contract.get('Properties') or {})
    inherited_props = base_properties(contract, bases, all_contracts)
    inherited_candidates = defaultdict(set)
    for candidate in list((all_contracts or {}).values()) + list(bases.values()):
        for property_name, signature in (candidate.get('Properties') or {}).items():
            if 'ParameterAttribute' in signature:
                inherited_candidates[property_name].add(signature)
    for property_name in inherited_names:
        if property_name not in inherited_props:
            own_signature = (contract.get('Properties') or {}).get(property_name)
            candidates = inherited_candidates.get(property_name, set())
            if own_signature:
                inherited_props[property_name] = own_signature
            elif len(candidates) == 1:
                inherited_props[property_name] = next(iter(candidates))
    inherited = param_rows(inherited_names, inherited_props)
    cascading = param_rows(cascading_names, contract.get('Properties') or {}, True)
    full_type = contract.get('Type', '')
    namespace = full_type.rsplit('.', 1)[0] if '.' in full_type else None
    referenced_types = sorted({
        (parse_prop(signature).get('type') or '').replace('System.Nullable\x601<', '').rstrip('>')
        for signature in (contract.get('Properties') or {}).values()
        if '.' in (parse_prop(signature).get('type') or '')
        and not (parse_prop(signature).get('type') or '').startswith(('System.', 'Microsoft.', 'Bluent.Core.'))
        and 'RenderFragment' not in (parse_prop(signature).get('type') or '')
        and 'EventCallback' not in (parse_prop(signature).get('type') or '')
    })
    return {
        'markupName': row.get('markupName'), 'family': row.get('family'), 'package': row.get('package'),
        'nugetPackageId': PACKAGE_IDS.get(row.get('package'), row.get('package')),
        'namespace': namespace, 'clrType': full_type, 'consumerSelectable': True, 'reference': ref,
        'demo': {'route': row.get('route'), 'status': row.get('status'), 'routeOrigin': row.get('routeOrigin'), 'directApiCoveragePercent': row.get('directApiCoveragePercent')},
        'api': {
            'directParameters': direct, 'inheritedParameters': inherited, 'cascadingParameters': cascading,
            'eventParameters': [item for item in direct if item['name'] in event_names],
            'declaredPublicMethods': list(contract.get('Methods') or []),
            'declaredClrEvents': contract.get('Events') or {}, 'referencedTypes': referenced_types,
        },
        'evidence': {'contractKey': row.get('contractKey'), 'sourceSha256': row.get('sourceSha256'), 'compiledContractVerified': True, 'runtimeVerifiedByThisManifest': False},
    }

def render_api_table(title, rows):
    if not rows:
        return f"### {title}\n\nNone recorded in the compiled contract.\n"
    out = [f"### {title}", "", "| Name | CLR type | Kind | EditorRequired | Default |", "|---|---|---|---:|---|"]
    for row in rows:
        out.append(f"| {row['name']} | {row.get('type') or 'Not resolved'} | {row.get('kind')} | {'Yes' if row.get('editorRequired') else 'No'} | Not encoded in compiled contract |")
    return "\n".join(out) + "\n"


def render_component_ref(slug, components, narrative):
    out = [
        f"# {slug.replace('-', ' ').title()} — Bluent 3.0.0 consumer reference",
        "",
        f"> Contract baseline: {SOURCE_TAG} ({SOURCE_COMMIT}).",
        "> API tables are generated from the compiled public-contract snapshot.",
        "",
    ]
    for item in components:
        out.extend([
            f"## {item['markupName']}",
            "",
            f"- Package: {item['nugetPackageId']}",
            f"- Namespace: {item['namespace']}",
            f"- CLR type: {item['clrType']}",
            f"- Family: {item['family']}",
            f"- Demo route: {item['demo']['route']}",
            f"- Route/API evidence: {item['demo']['status']}",
            "",
            render_api_table("Direct parameters", item["api"]["directParameters"]),
            render_api_table("Inherited Bluent parameters", item["api"]["inheritedParameters"]),
            render_api_table("Cascading parameters (not consumer-settable)", item["api"]["cascadingParameters"]),
        ])
        if item["api"]["eventParameters"]:
            out.append(render_api_table("EventCallback parameters", item["api"]["eventParameters"]))
        if item["api"]["declaredPublicMethods"]:
            out.extend(["### Declared public CLR methods", "", "These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.", ""])
            out.extend(f"- {method}" for method in item["api"]["declaredPublicMethods"])
            out.append("")
        if item["api"]["referencedTypes"]:
            out.extend(["### Referenced public types", "", "Enum member values are not in the compiled component snapshot. Do not infer enum values from type names.", ""])
            out.extend(f"- {value}" for value in item["api"]["referencedTypes"])
            out.append("")
        out.extend([
            "### Defaults and content slots",
            "",
            "Default values are not encoded in the compiled contract snapshot. RenderFragment parameters are content slots; use the exact names and types above. Do not infer defaults or parent/child relationships.",
            "",
        ])
    if narrative:
        out.extend(["# Curated consumer guidance", ""])
        out.extend(narrative)
    else:
        out.extend(["# Curated consumer guidance", "", "No consumer-safe narrative section was available in the canonical component page. Use the compiled API tables and linked Demo route; do not invent behavior or composition rules."])
    return "\n".join(out).rstrip() + "\n"


def render_skill():
    return f"""---
name: {NAME}
description: Use when building or modifying Blazor applications with Bluent 3.0.0. Discover verified components and services, select UI patterns, retrieve exact Razor APIs, and build responsive accessible RTL-aware interfaces. Skip for Bluent library development or unsupported package versions.
license: Apache-2.0
compatibility: Bluent NuGet packages version {BLUENT_VERSION}; .NET 10; any Agent Skills-compatible client.
metadata:
  author: vrassouli
  skill-version: "{SKILL_VERSION}"
  bluent-version: "{BLUENT_VERSION}"
  source-tag: "{SOURCE_TAG}"
---

# Bluent 3.0 Consumer Skill

Use this Skill to build applications with Bluent. It is not a library-maintainer or component-implementation Skill.

## Version guard

1. Read the consuming project's PackageReference or central package versions.
2. This bundle is verified for Bluent {BLUENT_VERSION} only. If the installed version differs, do not silently reuse this API contract.
3. Do not use the 2.x consumer Skill or historical v3 task Skills as the API authority for a 3.0.0 application.

## Retrieval workflow

1. Read VERSION.md and INSTALL.md only when setup/version context is needed.
2. Start with COMPONENT-INDEX.md to discover public components and references.
3. Use DECISION-GUIDE.md to select a component based on the user's problem; compare alternatives.
4. Load only relevant references/component-*.md files. Load service/foundation references only when needed.
5. Use manifest.json for exact package, namespace, CLR type, parameter, inherited/cascading parameter, callback and evidence metadata.
6. Follow the relevant references/pattern-*.md for application composition.

## Implementation rules

- Prefer an existing Bluent component or service when it satisfies the requirement. Do not rebuild its behavior with custom HTML, CSS or JavaScript.
- The compiled contract is authoritative for names and CLR types. Component references are authoritative for usage, defaults, composition and behavior.
- Do not invent parameters, events, callbacks, methods, enums, services, registration methods, render modes or CSS tokens.
- Cascading parameters are supplied by parent/context; do not set them as normal Razor attributes.
- RenderFragment parameters are content slots, not strings.
- Public CLR methods are not automatically supported consumer operations. Call only documented consumer methods.
- If a default, enum member, lifecycle rule, responsive behavior or accessibility behavior is unverified, state that it is unknown; do not guess.
- Preserve parent/child, service, focus, keyboard and disposal ownership.
- Microsoft Fluent 2 is a design reference, not a source of Bluent APIs.

## Context efficiency

Do not load all component references. Search the index, choose a family, open the exact reference, then retrieve only its related service/pattern reference.
"""


def render_decisions():
    out = [
        "# Bluent 3.0 Component Decision Guide",
        "",
        "Choose by responsibility and interaction contract, not visual similarity. Open the selected reference before writing Razor.",
        "",
        "| User need | Preferred capability | Alternatives | Selection rule |",
        "|---|---|---|---|",
    ]
    out.extend(f"| {need} | {preferred} | {alternatives} | {rule} |" for need, preferred, alternatives, rule in DECISIONS)
    out.extend(["", "## Application composition patterns", ""])
    out.extend(f"- [{title}](references/pattern-{key}.md)" for key, (title, _, _) in PATTERNS.items())
    out.extend([
        "",
        "## Selection rules",
        "",
        "- Prefer a dedicated Bluent component when it owns the semantics, keyboard model, state synchronization, responsive behavior or service lifecycle required.",
        "- DataGrid, DataList and List are not interchangeable.",
        "- Dialog, Drawer, Popover, Tooltip, Menu and ContextMenu are not interchangeable.",
        "- Do not instantiate internal hosts, abstract bases or composition-only implementation types as standalone widgets.",
        "- If no verified Bluent capability satisfies the requirement, state the gap and propose the smallest justified custom implementation.",
    ])
    return "\n".join(out) + "\n"


def render_pattern(key, title, components, recipe):
    out = [f"# {title}", "", "## Relevant Bluent components", ""]
    out.extend(f"- {name} — locate the exact package, namespace and API in COMPONENT-INDEX.md." for name in components)
    out.extend(["", "## Composition recipe", ""])
    out.extend(f"{i}. {step}" for i, step in enumerate(recipe, 1))
    out.extend(["", "## Guardrails", "", "This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures."])
    return "\n".join(out) + "\n"


def render_foundations():
    return {
        "references/foundations-installation.md": f"""# Installation and setup — Bluent {BLUENT_VERSION}

The package projects target net10.0. Use a .NET 10 consuming application.

Install only required packages:

    dotnet add package Bluent.UI --version {BLUENT_VERSION}
    dotnet add package Bluent.UI.Charts --version {BLUENT_VERSION}
    dotnet add package Bluent.UI.Diagrams --version {BLUENT_VERSION}
    dotnet add package Bluent.UI.Utilities --version {BLUENT_VERSION}

Bluent.UI.Core is normally transitive through Bluent.UI and feature packages. Add it directly only when the application consumes a Core API directly. Keep all Bluent package versions aligned.

Common namespace roots include Bluent.UI.Components, Bluent.UI.Extensions, Bluent.UI.Services.Abstractions, Bluent.UI.Charts.Components, Bluent.UI.Diagrams.Components and Bluent.UI.Utilities.Components. Use the namespace recorded for the selected component in manifest.json.

Register the UI services:

    using Bluent.UI.Extensions;
    builder.Services.AddBluentUI();

The documented default lifetime is Scoped. For service-driven overlays, mount exactly one Containers component in the active interactive layout/DI scope. Do not mount it on every routed page. Static SSR alone does not provide an interactive renderer for service-driven overlays.

Do not invent manual CSS/JS asset paths. Follow the package's Blazor static-web-asset conventions and the current package README when explicit asset inclusion is required.
""",
        "references/foundations-design-language.md": """# Bluent design language

Bluent has its own public API, tokens, themes and composition contracts. Microsoft Fluent 2 is a visual/interaction reference only; never copy Fluent UI component names or parameters into Bluent Razor.

- Use a clear visual hierarchy with restrained primary/secondary actions.
- Use Card for genuinely separate content regions, not as a wrapper around every element.
- Prefer component-provided density and size variants over arbitrary compact CSS overrides.
- Prefer Bluent's shipped theme/tokens over hard-coded color, radius, shadow and typography values.
- Do not invent token names. Inspect the installed package's actual theme assets when a token or override is required.
- Keep Light/Dark, forced-colors and reduced-motion behavior intact.
- Prefer Stack, TileLayout, SplitPanelContainer and Spacer when they match the layout responsibility.
- Use CSS logical properties for custom layout glue. Avoid fixed dimensions unless the component contract defines them.
- Do not reproduce SplitPanelContainer/DockPanel resizing, menu positioning, overlay placement or component-owned overflow measurement in custom JavaScript.
- Custom HTML is appropriate for semantic content and application-specific structure, not as a replacement for an existing Bluent control or interaction pattern.
""",
        "references/foundations-rtl-accessibility.md": """# RTL, localization, responsive behavior and accessibility

## RTL and localization

- Set document language and direction at the application root, for example lang=\"fa\" and dir=\"rtl\" for Persian.
- Use the documented culture/value contract for date, time, numeric and masked values. Do not assume every date component supports Jalali values.
- Prefer logical CSS properties. Do not mirror icons, keyboard order or interaction flow mechanically.
- Validate both fa-IR and an LTR culture.

## Responsive behavior

- Prefer component-owned responsive behavior and layout primitives over hard-coded breakpoints.
- Test narrow widths and long localized labels in menus, dialogs, drawers, grids and docked workspaces.
- Use MediaQuery only according to its documented breakpoint/lifecycle contract.

## Accessibility

- Preserve native semantics and the role/accessible-name ownership documented by each component.
- Provide accessible names for icon-only actions and labelled inputs.
- Preserve keyboard ownership: Tree owns Tree navigation; MenuList owns menu keyboard behavior; TabList/MDI components own their documented tab interactions.
- Do not add duplicate roles, tabindex values, focus managers or live regions when Bluent already owns them.
- Keep focus restoration and dismissal with the service/component that owns the overlay.
- Respect reduced motion and forced-colors. Browser emulation is not native OS contrast-mode or spoken screen-reader acceptance.

Verify keyboard-only use, focus visibility, accessible names, validation announcements, RTL/LTR direction, responsive widths and Light/Dark themes. Record runtime/assistive-technology checks separately from source or compile checks.
""",
        "references/services-overlay-host.md": """# Overlay host and service ownership

Containers is the shared composition host for Bluent's service-driven Dialog, Drawer, Popover, Tooltip and Toast surfaces.

- Register services with AddBluentUI(); the documented default lifetime is Scoped.
- Mount one Containers host in the active interactive layout/DI scope.
- Do not mount a host on every routed page or inside overlay content.
- Static SSR alone cannot render interactive service-driven overlays.

| Service | Surface | Reference |
|---|---|---|
| IDialogService | Dialog and message-box requests | component-ui-dialog.md |
| IDrawerService | Drawer requests | component-ui-drawer.md |
| IPopoverService | Service-triggered Popover surfaces | component-ui-popover.md |
| ITooltipService | Non-interactive descriptions | component-ui-tooltip.md |
| IToastService | Transient operation feedback | component-ui-toast.md |

Dialog owns modality/focus/keyboard behavior. Drawer owns its presentation and configured dismissal. Popover owns anchored positioning and dismissal. Tooltip is non-interactive; interactive content belongs in Popover. Toast owns announcement and dismissal lifecycle. Read the linked component reference before calling a service method; do not invent overloads, options, result types or lifetimes.
""",
    }


def build_outputs():
    inventory = read_json(INVENTORY)
    contracts_doc = read_json(CONTRACTS)
    ledger = read_json(LEDGER)
    contract_map = contracts_doc.get("Components") or {}
    bases = contracts_doc.get("SharedBaseContracts") or {}
    all_rows = list(ledger.get("families") or [])
    public_rows = [
        row for row in all_rows
        if row.get("classification") == "public-candidate"
        and row.get("status") in {"dedicated-route-direct-api-verified", "owner-composed-context-verified"}
    ]
    excluded_rows = [row for row in all_rows if row not in public_rows]
    if len(all_rows) != len(contract_map):
        raise ValueError(f"Ledger/compiled contract mismatch: {len(all_rows)} vs {len(contract_map)}.")
    if len(public_rows) != int((ledger.get("counts") or {}).get("publicCandidates", -1)):
        raise ValueError("Public component count does not match route ledger.")

    grouped = defaultdict(list)
    by_reference = defaultdict(list)
    reference_by_key = {}
    records = []
    for row in public_rows:
        pkg = row.get("package", "")
        slug = doc_slug(row)
        ref = f"references/component-{PACKAGE_SLUGS.get(pkg, kebab(pkg))}-{slug}.md"
        key = row.get("contractKey", "")
        reference_by_key[key] = ref
        contract = contract_map.get(key)
        if not contract:
            raise ValueError(f"Missing compiled contract: {key}")
        record = component_record(row, contract, bases, ref, contract_map)
        records.append(record)
        grouped[(pkg, row.get("family", ""))].append(row)
        by_reference[ref].append((record, slug))

    counts = ledger.get("counts") or {}
    summary = {
        "sourceCandidates": len(inventory.get("components") or []),
        "publicCandidates": len(public_rows),
        "nonPublicReviewRecords": len(excluded_rows),
        "retrievalFamilies": len(grouped),
"sourceInventoryRetrievalFamilies": int(ledger.get("sourceInventoryFamilyCount") or inventory.get("retrievalFamiliesTotal") or 0),
        "compiledContractEntries": len(contract_map),
        "sharedBaseContracts": len(bases),
        "componentDocumentationFiles": len(list(DOCS.glob("*.md"))),
        "sourceInventoryPendingSkillRoutes": sum(1 for row in all_rows if (row.get("evidence") or {}).get("skillRoute") == "pending-per-component-skill"),
"generatedConsumerSkillRoutes": len(public_rows),
        "demoRouteAudit": counts,
    }

    outputs = {
        "SKILL.md": render_skill(),
        "COMPONENT-INDEX.md": "",
        "DECISION-GUIDE.md": render_decisions(),
        "VERSION.md": f"""# Version and compatibility

| Field | Value |
|---|---|
| Skill name | {NAME} |
| Skill bundle version | {SKILL_VERSION} |
| Bluent compatibility | {BLUENT_VERSION} |
| Source tag | {SOURCE_TAG} |
| Source commit | {SOURCE_COMMIT} |
| Target framework | .NET 10 |
| License | Apache-2.0 |

Skill version and Bluent NuGet version are independent. Updating the Skill does not require publishing a NuGet package. This preview is verified against Bluent {BLUENT_VERSION} only; later 3.x versions require contract and example revalidation.

Packages: Bluent.UI, Bluent.UI.Core (normally transitive), Bluent.UI.Charts, Bluent.UI.Diagrams and Bluent.UI.Utilities. Keep versions aligned.
""",
        "INSTALL.md": """# Install the Bluent 3 Consumer Skill

Copy the complete bluent-v3-consumer directory; do not copy individual references.

| Agent client | Project-level location |
|---|---|
| Codex / ChatGPT desktop | .agents/skills/bluent-v3-consumer/ |
| Claude Code | .claude/skills/bluent-v3-consumer/ |
| Cursor Agents | .cursor/skills/bluent-v3-consumer/ or .agents/skills/bluent-v3-consumer/ |
| Other compatible clients | Use the client's documented project skill directory |

User-level locations: ~/.agents/skills/bluent-v3-consumer/ for Codex/ChatGPT desktop, ~/.claude/skills/bluent-v3-consumer/ for Claude Code, and ~/.cursor/skills/bluent-v3-consumer/ for Cursor Agents.

## Standard and client compatibility

This bundle follows the open [Agent Skills specification](https://agentskills.io/specification): required YAML frontmatter in SKILL.md, with references loaded progressively.

- Codex and ChatGPT desktop: project .agents/skills/ or user ~/.agents/skills/.
- Claude Code: project .claude/skills/ or user ~/.claude/skills/.
- Cursor Agents: project .agents/skills/ or .cursor/skills/; user ~/.agents/skills/ or ~/.cursor/skills/.

Official client documentation:
- [Codex and ChatGPT Skills](https://learn.chatgpt.com/docs/build-skills)
- [Claude Code Skills](https://code.claude.com/docs/en/skills)
- [Cursor Agent Skills](https://cursor.com/docs/skills)

To update, replace the entire folder and restart/refresh the client if it does not rediscover the Skill. Check VERSION.md against the consuming project's actual NuGet versions. This preview is verified for Bluent 3.0.0 and .NET 10 only.
""",
    }
    outputs.update(render_foundations())
    outputs["references/services-overlay-api.md"] = """# Overlay service API contracts

Namespace: Bluent.UI.Services.Abstractions. These interfaces are registered by AddBluentUI(). Use the higher-level component workflow; do not instantiate concrete service implementations.

## IDialogService

    Task<dynamic?> ShowAsync(RenderFragment content, DialogConfiguration? config = null);
    Task<dynamic?> ShowAsync<TContentComponent>(IDictionary<string, object?>? parameters = null, DialogConfiguration? config = null) where TContentComponent : ComponentBase;
    Task<dynamic?> ShowAsync<TContentComponent>(string title, IDictionary<string, object?>? parameters = null, Action<DialogConfigurator>? builder = null) where TContentComponent : ComponentBase;
    Task<MessageBoxResult> ShowMessageBoxAsync(string title, string message);
    Task<MessageBoxResult> ShowMessageBoxAsync(string title, string message, MessageBoxButton buttons, MessageBoxButton? primaryButton = null);

## IDrawerService

    Task<dynamic?> ShowAsync(RenderFragment content, DrawerConfiguration? config = null);
    Task<dynamic?> ShowAsync<TContentComponent>(IDictionary<string, object?>? parameters = null, DrawerConfiguration? config = null) where TContentComponent : ComponentBase;
    Task<dynamic?> ShowAsync<TContentComponent>(string title, IDictionary<string, object?>? parameters = null, Action<DrawerConfigurator>? builder = null) where TContentComponent : ComponentBase;

## IPopoverService

    void Destroy(string triggerId);
    void Close(string triggerId);
    void SetTrigger(RenderFragment content, PopoverConfiguration config);
    void Show(string triggerId);
    void RefreshSurface(string triggerId);

## ITooltipService

ITooltipService inherits IPopoverService and declares no additional members. Tooltip remains descriptive/non-interactive; use Popover for interactive content.

## IToastService

    Task<dynamic?> ShowAsync(RenderFragment content, ToastConfiguration? config = null);
    Task<dynamic?> ShowAsync(string title, Action<ToastConfigurator>? config = null);
    Task<dynamic?> ShowAsync<TContent>(ToastConfiguration? config = null, IEnumerable<KeyValuePair<string, object?>>? parameters = null) where TContent : ComponentBase;

The configuration, result and enum types belong to the owning component family. Load that component reference before constructing configuration or interpreting results. Do not infer enum members or overloads.
"""
    outputs["references/services-dock-and-property-editor.md"] = """# Dock and PropertyEditor service contracts

Namespace: Bluent.UI.Services.Abstractions.

## IDockService

Registered by AddBluentUI(). This is the application-facing coordination service for named dock panels and tool windows.

Events:

    event EventHandler<DockAreaUpdateEventArgs>? PanelActivated;
    event EventHandler<DockAreaUpdateEventArgs>? PanelDeactivated;
    event EventHandler<DockAreaUpdateEventArgs>? PanelRegistered;
    event EventHandler<DockAreaUpdateEventArgs>? PanelUnregistered;
    event EventHandler<DockAreaUpdateEventArgs>? PanelStateHasChanged;
    event EventHandler<DockAreaUpdateEventArgs>? PanelDockModeChanged;

Methods:

    void ActivatePanel(DockPanel panel);
    void DeactivatePanel(DockPanel panel);
    DockPanel? GetActivePanel(string dockName);
    string[] GetDockNames();
    List<DockPanel> GetRegisteredPanels(string dockName);
    void NotifyStateHasChanged(string dockName);
    void RegisterPanel(DockPanel panel, string dockName);
    void SetDockMode(string dockName, DockMode mode);
    void UnregisterPanel(DockPanel panel);

DockPanel is the panel model, not a standalone Razor widget. DockContainer and DockBar are the visual components. Load the DockPanel component reference for their composition, ownership and mode contracts.

## PropertyEditor extension points

These interfaces are consumer-facing extension points. AddBluentUI() does not register implementations for them; register application-specific implementations only when customizing PropertyEditor type-to-editor mapping.

    Type? GetEditorComponentType(PropertyInfo propertyInfo);
    IReadOnlyList<Type> GetPossibleTypes(Type baseType);

Use the exact interface methods above. Do not assume the provider or registry is automatically populated. See the PropertyEditor component reference for supported extension behavior and editor contracts.
"""
    outputs["references/services-dom-interop.md"] = """# DOM and browser interoperability

Namespace: Bluent.UI.Services.Abstractions.

IDomHelper is registered by AddBluentUI(), but it is low-level infrastructure used by Bluent components for browser measurement, focus, pointer, overflow and file-input integration. Prefer the corresponding Bluent component first. Use this interface directly only for a genuine custom/browser integration that cannot be expressed through an existing component.

Public contract:

    ValueTask<bool> CanInstallPwaAsync();
    Task DownloadAsync(string fileName, Stream stream);
    Task EvalVoidAsync(string script);
    Task ExitFullscreen();
    ValueTask<string> GetBrowserInfoAsync();
    ValueTask<string> GetOsInfoAsync();
    ValueTask<bool> InstallPwaAsync();
    Task InvokeClickEvent(string selector);
    Task InvokeClickEvent(ElementReference element);
    ValueTask<bool> IsMobileAsync();
    ValueTask<bool> IsPwaInstalledAsync();
    ValueTask<bool> MatchMediaAsync(string mediaQuery);
    ValueTask<DomRect?> GetBoundingClientRectAsync(string selector);
    Task RegisterSplitPanelSeparatorKeyboardHandlerAsync(ElementReference element);
    Task UnregisterSplitPanelSeparatorKeyboardHandlerAsync(ElementReference element);
    Task RequestFullscreen(string selector);
    Task RegisterPointerMoveHandler<THandler>(THandler component) where THandler : IPointerMoveEventHandler, IBluentComponent;
    Task UnregisterPointerMoveHandler<THandler>(THandler component) where THandler : IPointerMoveEventHandler, IBluentComponent;
    Task RegisterPointerUpHandler<THandler>(THandler component) where THandler : IPointerUpEventHandler, IBluentComponent;
    Task UnregisterPointerUpHandler<THandler>(THandler component) where THandler : IPointerUpEventHandler, IBluentComponent;

DomRect is the public geometry value returned by GetBoundingClientRectAsync. EvalVoidAsync executes JavaScript and should not be used as a shortcut around a missing Bluent component. Direct use is interactive/JS-dependent and must respect render-mode and disposal constraints.
"""


    index = [
        "# Bluent 3.0 Consumer Component Index",
        "",
        f"Baseline {SOURCE_TAG}: {summary['publicCandidates']} consumer candidates across {summary['retrievalFamilies']} package-scoped retrieval families.",
        "",
        "Search this index first and load only the selected reference.",
        "",
        "| NuGet package | Components |",
        "|---|---:|",
    ]
    package_counts = defaultdict(int)
    for record in records:
        package_counts[record["nugetPackageId"]] += 1
    for package_id, count in sorted(package_counts.items()):
        index.append(f"| {package_id} | {count} |")
    index.extend(["", "## Components by family", ""])
    for (package, family), rows in sorted(grouped.items()):
        index.extend([f"### {family} — {PACKAGE_IDS.get(package, package)}", ""])
        for row in sorted(rows, key=lambda x: str(x.get("markupName", "")).casefold()):
            ref = reference_by_key[row.get("contractKey", "")]
            index.append(f"- {row.get('markupName')} — [{ref.split('/')[-1]}]({ref}) · {row.get('route')}")
        index.append("")
    index.extend([
        "## Foundations and services",
        "",
        "- [Installation](references/foundations-installation.md)",
        "- [Design language](references/foundations-design-language.md)",
        "- [RTL and accessibility](references/foundations-rtl-accessibility.md)",
        "- [Overlay host](references/services-overlay-host.md)",
        "- [Overlay service API](references/services-overlay-api.md)",
        "- [Dock and PropertyEditor services](references/services-dock-and-property-editor.md)",
        "- [DOM/browser interoperability](references/services-dom-interop.md)",
        "",
        f"{summary['nonPublicReviewRecords']} non-public/infrastructure/internal review records are retained in manifest.json but excluded from standalone component selection.",
    ])
    outputs["COMPONENT-INDEX.md"] = "\n".join(index) + "\n"

    for ref, items in by_reference.items():
        slug = items[0][1]
        doc = DOCS / f"{slug}.md"
        narrative = extract_narrative(doc.read_text(encoding="utf-8-sig")) if doc.is_file() else []
        outputs[ref] = render_component_ref(slug, [item[0] for item in items], narrative)

    for key, (title, components, recipe) in PATTERNS.items():
        outputs[f"references/pattern-{key}.md"] = render_pattern(key, title, components, recipe)

    excluded = []
    for row in excluded_rows:
        exception = row.get("exception") or {}
        excluded.append({
            "package": row.get("package"),
            "nugetPackageId": PACKAGE_IDS.get(row.get("package"), row.get("package")),
            "markupName": row.get("markupName"),
            "family": row.get("family"),
            "classification": row.get("classification"),
            "contractKey": row.get("contractKey"),
            "consumerSelectable": False,
            "routeStatus": row.get("status"),
            "disposition": exception.get("disposition"),
            "reason": exception.get("reason"),
        })

    manifest = {
        "schemaVersion": "1.0.0",
        "skill": {"name": NAME, "version": SKILL_VERSION, "entryPoint": "SKILL.md", "license": "Apache-2.0"},
        "compatibility": {
            "bluentVersion": BLUENT_VERSION,
            "targetFramework": "net10.0",
            "verifiedPackageVersions": [BLUENT_VERSION],
            "supportedClients": ["Codex", "ChatGPT desktop", "Claude Code", "Cursor Agents", "Agent Skills-compatible clients"], "skillFormat": "Agent Skills open specification (agentskills.io)",
        },
        "source": {"tag": SOURCE_TAG, "commit": SOURCE_COMMIT, "evidenceBasis": "compiled public contract and v3.0.0 component demo route ledger"},
        "inventory": summary,
        "packages": [{"packageId": value, "version": BLUENT_VERSION, "contractPackage": key} for key, value in PACKAGE_IDS.items()],
        "retrievalFamilies": [
            {
                "package": package,
                "nugetPackageId": PACKAGE_IDS.get(package, package),
                "family": family,
                "components": [
                    {"markupName": row.get("markupName"), "contractKey": row.get("contractKey"), "reference": reference_by_key[row.get("contractKey", "")]}
                    for row in sorted(rows, key=lambda x: str(x.get("markupName", "")).casefold())
                ],
            }
            for (package, family), rows in sorted(grouped.items())
        ],
        "components": sorted(records, key=lambda x: (str(x["package"]), str(x["family"]), str(x["markupName"]))),
        "sharedBaseContracts": bases,
        "excludedTypes": excluded,
        "services": [
            {"name": "Containers", "package": "Bluent.UI", "namespace": "Bluent.UI.Components", "kind": "shared-overlay-host", "reference": "references/services-overlay-host.md", "consumerSelectable": True, "setup": "AddBluentUI(); mount one Containers in the interactive layout/DI scope"},
            {"name": "IDialogService", "package": "Bluent.UI", "namespace": "Bluent.UI.Services.Abstractions", "kind": "overlay-service", "reference": "references/services-overlay-api.md", "registeredBy": "AddBluentUI", "consumerSelectable": True},
            {"name": "IDrawerService", "package": "Bluent.UI", "namespace": "Bluent.UI.Services.Abstractions", "kind": "overlay-service", "reference": "references/services-overlay-api.md", "registeredBy": "AddBluentUI", "consumerSelectable": True},
            {"name": "IPopoverService", "package": "Bluent.UI", "namespace": "Bluent.UI.Services.Abstractions", "kind": "overlay-service", "reference": "references/services-overlay-api.md", "registeredBy": "AddBluentUI", "consumerSelectable": True, "usagePolicy": "Prefer Popover component unless service-triggered workflow is required"},
            {"name": "ITooltipService", "package": "Bluent.UI", "namespace": "Bluent.UI.Services.Abstractions", "kind": "overlay-service", "reference": "references/services-overlay-api.md", "registeredBy": "AddBluentUI", "consumerSelectable": True, "usagePolicy": "Prefer Tooltip component unless service-triggered workflow is required"},
            {"name": "IToastService", "package": "Bluent.UI", "namespace": "Bluent.UI.Services.Abstractions", "kind": "feedback-service", "reference": "references/services-overlay-api.md", "registeredBy": "AddBluentUI", "consumerSelectable": True},
            {"name": "IDockService", "package": "Bluent.UI", "namespace": "Bluent.UI.Services.Abstractions", "kind": "dock-service", "reference": "references/services-dock-and-property-editor.md", "registeredBy": "AddBluentUI", "consumerSelectable": True},
            {"name": "IPropertyEditorProvider", "package": "Bluent.UI", "namespace": "Bluent.UI.Services.Abstractions", "kind": "property-editor-extension", "reference": "references/services-dock-and-property-editor.md", "registeredBy": "consumer-defined", "consumerSelectable": True},
            {"name": "IPropertyEditorTypeRegistry", "package": "Bluent.UI", "namespace": "Bluent.UI.Services.Abstractions", "kind": "property-editor-extension", "reference": "references/services-dock-and-property-editor.md", "registeredBy": "consumer-defined", "consumerSelectable": True},
            {"name": "IDomHelper", "package": "Bluent.UI", "namespace": "Bluent.UI.Services.Abstractions", "kind": "low-level-dom-interop", "reference": "references/services-dom-interop.md", "registeredBy": "AddBluentUI", "consumerSelectable": True, "usagePolicy": "Advanced-only; prefer the corresponding Bluent component"},
        ],
        "references": sorted(outputs.keys()),
        "verification": {
            "compiledContract": "source-backed",
            "demoRouteAudit": "source/API route verified; runtime not implied",
            "razorBuild": "not-yet-run",
            "enumValues": "not-yet-inventoried",
            "aiEvaluation": "not-yet-run",
        },
    }
    outputs["manifest.json"] = json.dumps(manifest, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
    outputs["manifest.schema.json"] = json.dumps({
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "title": "Bluent Consumer Skill Manifest",
        "type": "object",
        "required": ["schemaVersion", "skill", "compatibility", "source", "inventory", "packages", "components", "excludedTypes"],
        "properties": {
            "schemaVersion": {"type": "string"},
            "skill": {"type": "object", "required": ["name", "version", "entryPoint"]},
            "compatibility": {"type": "object", "required": ["bluentVersion", "targetFramework", "verifiedPackageVersions"]},
            "source": {"type": "object"},
            "inventory": {"type": "object"},
            "packages": {"type": "array"},
            "components": {"type": "array", "minItems": 1},
            "excludedTypes": {"type": "array"},
            "services": {"type": "array"},
            "references": {"type": "array", "items": {"type": "string"}},
        },
        "additionalProperties": True,
    }, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
    license_path = ROOT / "LICENSE"
    if license_path.is_file():
        outputs["LICENSE.txt"] = license_path.read_text(encoding="utf-8-sig")
    return outputs


def normalize_generated_text(text):
    lines = text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    return "\n".join(line.rstrip() for line in lines).rstrip() + "\n"


def apply_outputs(outputs, check):
    normalized = {relative: normalize_generated_text(text) for relative, text in outputs.items()}
    missing, changed = [], []
    for relative, expected in normalized.items():
        target = SKILL / relative
        if not target.is_file():
            missing.append(relative)
        elif target.read_text(encoding="utf-8-sig") != expected:
            changed.append(relative)
    if check:
        if missing or changed:
            print(f"stale: {len(missing)} missing, {len(changed)} changed")
            for item in missing[:40]:
                print("MISSING", item)
            for item in changed[:40]:
                print("CHANGED", item)
            return 1
        print(f"current: {len(normalized)} generated files")
        return 0
    for relative, text in normalized.items():
        target = SKILL / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, encoding="utf-8", newline="\n")
    print(f"generated {len(normalized)} files in {SKILL.relative_to(ROOT)}")
    return 0

def make_zip():
    output = ROOT / "dist/skills" / f"{NAME}-{SKILL_VERSION}.zip"
    output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in sorted(SKILL.rglob("*")):
            if not path.is_file():
                continue
            rel = path.relative_to(SKILL.parent).as_posix()
            info = zipfile.ZipInfo(rel, date_time=(2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, path.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    digest = hashlib.sha256(output.read_bytes()).hexdigest()
    output.with_suffix(output.suffix + ".sha256").write_text(f"{digest}  {output.name}\n", encoding="utf-8")
    print(f"ZIP {output.relative_to(ROOT)}")
    print(f"SHA256 {digest}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--zip", action="store_true")
    args = parser.parse_args()
    try:
        actual = subprocess.run(["git", "rev-parse", f"{SOURCE_TAG}^{{commit}}"], cwd=ROOT, check=True, capture_output=True, text=True).stdout.strip()
        if actual.lower() != SOURCE_COMMIT.lower():
            raise ValueError(f"{SOURCE_TAG} resolved to {actual}, expected {SOURCE_COMMIT}")
        from enrich_bluent_consumer_bundle import enrich_outputs
        outputs = enrich_outputs(build_outputs())
        result = apply_outputs(outputs, args.check)
        if result == 0 and args.zip:
            make_zip()
        return result
    except Exception as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
