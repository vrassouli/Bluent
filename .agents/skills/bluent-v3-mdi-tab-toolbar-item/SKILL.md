# Bluent v3 MdiTabToolbarItem — Issue #541 task Skill

> Unreleased v3 task handoff for `v3/issue-541-mdi-tab-toolbar-item`, targeting `bluent-v3` only. Released 2.x MDI consumers remain governed by the existing 2.x documentation.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/541
- Canonical MDI reference: `docs/v3/components/mdi-tabs.md`
- Design/API contract: `docs/v3/design/MDITABTOOLBARITEM-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/MDITABTOOLBARITEM-API-ASSET-INVENTORY.md`
- Shared MDI inventory/contract: `docs/v3/design/MDITAB-API-ASSET-INVENTORY.md` and `MDITAB-DESIGN-AND-API-CONTRACT.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M110
- Evidence: `docs/v3/quality/evidence/issue-541/README.md` and `AI-REVIEW.md`
- Owned Penpot: Bluent v3 Design System, Page 102 (`e930738c-cbbf-8074-8009-1edf254ce230`); boards `e930738c-cbbf-8074-8009-1edf785cec75`, `e930738c-cbbf-8074-8009-1edf7edc322c`, `e930738c-cbbf-8074-8009-1edf88508e9a`.
- Source: `src/Bluent.UI.Utilities/MdiTab/MdiTabToolbarItem.razor(.cs)`.
- Shared primitives: `ToolbarButton`, `ToolbarDivider`, `Overflow`, `Popover`, `MenuList`.
- Demo: `/mdi`, `src/Bluent.UI.Demo.Pages/Pages/Mdi/`.
- Tests: `MdiTabToolbarItemRenderSemanticsTests.cs` and `MdiTabRenderSemanticsTests.cs`.

## API and behavior rules

- Preserve the existing `MdiTabToolbarItem.Document : IMdiDocument?` parameter and `DisposeAsync()` contract. Do not add a public parameter, event, service, enum, CSS token, JavaScript API or package dependency.
- Keep `DocumentToolbarCommand` and `DocumentToolbarDivider` public signatures unchanged.
- Render items in `Document.Items` order. Divider items use shared `ToolbarDivider`; command items use shared `ToolbarButton`.
- Map `CanExecute()` to the existing native `disabled` attribute; invoke the existing async `OnClick` delegate. Host owns persistence, history and command policy.
- Command menu/accessibility label is non-whitespace `Text`, otherwise `Tooltip`. Keep `Tooltip` independently passed to shared Tooltip behavior. Icon-only commands therefore require a meaningful Tooltip when no external accessible naming mechanism exists.
- `ToolbarButton` uses `MenuLabel` for the icon-only primary `aria-label` and `MenuItem.Title` in Overflow. Do not invent a second overflow label path.
- `Toolbar` owns toolbar role/orientation and keyboard/focus navigation; `Overflow` owns measurement/relocation; `Popover` owns popup lifecycle/focus restoration; `MenuList` owns menu traversal. MDI owns no competing keyboard, focus, popup or measurement infrastructure.
- Keep command-manager identity subscription tracking, service notification subscription, dispatcher refresh and idempotent disposal. Do not expose internal `IMdiServiceEvents` publicly.

## Verification

```bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter 'FullyQualifiedName~MdiTabToolbarItemRenderSemanticsTests|FullyQualifiedName~MdiTabRenderSemanticsTests'
dotnet build src/Bluent.UI.Utilities/Bluent.UI.Utilities.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
python3 scripts/quality/audit_v3_public_inventory.py --check
git diff --check
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
```

Verify `/mdi` wide/narrow, LTR/Persian RTL, Light/Dark, text/icon-only commands, disabled state, divider and More behavior in a real browser. Record exact tested SHA and evidence. HtmlRenderer is not browser, native contrast or spoken AT proof.

## Branch boundary

All changes stay on `v3/issue-541-mdi-tab-toolbar-item`; PR base is `bluent-v3`. Do not merge/cherry-pick to `Dev`, `main`, stable or 2.x; do not publish stable packages or deploy. Project #5 must follow Backlog → Ready → In progress → Review → Done. `Done` requires accepted merge into `bluent-v3` and issue closure.
