#!/usr/bin/env python3
"""Normalize the five compiled Bluent assembly snapshots into migration candidates.

This is an inventory/comparison aid. Candidate labels require source and consumer
review; it does not certify Razor, CSS, JS, runtime, browser or accessibility parity.
"""
from __future__ import annotations
import argparse
import json
import re
from pathlib import Path

PARAM = "Microsoft.AspNetCore.Components.ParameterAttribute"
CASCADING = "Microsoft.AspNetCore.Components.CascadingParameterAttribute"
OBSOLETE = "System.ObsoleteAttribute"


def load(path: Path) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    if data.get("Failures"):
        raise SystemExit(f"Assembly-load failures in {path}: {data['Failures']}")
    return data


def normalize_type_identity(value: str | None) -> str | None:
    """Remove CLR assembly binding metadata embedded in generic type names.

    The snapshots intentionally have different assembly versions. Comparing
    `IconDefinition, Version=2...` with `Version=3...` as a changed component
    parameter type is a false positive; assembly identities are recorded apart.
    """
    if value is None:
        return None
    return re.sub(r", Version=[^,]+, Culture=[^,]+, PublicKeyToken=[^,\]]+", "", value)


def nullable_state_map(shape: dict | None) -> dict[str, dict[str, str]]:
    """Return nullability states only for reference-type nodes in a CLR type tree."""
    result: dict[str, dict[str, str]] = {}
    if not shape:
        return result

    def visit(node: dict | None, path: str) -> None:
        if not node:
            return
        if node.get("ReferenceTypeNode"):
            result[path] = {
                "read": node.get("ReadState", "Unknown"),
                "write": node.get("WriteState", "Unknown"),
            }
        visit(node.get("ElementType"), f"{path}.element")
        for index, child in enumerate(node.get("GenericTypeArguments", [])):
            visit(child, f"{path}.generic[{index}]")

    visit(shape, "$")
    return result


def nullability_directions(before: dict[str, dict[str, str]], after: dict[str, dict[str, str]]) -> tuple[set[str], list[dict]]:
    """Classify effective nullable-reference annotation changes by direction."""
    directions: set[str] = set()
    details: list[dict] = []
    for path in sorted(before.keys() | after.keys()):
        old_states = before.get(path)
        new_states = after.get(path)
        if old_states is None or new_states is None:
            directions.add("shapeChanged")
            details.append({"path": path, "kind": "shapeChanged", "before": old_states, "after": new_states})
            continue
        for access in ("read", "write"):
            old_state, new_state = old_states.get(access, "Unknown"), new_states.get(access, "Unknown")
            if old_state == new_state:
                continue
            if old_state == "NotNull" and new_state == "Nullable":
                direction = "widened"
            elif old_state == "Nullable" and new_state == "NotNull":
                direction = "narrowed"
            elif old_state == "Unknown" and new_state in ("NotNull", "Nullable"):
                direction = "annotationAdded"
            elif old_state in ("NotNull", "Nullable") and new_state == "Unknown":
                direction = "annotationRemoved"
            else:
                direction = "mixed"
            directions.add(direction)
            details.append({"path": path, "access": access, "kind": direction,
                            "before": old_state, "after": new_state})
    return directions, details


def classify_nullability(before: dict[str, dict[str, str]], after: dict[str, dict[str, str]]) -> tuple[str | None, list[dict]]:
    directions, details = nullability_directions(before, after)
    if not directions:
        return None, []
    if "shapeChanged" in directions or len(directions) != 1:
        return "mixed", details
    return next(iter(directions)), details


def effective_parameters(type_info: dict) -> dict[str, dict]:
    result = {}
    for item in type_info.get("ComponentParameters", []):
        attrs = set(item.get("Attributes") or [])
        if PARAM not in attrs or CASCADING in attrs:
            continue
        result[item["Name"]] = {
            "type": normalize_type_identity(item.get("Type")),
            "rawType": item.get("Type"),
            "declaringType": item.get("Declaring"),
            "attributes": sorted(attribute for attribute in attrs if attribute not in {
                "System.Runtime.CompilerServices.NullableAttribute",
                "System.Runtime.CompilerServices.NullableContextAttribute",
            }),
            "nullableMetadata": (
                nullable_state_map(item.get("NullabilityShape"))
                if item.get("NullabilityRelevant", bool(item.get("NullabilityShape")))
                else None
            ),
            "defaultValueMetadata": item.get("DefaultValueMetadata", []),
            "editorRequired": bool(item.get("EditorRequired", False)),
            "requiredMember": bool(item.get("RequiredMember", False)),
            "writable": bool(item.get("Writable", True)),
            "initOnly": bool(item.get("InitOnly", False)),
            "eventCallback": bool(item.get("EventCallback", False)),
            "obsolete": OBSOLETE in attrs,
        }
    return result


def portable_consumer_output(value: str | None) -> str:
    """Return a repository-relative consumer output path, never a machine root."""
    if not value:
        raise ValueError("Missing ConsumerOutput in compiled API snapshot")
    normalized = str(value).replace("\\", "/")
    marker = "samples/Bluent.Migration/"
    index = normalized.casefold().find(marker.casefold())
    if index < 0:
        raise ValueError(
            "ConsumerOutput must point inside the checked-in migration sample; "
            f"received {value!r}"
        )
    return normalized[index:]


def compare(before: dict, after: dict) -> dict:
    old_assemblies = {x["Name"]: x for x in before["Assemblies"]}
    new_assemblies = {x["Name"]: x for x in after["Assemblies"]}
    changes: list[dict] = []
    assembly_identity_changes: list[dict] = []
    totals = {"assemblies": 0, "typesBefore": 0, "typesAfter": 0,
              "typesRemoved": 0, "typesAdded": 0, "baseTypeChanges": 0, "breakingCandidates": 0, "membersRemoved": 0,
              "membersAdded": 0, "componentParametersRemoved": 0,
              "componentParametersAdded": 0, "componentParameterTypesChanged": 0, "assemblyIdentityVersionChanges": 0,
              "genericConstraintsChanged": 0, "methodGenericConstraintsChanged": 0, "enumValueSetsChanged": 0,
              "enumValuesAdded": 0, "enumValuesRemoved": 0, "enumValueConstantsChanged": 0,
              "componentTags2x": 0, "componentTags3x": 0, "componentTagsAdded": 0, "componentTagsRemoved": 0, "interfacesChanged": 0,
              "componentParameterMetadataChanged": 0, "componentParameterNullabilityChanged": 0,
              "componentParameterNullabilityWidened": 0, "componentParameterNullabilityNarrowed": 0,
              "componentParameterNullabilityAnnotationAdded": 0, "componentParameterNullabilityAnnotationRemoved": 0,
              "componentParameterNullabilityMixed": 0,
              "interfacesAdded": 0, "interfacesRemoved": 0,
              "deprecatedAliasesRetained": 0}
    for assembly_name in sorted(old_assemblies.keys() | new_assemblies.keys()):
        old_assembly, new_assembly = old_assemblies.get(assembly_name), new_assemblies.get(assembly_name)
        if old_assembly is None or new_assembly is None:
            changes.append({"assembly": assembly_name, "kind": "Assembly", "change": "Added" if old_assembly is None else "Removed",
                            "classification": "Additive candidate" if old_assembly is None else "Breaking candidate"})
            continue
        totals["assemblies"] += 1
        old_identity, new_identity = old_assembly.get("Identity"), new_assembly.get("Identity")
        old_version, new_version = old_assembly.get("Version"), new_assembly.get("Version")
        if old_identity != new_identity:
            assembly_identity_changes.append({
                "assembly": assembly_name, "beforeIdentity": old_identity, "afterIdentity": new_identity,
                "beforeVersion": old_version, "afterVersion": new_version,
                "classification": "Assembly identity/version delta; not a component parameter type change. Validate package/runtime binding separately."
            })
        old_component_tag_list = old_assembly.get("ComponentTags", [])
        new_component_tag_list = new_assembly.get("ComponentTags", [])
        totals["componentTags2x"] += len(old_component_tag_list)
        totals["componentTags3x"] += len(new_component_tag_list)
        old_component_tags = {x["Type"]: x for x in old_component_tag_list}
        new_component_tags = {x["Type"]: x for x in new_component_tag_list}
        for component_type in sorted(old_component_tags.keys() | new_component_tags.keys()):
            old_tag = old_component_tags.get(component_type)
            new_tag = new_component_tags.get(component_type)
            if old_tag is None:
                totals["componentTagsAdded"] += 1
                changes.append({"assembly": assembly_name, "type": component_type, "kind": "ComponentTag",
                                "change": "Added", "after": new_tag, "classification": "Additive candidate"})
            elif new_tag is None:
                totals["componentTagsRemoved"] += 1
                changes.append({"assembly": assembly_name, "type": component_type, "kind": "ComponentTag",
                                "change": "Removed", "before": old_tag, "classification": "Breaking candidate"})

        old_types = {x["Name"]: x for x in old_assembly["Types"]}
        new_types = {x["Name"]: x for x in new_assembly["Types"]}
        totals["typesBefore"] += len(old_types); totals["typesAfter"] += len(new_types)
        for type_name in sorted(old_types.keys() | new_types.keys()):
            old_type, new_type = old_types.get(type_name), new_types.get(type_name)
            if old_type is None or new_type is None:
                removed = old_type is not None
                totals["typesRemoved" if removed else "typesAdded"] += 1
                changes.append({"assembly": assembly_name, "type": type_name, "kind": "Type",
                                "change": "Removed" if removed else "Added",
                                "classification": "Breaking candidate" if removed else "Additive candidate"})
                continue
            old_base = normalize_type_identity(old_type.get("Base"))
            new_base = normalize_type_identity(new_type.get("Base"))
            if old_base != new_base:
                totals["baseTypeChanges"] += 1
                changes.append({"assembly": assembly_name, "type": type_name, "kind": "BaseType",
                                "before": old_base, "after": new_base,
                                "classification": "Breaking candidate"})
            old_interfaces = {normalize_type_identity(value) for value in old_type.get("Interfaces", [])}
            new_interfaces = {normalize_type_identity(value) for value in new_type.get("Interfaces", [])}
            removed_interfaces = sorted(old_interfaces - new_interfaces)
            added_interfaces = sorted(new_interfaces - old_interfaces)
            if removed_interfaces or added_interfaces:
                totals["interfacesChanged"] += 1
                totals["interfacesAdded"] += len(added_interfaces)
                totals["interfacesRemoved"] += len(removed_interfaces)
                interface_classification = (
                    "Review candidate; verify inherited contracts and assignability"
                    if removed_interfaces and added_interfaces
                    else "Breaking candidate" if removed_interfaces
                    else "Additive candidate"
                )
                changes.append({"assembly": assembly_name, "type": type_name, "kind": "Interfaces",
                                "removed": removed_interfaces, "added": added_interfaces,
                                "classification": interface_classification})
            old_generic_parameters = old_type.get("GenericParameters", [])
            new_generic_parameters = new_type.get("GenericParameters", [])
            if old_generic_parameters != new_generic_parameters:
                totals["genericConstraintsChanged"] += 1
                changes.append({"assembly": assembly_name, "type": type_name, "kind": "GenericConstraints",
                                "before": old_generic_parameters, "after": new_generic_parameters,
                                "classification": "Breaking candidate"})
            old_enum_values = old_type.get("EnumValues", [])
            new_enum_values = new_type.get("EnumValues", [])
            if old_enum_values != new_enum_values:
                old_enum_by_name = {value["Name"]: str(value["Value"]) for value in old_enum_values}
                new_enum_by_name = {value["Name"]: str(value["Value"]) for value in new_enum_values}
                added_enum_values = [value for value in new_enum_values if value["Name"] not in old_enum_by_name]
                removed_enum_values = [value for value in old_enum_values if value["Name"] not in new_enum_by_name]
                changed_enum_constants = [
                    {"Name": name, "before": old_enum_by_name[name], "after": new_enum_by_name[name]}
                    for name in sorted(old_enum_by_name.keys() & new_enum_by_name.keys())
                    if old_enum_by_name[name] != new_enum_by_name[name]
                ]
                totals["enumValueSetsChanged"] += 1
                totals["enumValuesAdded"] += len(added_enum_values)
                totals["enumValuesRemoved"] += len(removed_enum_values)
                totals["enumValueConstantsChanged"] += len(changed_enum_constants)
                enum_classification = (
                    "Breaking candidate"
                    if removed_enum_values or changed_enum_constants
                    else "Additive candidate"
                )
                changes.append({"assembly": assembly_name, "type": type_name, "kind": "EnumValues",
                                "before": old_enum_values, "after": new_enum_values,
                                "added": added_enum_values, "removed": removed_enum_values,
                                "constantChanges": changed_enum_constants,
                                "classification": enum_classification})
            old_member_map = {(m["Kind"], m["Name"], normalize_type_identity(m["Signature"])): m for m in old_type.get("Members", [])}
            new_member_map = {(m["Kind"], m["Name"], normalize_type_identity(m["Signature"])): m for m in new_type.get("Members", [])}
            old_members, new_members = set(old_member_map), set(new_member_map)
            removed_members, added_members = old_members - new_members, new_members - old_members
            totals["membersRemoved"] += len(removed_members); totals["membersAdded"] += len(added_members)
            for kind, name, signature in sorted(removed_members):
                changes.append({"assembly": assembly_name, "type": type_name, "kind": f"{kind}:{name}",
                                "before": signature, "classification": "Breaking candidate"})
            for kind, name, signature in sorted(added_members):
                changes.append({"assembly": assembly_name, "type": type_name, "kind": f"{kind}:{name}",
                                "after": signature, "classification": "Additive candidate"})
            for member_key in sorted(old_members & new_members):
                old_member = old_member_map[member_key]
                new_member = new_member_map[member_key]
                old_method_parameters = old_member.get("GenericParameters", [])
                new_method_parameters = new_member.get("GenericParameters", [])
                if old_method_parameters != new_method_parameters:
                    totals["methodGenericConstraintsChanged"] += 1
                    changes.append({"assembly": assembly_name, "type": type_name,
                                    "kind": f"MethodGenericConstraints:{member_key[1]}",
                                    "before": old_method_parameters, "after": new_method_parameters,
                                    "classification": "Breaking candidate"})
            old_params, new_params = effective_parameters(old_type), effective_parameters(new_type)
            for param_name in sorted(old_params.keys() | new_params.keys()):
                old_param, new_param = old_params.get(param_name), new_params.get(param_name)
                if old_param is not None and new_param is None:
                    totals["componentParametersRemoved"] += 1
                    changes.append({"assembly": assembly_name, "type": type_name, "kind": "ComponentParameter",
                                    "name": param_name, "before": old_param["type"], "classification": "Breaking candidate"})
                    continue
                if old_param is None and new_param is not None:
                    totals["componentParametersAdded"] += 1
                    changes.append({"assembly": assembly_name, "type": type_name, "kind": "ComponentParameter",
                                    "name": param_name, "after": new_param["type"], "classification": "Additive candidate"})
                    if new_param["obsolete"]:
                        totals["deprecatedAliasesRetained"] += 1
                    continue
                if old_param is None or new_param is None:
                    continue

                if old_param["type"] != new_param["type"]:
                    totals["componentParameterTypesChanged"] += 1
                    changes.append({"assembly": assembly_name, "type": type_name, "kind": "ComponentParameterType",
                                    "name": param_name, "before": old_param["type"], "after": new_param["type"],
                                    "classification": "Breaking candidate"})

                metadata_fields = (
                    "declaringType", "attributes", "nullableMetadata", "defaultValueMetadata", "editorRequired",
                    "requiredMember", "writable", "initOnly", "eventCallback"
                )
                metadata_changes = {
                    field: {"before": old_param.get(field), "after": new_param.get(field)}
                    for field in metadata_fields
                    if old_param.get(field) != new_param.get(field)
                }
                if metadata_changes:
                    totals["componentParameterMetadataChanged"] += 1
                    nullability_classification = None
                    nullability_details = []
                    if "nullableMetadata" in metadata_changes:
                        totals["componentParameterNullabilityChanged"] += 1
                        nullability_classification, nullability_details = classify_nullability(
                            old_param.get("nullableMetadata") or {}, new_param.get("nullableMetadata") or {}
                        )
                        counter_name = {
                            "widened": "componentParameterNullabilityWidened",
                            "narrowed": "componentParameterNullabilityNarrowed",
                            "annotationAdded": "componentParameterNullabilityAnnotationAdded",
                            "annotationRemoved": "componentParameterNullabilityAnnotationRemoved",
                            "mixed": "componentParameterNullabilityMixed",
                            "shapeChanged": "componentParameterNullabilityMixed",
                        }.get(nullability_classification)
                        if counter_name:
                            totals[counter_name] += 1
                    changes.append({"assembly": assembly_name, "type": type_name,
                                    "kind": "ComponentParameterMetadata", "name": param_name,
                                    "metadata": metadata_changes,
                                    "nullabilityClassification": nullability_classification,
                                    "nullabilityDetails": nullability_details,
                                    "classification": "Review candidate; verify source initializer and consumer binding semantics"})
                if not old_param["obsolete"] and new_param["obsolete"]:
                    totals["deprecatedAliasesRetained"] += 1
                    changes.append({"assembly": assembly_name, "type": type_name, "kind": "ComponentParameter",
                                    "name": param_name, "classification": "Deprecated; retained for compatibility"})
    totals["assemblyIdentityVersionChanges"] = len(assembly_identity_changes)
    totals["breakingCandidates"] = sum(change.get("classification") == "Breaking candidate" for change in changes)
    changes.sort(key=lambda x: (x.get("assembly", ""), x.get("type", ""), x.get("kind", ""), x.get("name", "")))
    return {"scope": "Compiled public CLR API comparison for five Bluent assemblies, including inherited effective Razor [Parameter] properties. Candidate classifications require semantic review. CSS, JS, runtime, Razor tag-helper parsing, browser and accessibility behavior are separate evidence gates.",
            "baseline": {
                "2x": portable_consumer_output(before.get("ConsumerOutput")),
                "3x": portable_consumer_output(after.get("ConsumerOutput")),
            },
            "assemblies": sorted(old_assemblies.keys() | new_assemblies.keys()),
            "assemblyIdentityChanges": assembly_identity_changes,
            "componentTagInventory": {
                "2x": {name: old_assemblies[name].get("ComponentTags", []) for name in sorted(old_assemblies)},
                "3x": {name: new_assemblies[name].get("ComponentTags", []) for name in sorted(new_assemblies)},
            },
            "summary": totals, "changes": changes}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--before", type=Path, required=True)
    parser.add_argument("--after", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    report = compare(load(args.before), load(args.after))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(report["summary"], ensure_ascii=False, indent=2))
    print(f"API comparison written to {args.output}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
