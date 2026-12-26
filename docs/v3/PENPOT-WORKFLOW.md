# Bluent v3 — Design-first contract: Penpot via VHD-Penpot

> **Mandatory for every issue under [Epic #416](https://github.com/vrassouli/Bluent/issues/416).** Penpot is the sole authoritative design tool for Bluent v3. Use the connected **VHD-Penpot** plugin/MCP integration to inspect and edit the owned Bluent v3 Design System file. Figma is not part of the v3 workflow unless the maintainer explicitly reauthorizes it. Follow [ISSUE-WORKFLOW.md](ISSUE-WORKFLOW.md) for GitHub Project status and [BRANCHING.md](BRANCHING.md) for v2/v3 isolation.

## Design source of truth

Every v3 issue must have a **real editable design artifact or meaningful design-decision/system-flow map** in the owned Bluent v3 Penpot file, before the corresponding design-dependent implementation. This covers foundations, tokens, components, charts/diagrams, application patterns, demos, docs/Skills, accessibility and migration.

**Tool and connection:** use the **VHD-Penpot** plugin from ChatGPT to connect to the correct editable **Bluent v3 Design System** file. Before design operations, read the Penpot High-Level Overview, inspect the current file/pages and identify the authoritative page/board. Use the VHD-Penpot API tools to create, edit, inspect and export design artifacts. Do not use the legacy PenPopt connection if VHD-Penpot is available and selected for the task. Do not switch to Figma when Penpot access fails; record the concrete access/permission blocker and keep the issue Blocked.

One **authoritative issue-specific design location** must be named in each issue and PR, with concrete Penpot file/page/board IDs, revision or date, review notes and implementation mapping. Do not silently maintain contradictory sources of truth. Never claim a design exists solely because code or screenshots exist.

**Verified imported Penpot Fluent 2 reference:** `Microsoft Fluent 2 Web (Community)`, file ID `b64f6665-c9ab-80b5-8008-c3cd9685a0a0`, revision 12, 51 pages, 124 reusable library components, 153 token sets. See [read-only import audit](design/penpot-fluent-import-audit.md). This is an upstream reference copy, not the authored Bluent v3 workspace. Never edit its reference pages/components/tokens as part of v3.

## Workspace layout

Use a coherent **Bluent v3 Design System** library/file in Penpot. Organize work into:

1. **Foundations:** primitive and semantic colors, typography, spacing, radius, elevation, motion, themes, high contrast, focus, density, and RTL/LTR.
2. **Components:** one traceable section per public component, including appearance, size, states, focus, validation, interaction and responsive variants.
3. **Patterns and application shell:** desktop/mobile business-app layouts, forms, dense data, navigation, overlays and cross-component workflows.
4. **Charts, Diagrams and Utilities:** maintain and improve distinctive non-Fluent functionality rather than deleting it or copying generic Fluent components.
5. **Quality and Migration:** parity checks, state matrices, decisions, old-to-new comparison, screenshot evidence and exceptions.

These are planned categories; do not claim all corresponding pages/components have been created.

## Required issue lifecycle

| GitHub Project transition | Design acceptance gate |
| --- | --- |
| **Backlog → Ready** | Specify intended design work, dependencies, upstream reference, required variants/states, review criteria and the Penpot page/board deliverable. For the issue that creates the design library, the artifact is the deliverable and need not exist beforehand. |
| **Ready → In progress** | Verify VHD-Penpot is connected to the actual Bluent v3 file. Link the target Penpot page/board and create/review it before design-dependent UI coding. |
| **In progress → Review** | Link concrete editable Penpot file, page and board IDs, design decision/revision, reviewed state matrix, exports if useful, and a mapping between the design and tested Blazor behavior. |
| **Review → Done** | Reviewer accepts design and implementation parity, exceptions, docs/Skills/demos and migration coverage; required CI passes; PR merges into `bluent-v3` only. |

For nonvisual foundation/automation/docs issues, record the meaningful UX/system flow, affected component map or architecture decision in Penpot; do not invent ornamental mockups to satisfy the workflow.

## Per-component review checklist

- Exact issue, Blazor API component/family, authoritative Penpot page/board and design revision.
- Component anatomy and applicable style, size, state, icon and density variants.
- Supported hover, pressed, selected, focus-visible, disabled, loading, validation and keyboard interactions.
- Light and dark, high-contrast considerations, typography/tokens, screen-reader and focus expectations.
- LTR/RTL, mobile and desktop composition, overlay/portal behavior where applicable.
- Implementation tests plus 100%-feature demo expectation, documentation, consumer Skills and migration guidance linked to the reviewed design.
- Explicit gaps and accepted differences; do not conflate design reference with implemented behavior.

## Changes and tool availability

- When design changes after implementation, update/review the authoritative Penpot design first; then align code, tests, demo, docs, Skills and migration ledger.
- If a design proves infeasible, record why and amend the authoritative Penpot design before accepting the new implementation.
- Never modify the imported Fluent 2 reference file as part of Bluent v3.
- If VHD-Penpot cannot access the correct editable Bluent v3 file, document the actual technical blocker and mark the issue Blocked with prior status and next action. Do not use Figma as a fallback.
- All code, docs and agent instructions remain isolated on `bluent-v3` or feature branches based on it. Do not update 2.x or its public design/assets. Do not mark Review/Done simply because a Penpot board exists.