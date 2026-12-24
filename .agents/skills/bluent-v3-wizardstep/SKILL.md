# Bluent v3 WizardStep — Issue #521 task Skill (unreleased)

> **Completed and integrated:** PR [#684](https://github.com/vrassouli/Bluent/pull/684) merged Issue #521 into `bluent-v3` on 2026-12-16 (final PR head `227a85203364da4a37ac599b9070f371d3798336`; merge `5aa1bcac4993c3262e2226a361e8b8c0870ae1b5`). Issue #521 is closed and Project #5 Status is `Done`. This remains unreleased v3 integration, not a stable package. For released 2.x users, the existing [Wizard reference](../../../docs/components/wizard.md) remains authoritative.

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

## Post-merge audit (2026-12-23)

- Exact-head PR #684 hosted CI completed with **63 successes, 4 conditional skips, 0 failures** on final head `227a85203364da4a37ac599b9070f371d3798336`; merge commit `5aa1bcac4993c3262e2226a361e8b8c0870ae1b5`. Issue #521 is closed and Project #5 Status is `Done`.
- Current checkout `WizardRenderSemanticsTests`: **20/20**. Historical post-sync full Release solution build: **0 warnings / 0 errors**; full solution tests **849/849**. Demo.Pages, Demo.Interactive.Client and Demo.SSR Release builds passed with 0 warnings/errors.
- Retained Chrome runtime evidence is **18/18 InteractiveServer** (SignalR WebSocket connected) and **16/16 InteractiveWebAssembly**, combined **34/34**. Reduced-motion and browser-emulated forced-colors assertions belong only to the Server run; the WASM run remains the earlier 16/16 report. The later expanded WASM retry was interrupted before its first transition and is not counted.
- No post-merge diff exists in `WizardStep.razor(.cs)`, `_wizard.scss`, focused Wizard tests or `WizardStepShowcase.razor`. The only post-merge route file `WizardSteps.razor` was added by PR #743 / Issue #421 (Demo route/API coverage), not by #521. Parent Wizard behavior remains tracked by #479.
- The owned Penpot board remains DRAFT: its engineering structure and state intent were reviewed against source, but no independent human designer sign-off or pixel-diff certification is claimed. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver acceptance were not performed.