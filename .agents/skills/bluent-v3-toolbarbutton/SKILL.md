# Bluent v3 ToolbarButton — Issue #522 implementation Skill

> Task-specific handoff for `v3/issue-522-toolbar-button`, targeting `bluent-v3` only. ToolbarButton v3 is unreleased; existing 2.x references remain authoritative for released packages.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/522
- Parent Toolbar: `docs/v3/components/toolbar.md` and `docs/v3/design/TOOLBAR-DESIGN-AND-API-CONTRACT.md`
- Canonical ToolbarButton reference: `docs/v3/components/toolbar-button.md`
- Design/API contract: `docs/v3/design/TOOLBAR-BUTTON-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/TOOLBAR-BUTTON-API-ASSET-INVENTORY.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M91
- Evidence: `docs/v3/quality/evidence/issue-522/README.md`
- Owned Penpot file: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 112 `9496bca2-43d8-8054-8008-1b00c81f6618`; boards `9496bca2-43d8-8054-8008-1b00f0a67ba6`, `9496bca2-43d8-8054-8008-1b0113eaf2e3`, `9496bca2-43d8-8054-8008-1b0118619371`.
- Source: `src/Bluent.UI/Components/ToolbarComponent/ToolbarButton.cs`.
- Showcase: `/components/toolbars`, `src/Bluent.UI.Demo.Pages/Pages/Components/Toolbars.razor`.
- Focused tests: `tests/RegexSampleGeneratorTest/ToolbarRenderSemanticsTests.cs`.

## Public API and behavior

- Preserve all existing direct parameters and `ToolbarButtonAppearance` values (`Default`, `Primary`, `Subtle`).
- Add `Size : ButtonSize`, default `ButtonSize.Medium`; reuse the existing enum and pass it to the primary shared `Button` only. This is a per-command Button size, not a Toolbar-root Size/Density parameter.
- Size metrics align with Button/default theme tokens: Small 24px (12px text, 16px icon), Medium 32px (14px, 20px), Large 40px (16px, 22px). Existing `_toolbar-button.scss` applies the Small/Large modifiers to ToolbarButton; Medium omission preserves previous behavior.
- Do not add a direct `Disabled`, Density, Shape, Loading, selection or keyboard parameter. Disabled continues via inherited Boolean `AdditionalAttributes["disabled"]`.
- Primary output delegates native button/link activation, disabled behavior, tooltip, focus-visible and native `aria-pressed` to Button. Toggled null means ordinary Button; true/false use the existing ToggledChanged callback.
- Overflow output remains MenuItem. Preserve MenuLabel ?? Text, icon/link/callback/dropdown; do not forward ToolbarButton.Size to MenuItem. #517 Checked remains visual-only under role=menuitem: no aria-checked or menuitemcheckbox.
- MenuLabel supplies icon-only primary accessible name only when no caller aria-label/aria-labelledby exists.

## Ownership rules

- Toolbar #473 owns root semantics, orientation, roving focus, keyboard navigation, RTL arrow direction and normal Tab exit. Never add local key handlers or a competing focus registry.
- Button #428 owns native primary control behavior, size/appearance, disabled state, Tooltip and pressed state.
- Overflow #472 owns responsive measurement/relocation and observers.
- Popover owns popup lifecycle, positioning/dismissal and focus restoration; MenuList owns menu traversal/typeahead; MenuItem #517 owns item semantics/activation.
- Do not add local portals, observers, JS modules, theme tokens, icon/font assets, packages or localization providers.

## Verification

Run from the repository root:

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ToolbarRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
npm ci --prefix src/Bluent.UI
npm run build:scss --prefix src/Bluent.UI
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
```

For runtime acceptance, exercise `/components/toolbars` in Chrome/Edge on WebAssembly and production-published InteractiveServer. Cover 3 appearances × 3 sizes, default Medium, overflow relocation, disabled/toggled and native activation, horizontal/vertical/RTL keyboard flow, focus inside dropdown/Overflow, Light/Dark, forced-colors and reduced motion. Use the existing Toolbar runner/probe so keyboard, overflow and popup behavior are tested through their actual owners. Record exact commit, browser/runtime, assertions and cleanup results. Do not claim spoken AT, native Windows Contrast Themes, pixel-diff or WCAG certification unless separately performed.

## Release boundary

All work remains on `v3/issue-522-toolbar-button`; PR base is `bluent-v3` only. Never merge to Dev/main/stable/2.x, publish stable NuGet packages or deploy from this task. Project #5 uses Backlog → Ready → In progress → Review → Done; Review requires a reviewable PR and exact-head evidence, and Done requires accepted merge into `bluent-v3` and issue closure. AI-performed design/technical review must be labelled accurately; never claim a human designer/reviewer signed off.
