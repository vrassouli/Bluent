---
name: bluent-v3-consumer
description: Use when building or modifying Blazor applications with Bluent 3.0.0. Discover verified components and services, select UI patterns, retrieve exact Razor APIs, and build responsive accessible RTL-aware interfaces. Skip for Bluent library development or unsupported package versions.
license: Apache-2.0
compatibility: Bluent NuGet packages version 3.0.0; .NET 10; any Agent Skills-compatible client.
metadata:
  author: vrassouli
  skill-version: "1.0.0"
  bluent-version: "3.0.0"
  source-tag: "v3.0.0"
---

# Bluent 3.0 Consumer Skill

Use this Skill to build applications with Bluent. It is not a library-maintainer or component-implementation Skill.

## Version guard

1. Read the consuming project's PackageReference or central package versions.
2. This bundle is verified for Bluent 3.0.0 only. If the installed version differs, do not silently reuse this API contract.
3. Do not use the 2.x consumer Skill or historical v3 task Skills as the API authority for a 3.0.0 application.

## Retrieval workflow

1. Read VERSION.md and INSTALL.md only when setup/version context is needed.
2. Start with COMPONENT-INDEX.md to discover public components and references.
3. Use DECISION-GUIDE.md to select a component based on the user's problem; compare alternatives.
4. Load only relevant references/component-*.md files. Load service/foundation references only when needed.
5. Use manifest.json for exact package, namespace, CLR type, parameter, inherited/cascading parameter, callback, enum, service, registration, Blazor InputBase binding and evidence metadata.
6. Load service, enum, shared-base and public data-type references only when needed.
7. Follow the relevant references/pattern-*.md for application composition.

## Implementation rules

- Prefer an existing Bluent component or service when it satisfies the requirement. Do not rebuild its behavior with custom HTML, CSS or JavaScript.
- The compiled contract is authoritative for names and CLR types. Component references are authoritative for usage, defaults, composition and behavior.
- Do not invent parameters, events, callbacks, methods, enums, services, registration methods, render modes or CSS tokens.
- Cascading parameters are supplied by parent/context; do not set them as normal Razor attributes.
- RenderFragment parameters are content slots, not strings.
- Public CLR methods are not automatically supported consumer operations. Call only documented consumer methods.
- Use only source-recorded defaults and enum members; if no initializer is recorded, do not infer a default.
- Use nested components only inside their recorded parent. Do not instantiate excludedTypes or abstract shared bases as widgets.
- Preserve parent/child, service, focus, keyboard and disposal ownership.
- Microsoft Fluent 2 is a design reference, not a source of Bluent APIs.

## Context efficiency

Do not load all component references. Search the index, choose a family, open the exact reference, then retrieve only its related service/pattern reference.
