# Bluent v3 development router

> **Development-only Skill for maintaining the isolated bluent-v3 integration branch.** Stable Bluent 3.0.0 has been released. Consumer applications must use the standalone [Bluent v3 Consumer Skill](../bluent-v3-consumer/SKILL.md) and its v3.0.0 manifest. This router covers library development, issue workflow, design and integration; branch-head work after the v3.0.0 tag is not automatically part of the stable package.

## First decision: consumer or library development?

- **Application consuming Bluent 3.0.x:** inspect the exact installed NuGet version. Use the [Bluent v3 Consumer Skill](../bluent-v3-consumer/SKILL.md) only when that exact version is listed in `VERSION.md`; the current bundle is verified for 3.0.0 only. Do not infer patch-version compatibility.
- **Application consuming Bluent 2.x:** use the existing [Bluent 2.x consumer Skill](../bluent/SKILL.md), the actual installed package version and verified [2.x component references](../../../docs/components/inventory.md).
- **Implementation, design or documentation of Bluent itself:** use the [canonical v3 docs](../../../docs/v3/README.md), approved architecture, owned Penpot design, and the actual family issue/task branch. This development router is not a consumer API reference.
- **Question where version is unknown:** inspect the consuming project's NuGet/central package versions first. Do not silently switch a project between major versions.

## Evidence and component routing

1. Locate the **existing** component family in [the 66-family inventory](../../../docs/components/inventory.md). This establishes what exists in 2.x, **not** what has shipped in v3.
2. Find the corresponding family issue under [Epic #416](https://github.com/vrassouli/Bluent/issues/416); read its **real GitHub Project status**, PR base, and acceptance criteria. Follow [the component routing contract](COMPONENT-ROUTER.md).
3. For a family issue marked Backlog/Ready/In progress/Review, do not infer that its current branch work is included in stable v3.0.0. Consumer code must use only the API recorded for tag v3.0.0 in the Consumer Skill manifest.
4. For library development, check the actual merged bluent-v3 source, versioned canonical reference, full demo, tests, migration row and component-specific Developer Skill. The Consumer Skill remains the stable v3.0.0 authority for application code.
5. If a verified source or consumer documentation answer cannot be found, report the gap; never invent a parameter, event, Razor `@bind-` target, enum, asset path, service or ARIA behavior.

## Design-first and release isolation

- Design source is the project-owned **Bluent v3 Design System** Penpot file recorded in #419. The imported Microsoft Fluent kit is **read-only upstream reference**.
- Follow the [design-tool workflow](../../../docs/v3/PENPOT-WORKFLOW.md) and [branch policy](../../../docs/v3/BRANCHING.md). Each v3 task branch targets `bluent-v3` only. Never merge a v3 task into stable `Dev`, main, or existing 2.x.
- Experimental #418 brand/focus/Danger work is governed by its own accepted scope. Do not infer token availability from a design proposal or a later integration-branch change; check the installed v3.0.0 token contract before using a token.
- Distinguish static source analysis, .NET compilation, real WASM/InteractiveServer browser checks, Penpot geometry review, native OS contrast and assistive-technology testing. One does not certify another.

## Authoring a new component-family Skill

Only after the component's API and design have been independently verified, copy the [family Skill template](FAMILY-SKILL-TEMPLATE.md) into a dedicated component-specific Skill; complete its source/API/test/migration matrix and connect it to the [canonical component reference template](../../../docs/v3/COMPONENT-REFERENCE-TEMPLATE.md). Do not auto-generate 66 fictional completed Skills from the existing 2.x inventory.

## Finish rule

For each v3 contribution: identify the correct issue/branch, record design IDs, build/runtime outcomes and unknowns, route the component to its actual canonical docs, preserve compatibility unless an API break is explicitly approved, and never mark a task Done until its accepted PR merges into `bluent-v3` under [workflow](../../../docs/v3/ISSUE-WORKFLOW.md).

## Containers issue #544 routing

For library development on the #544 follow-on work, read the Containers task Skill and canonical v3 reference. For stable Bluent 3.0.0 application code, use the standalone Consumer Skill Containers reference. Keep one host per active interactive DI scope. The task's unreleased status applies only to its follow-on changes; use 2.x guidance only for 2.x packages.
