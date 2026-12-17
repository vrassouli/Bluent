# Bluent v3 CardFloatingAction — Issue #516 task Skill

> Unreleased v3 implementation on `v3/issue-516-cardfloatingaction`, targeting `bluent-v3`. This is not a released package API. For 2.x consumers, use the existing 2.x Card documentation.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/516
- Canonical reference: `docs/v3/components/card-floating-action.md`
- Design/API contract: `docs/v3/design/CARDFLOATINGACTION-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/CARDFLOATINGACTION-API-ASSET-INVENTORY.md`
- Migration: M97 in `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`
- Penpot: owned **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 117 (`a65f3fc3-f6d0-80b7-8009-1c7a97b52148`); four editable board IDs are in the design/API contract.
- Source: `src/Bluent.UI/Components/CardComponent/CardFloatingAction.razor(.cs)`
- Parent positioning: `src/Bluent.UI/Styles/Components/_card.scss`
- Focused tests: `tests/RegexSampleGeneratorTest/CardFloatingActionRenderTests.cs`
- Showcase: `/components/card-floating-actions`
- Production InteractiveServer route: `/compatibility/card-floating-action-server`

## API and ownership rules

- Preserve the only direct nullable parameter: `ChildContent : RenderFragment?`, default null.
- Preserve inherited `Id`, `Class`, `Style`, `AdditionalAttributes`, and Tooltip members (`Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`).
- Keep one plain `div.card-floating-action`; omitted/empty content remains an empty wrapper.
- Do not add role, tabindex, click callbacks, keyboard handlers, focus manager, selection state, aria-pressed, aria-disabled, Size, Appearance, Orientation, Offset or Position parameters.
- The parent Card owns `position: relative`, child overlay positioning, z-index, 4px block-start / logical inline-end offsets, size, appearance, orientation, surface, radius, theme and root interaction semantics.
- The child is anchored to the Card root, not the preview or header.
- When the fragment contains interactive descendants, Card must use static/composite `role=group` semantics. Never nest controls in active whole-card OnClick, selectable Card, or linked Card.
- Caller-supplied Button/Link owns its accessible name, role, focus ring, keyboard/pointer/touch activation and disabled/pressed state. Icon-only actions need an accessible name.
- Keep DOM and Tab order in caller order. RTL mirrors only the logical physical corner; do not reverse content or focus order.
- Do not rely on hover-only reveal for the only action. The child remains visible for keyboard and touch interaction.
- Reuse existing parent/child token and focus/forced-colors/reduced-motion policies. Do not add a private token, JS module, localization resource or dependency.

## Validation

Run from repository root:

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~CardFloatingActionRenderTests
dotnet build src/Bluent.UI/Bluent.UI.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj -c Release --no-restore -warnaserror
npm run build:scss --prefix src/Bluent.UI
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet build Bluent.sln -c Release --no-restore -warnaserror
dotnet test Bluent.sln -c Release --no-build
```

Run real browser checks in Chrome and Edge across WebAssembly and production-published InteractiveServer. Verify parent offset/stacking, Light/Dark/brand, 320px, horizontal/vertical, LTR/Persian RTL, descendant button activation, disabled state and sequential focus. Treat browser forced-colors emulation separately from native OS Contrast Themes; treat Chromium AX separately from spoken screen-reader output.

Keep all work on `v3/issue-516-cardfloatingaction`, PR target `bluent-v3`. Never publish NuGet, deploy, or merge into stable Dev/main/2.x from this issue.
