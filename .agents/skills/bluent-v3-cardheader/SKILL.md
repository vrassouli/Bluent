# Bluent v3 CardHeader — Issue #512 task Skill

> **Unreleased v3 task-branch work.** This Skill is only for Issue #512 on `v3/issue-512-cardheader`, targeting `bluent-v3`. It is not a released v3 or 2.x consumer API. For installed 2.x NuGet consumers, use the existing [2.x Card documentation](../../../docs/components/card.md) and [2.x Bluent Skill](../bluent/SKILL.md). Never recommend installing an unreleased v3 package.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/512
- Canonical v3 reference: ../../../docs/v3/components/card-header.md
- Design/API contract: ../../../docs/v3/design/CARDHEADER-DESIGN-AND-API-CONTRACT.md
- Public API/asset inventory: ../../../docs/v3/design/CARDHEADER-API-ASSET-INVENTORY.md
- Migration ledger: ../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md — M84
- Evidence: ../../../docs/v3/quality/evidence/issue-512/README.md
- Parent family: Issue #452, Card; source and behavior in src/Bluent.UI/Components/CardComponent/
- Penpot: Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 105 / 98b14eb3-7de9-80c9-8009-1a153519a1c1, boards 98b14eb3-7de9-80c9-8009-1a1587defcde, 98b14eb3-7de9-80c9-8009-1a158a8b0781, 98b14eb3-7de9-80c9-8009-1a158d90f61e.

## API contract

CardHeader in Bluent.UI / Bluent.UI.Components has exactly five direct parameters:
- Image: RenderFragment?
- Header: RenderFragment?
- Description: RenderFragment?
- Action: RenderFragment?
- ContextualAction: bool (false by default)

No direct Size, Appearance, Click, Selected, Href, keyboard, focus, role or event API exists. Preserve the current public surface unless a separately approved issue changes it. Id is computed from the unmatched id attribute; it is not a declared CardHeader parameter. Class, Style and AdditionalAttributes are inherited. Tooltip parameters and lifecycle are inherited from BluentUiComponentBase.

## Composition rules

- Render order: Image, text wrapper (Header then Description), Action. Omitted fragments produce no wrapper.
- Image and Action remain non-shrinking. The text area can shrink; title is ellipsized; description wraps.
- Logical CSS places Image at inline-start and Action at inline-end; do not reorder DOM or keyboard sequence for RTL.
- ContextualAction adds only the existing contextual-action class. Shared Card CSS hides Action only for fine hover pointers at rest and reveals it on parent hover/focus-within. Coarse/touch pointers do not match the hide query.
- The parent Card owns surface, size, appearance, root semantics and focus behavior. If the header contains an independent child action, use a static/composite Card (group), not whole-card button/link/selection. Never nest interactive descendants in an interactive Card root.
- Header and Description are caller fragments; choose context-appropriate headings and content. Action should contain its own named native action control. CardHeader is not a focusable or keyboard-interactive control.
- Parent Card owns Dark, reduced-motion and forced-colors CSS. No CardHeader JS, localization resources or new tokens are added.

## Demo and verification

- Demo route: /components/card-headers (InteractiveAuto) in src/Bluent.UI.Demo.Pages/Pages/Components/CardHeaders.razor; shared interactive content and scoped CSS: CardHeaderShowcase.razor(.css). The production InteractiveServer probe reuses the same content.
- Focused tests: tests/RegexSampleGeneratorTest/CardHeaderRenderTests.cs (6/6 currently pass).
- Release build of Demo.Pages: 0 warnings, 0 errors at the recorded checkpoint.
- Run the full task gate: focused renderer tests; Bluent.UI and Demo.Pages Release builds; Sass/TypeScript; docs and Skill contracts; Markdown links; full solution Release build/test; Chrome/Edge × WebAssembly/production-published InteractiveServer against the new route; 320px, RTL, AX semantics, Tab/focus reveal, pointer hover, touch-input emulation, reduced-motion and browser-emulated forced-colors. The current five-run matrix is 90/90, 0 runtime exceptions and 0 failed network responses (four Chrome/Edge WASM/InteractiveServer cells plus the production InteractiveAuto main route). The main /components/card-headers route is InteractiveAuto; the same shared showcase content is used by the InteractiveServer probe. Dark-theme pixel parity, native Windows Contrast Themes, physical touch hardware and spoken AT remain unverified. Record exact SHA and JSON/PNG evidence.
- Never call a browser-emulated forced-colors screenshot native Windows Contrast Themes. Never claim spoken Narrator/NVDA/VoiceOver acceptance without an actual spoken session.

## Workflow and release boundary

Use the actual GitHub Project #5 Status: Backlog → Ready → In progress → Review → Done. Analysis is never processed without explicit maintainer instruction. Review requires a reviewable PR to bluent-v3 with exact-head checks and evidence; Done requires accepted merge into bluent-v3. Keep changes on v3/issue-512-cardheader. Do not merge to Dev/main, change 2.x assets, publish NuGet, tag or deploy. Never claim a human design review when only AI review was performed.

## Review status

Implementation and delegated source/accessibility review are complete for the current task scope. CardHeader product API/source and shared CSS were not modified; six focused tests and the complete 811-test solution suite pass. Chrome/Edge × WebAssembly/production-published InteractiveServer plus the production-published InteractiveAuto main route passed 90/90 assertions with zero runtime exceptions or failed network responses. Penpot page 105 is an editable AI-authored engineering proposal, not independent designer sign-off; its Roboto typography has not been pixel-diff approved. Hosted exact-head CI remains pending after push. Native Windows Contrast Themes, physical touch hardware and spoken screen-reader acceptance are not claimed.
