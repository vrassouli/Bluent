# Bluent v3 ToolbarButtonItem — Issue #528 task Skill

> Unreleased v3 task handoff for `v3/issue-528-toolbar-button-item`, targeting `bluent-v3` only. The component is a retained standalone public compatibility API, not a modern Toolbar child. Existing released 2.x documentation and packages remain authoritative for 2.x consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/528
- Canonical reference: `docs/v3/components/toolbar-button-item.md`
- Design/API contract: `docs/v3/design/TOOLBAR-BUTTON-ITEM-DESIGN-AND-API-CONTRACT.md`
- Public source/asset inventory: `docs/v3/design/TOOLBAR-BUTTON-ITEM-API-ASSET-INVENTORY.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M99
- Evidence: `docs/v3/quality/evidence/issue-528/README.md`
- Owned Penpot file: Bluent v3 Design System, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 113 (`a65f3fc3-f6d0-80b7-8009-1caa201f0e50`), editable board `a65f3fc3-f6d0-80b7-8009-1caa203ad97d`. Board is an AI engineering draft, not human design sign-off.
- Source: `src/Bluent.UI/Components/ToolbarComponent/ToolbarButtonItem.razor(.cs)`.
- Demo: `/components/toolbar-button-items`, `src/Bluent.UI.Demo.Pages/Pages/Components/ToolbarButtonItems.razor`.
- Focused tests: `tests/RegexSampleGeneratorTest/ToolbarButtonItemContractTests.cs`.

## Public API — preserve exactly

- Namespace `Bluent.UI.Components.ToolbarComponent`, package `Bluent.UI`.
- Direct `[Parameter]` properties: `Text : string`, `MenuLabel : string?`, `Icon : IconDefinition?`, `OnClick : EventCallback`, `Dropdown : RenderFragment?`, `Appearance : ToolbarButtonAppearance` (Default / Primary / Subtle; default Default).
- Base class is `BluentUiComponentBase`; inherited public parameters include `Id`, `Class`, `Style`, `AdditionalAttributes` and Tooltip configuration.
- Disabled remains an unmatched native Boolean `disabled` attribute. No typed Disabled parameter is added.
- `MenuLabel` remains public but is not consumed by the current `ToolbarButtonItem` markup. Preserve it; do not claim it produces DOM output or accessible naming.

## Composition and ownership

- `Dropdown == null`: a single native command `<button>`.
- `Dropdown != null` and `OnClick` has no delegate: a single button with chevron is the Popover trigger; placement is `BottomStart`.
- `Dropdown != null` and `OnClick` has a delegate: a primary command button plus a sibling trailing Popover trigger; placement is `BottomEnd`.
- `ToolbarButtonItem` does not derive from `OverflowItemComponentBase`. It is not a child of the v3 `Toolbar`, does not register with `Overflow`, and does not implement Toolbar roving focus, arrow/Home/End keys, responsive relocation, orientation or RTL toolbar navigation.
- `ToolbarButton` (#522) is the separate modern Overflow-aware Toolbar command. Do not alias or merge their APIs.
- `Popover` owns popup placement, dismissal and focus restoration. A generic Dropdown fragment does not imply `role=menu`, menu focus or menu arrow-key behavior. When the consumer wants a menu, compose `MenuList` / `MenuItem` explicitly.

## Critical Split ID contract

The caller/component `Id` is the Popover/Tooltip trigger identity and stays on the trailing dropdown button. The primary command receives `AdditionalAttributes` with only `id` removed. Do not forward the same ID to both buttons. Preserve other caller ARIA/data/Boolean attributes on the primary button; propagate native disabled state to the trailing trigger. A present non-null string unmatched value (including `"false"`) is a present HTML Boolean attribute and therefore disables the trigger; a Boolean `false` or null does not.

`GetPrimaryActionAttributes` must not mutate the consumer's dictionary. Rebuild its cached filtered dictionary when parameters are set. Keep the behavior tested by `SplitCommandKeepsPrimaryActionAndDropdownTriggerAsDistinctButtons`.

## Accessibility and visuals

- Prefer visible Text or explicit caller `aria-label` / `aria-labelledby` when icon-only controls need a name. `MenuLabel` currently has no rendered effect.
- Native buttons supply Tab / Enter / Space semantics. Do not add a local keyboard manager or fake toolbar role.
- Popover generic content remains generic; only actual MenuList content has menu semantics.
- Keep the legacy `toolbar-button` class and emit `bui-toolbar-button` alongside it so the shared v3 styling is actually applied. Do not remove the legacy class hook.
- Shared styles provide `:focus-visible`, Dark-theme focus color, browser-emulated forced-colors Highlight/disabled colors and reduced-motion transition suppression. This does not claim native Windows Contrast Themes or spoken screen-reader testing.
- No private token, new CSS asset, JavaScript module, localization package or dependency is approved by this issue.
- Review Default/Primary/Subtle, icon/text and split/dropdown variants, focus-visible, disabled, LTR/Persian RTL, narrow widths, Light/Dark and browser-emulated forced-colors/reduced-motion where runtime is available.

## Verification

```bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ToolbarButtonItemContractTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
```

`HtmlRenderer` does not verify detached Popover surface rendering, browser focus movement/layout, native OS contrast or spoken screen-reader output. Report those only when separately exercised. Exact-head browser/hosted CI results belong in issue evidence, not as implied capabilities.

## Release and issue boundary

All changes remain on `v3/issue-528-toolbar-button-item`; PR base is `bluent-v3`. Project #5 uses Backlog → Ready → In progress → Review → Done. Move to Review only once the PR, evidence and AI-performed review are complete; Done only after accepted merge into `bluent-v3` and issue closure. Never merge to Dev/main/stable/2.x, publish packages, create releases or deploy from this issue.
