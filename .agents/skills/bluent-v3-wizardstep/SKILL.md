# Bluent v3 WizardStep — Issue #521 task Skill (unreleased)

> **Task-branch handoff.** Issue [#521](https://github.com/vrassouli/Bluent/issues/521); [PR #684](https://github.com/vrassouli/Bluent/pull/684); implementation commit `5f8be44e0896bad247ff1a64d8707b44aaa5c263`; base-sync merges `ab366adb134dcfba72b58eb138c0dbd254aae649` and `fca906c61dd846ac2e79dfaf969e8114f27af53b`; task branch `v3/issue-521-wizard-step` targets `bluent-v3`. This is not a released v3 consumer API. For released 2.x users, the existing [Wizard reference](../../../docs/components/wizard.md) remains authoritative.

## Source of truth

- Canonical v3 child reference: [WizardStep](../../../docs/v3/components/wizard-step.md).
- Design/API contract: [WizardStep design and API](../../../docs/v3/design/WIZARDSTEP-DESIGN-AND-API-CONTRACT.md).
- API and asset inventory: [WizardStep source map](../../../docs/v3/design/WIZARDSTEP-API-ASSET-INVENTORY.md).
- Acceptance evidence: [Issue #521 evidence](../../../docs/v3/quality/evidence/issue-521/README.md).
- Delegated AI review record: [Issue #521 review](../../../docs/v3/quality/reviews/issue-521.md), including #411 cross-check, findings, fixes, runtime matrix and residual limitations.
- Owned Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 89 `051a1ecc-751a-80d6-8009-16cbed2a5118`, #521 board `9496bca2-43d8-8054-8009-1ad68e97c17a` (DRAFT).
- Source: `src/Bluent.UI/Components/WizardComponent/WizardStep.razor(.cs)`; parent source `Wizard.razor(.cs)`.

## Public contract and ownership

- Preserve exactly five direct parameters: `Title`, `ChildContent`, `DeferredLoading`, `Index`, `IndexChanged`. Do not invent per-step `Disabled`, `Completed`, `Valid`, `Error`, `Loading`, `Size`, `Density`, `Appearance` or validation members.
- A step must be inside `Wizard`. The parent owns progress, order, current index, navigation and focus movement. The application owns data, form validation, persistence, loading/error/retry and completion.
- The root is a stable native `section[role=group]`, named by the matching parent progress item, with `tabindex=-1` and `hidden` when inactive. Do not reinterpret it as a tabpanel: Wizard progress is an ordered list, not a tablist.
- `DeferredLoading=false` keeps inactive children mounted. With `true`, inactive child components unmount/recreate while the registered panel shell remains. Keep durable state in parent/model.
- Title refresh, insertion/reindex callbacks and unregister-on-dispose are source-backed lifecycle behaviors; `IndexChanged` is awaited.
- Inherited `Id`, `Class`, `Style`, unmatched native attrs and Tooltip members are part of the supported surface. Tooltip lifecycle is shared with `BluentUiComponentBase`.

## Verified usage and QA

Use only the actual component syntax in the canonical reference and runnable `/components/wizards` showcase. Relevant source/test files and commands are listed in the reference and evidence README. Keep source, Release build, HtmlRenderer, browser runtime, Penpot parity, native OS contrast and spoken AT evidence separate. No stable NuGet version or full accessibility certification is implied.
