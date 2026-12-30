# Bluent v3 ToolbarDivider — Issue #529 task Skill

> Unreleased v3 component guidance for the isolated task branch `v3/issue-529-toolbar-divider` targeting `bluent-v3`. This is not a released NuGet API; existing 2.x Toolbar and ToolbarDivider documentation remains authoritative for released consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/529
- Canonical reference: `../../../docs/v3/components/toolbar-divider.md`
- Design/API contract: `../../../docs/v3/design/TOOLBARDIVIDER-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `../../../docs/v3/design/TOOLBARDIVIDER-API-ASSET-INVENTORY.md`
- Parent Toolbar reference and contract: `../../../docs/v3/components/toolbar.md` and `../../../docs/v3/design/TOOLBAR-DESIGN-AND-API-CONTRACT.md`
- MenuDivider reference: `../../../docs/v3/components/menu-divider.md`
- Migration: M102 in `../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md`
- Demo: `/components/toolbars`
- Focused tests: `../../../tests/RegexSampleGeneratorTest/ToolbarDividerRenderSemanticsTests.cs`
- Evidence/review: `../../../docs/v3/quality/evidence/issue-529/README.md` and `../../../docs/v3/quality/evidence/issue-529/AI-REVIEW.md`
- Owned Penpot file `Bluent v3 Design System`, Page 121 (`82f1b79f-7e4f-80f1-8009-1d990132c438`), boards `82f1b79f-7e4f-80f1-8009-1d9901610f60`, `82f1b79f-7e4f-80f1-8009-1d9903154d13`, `82f1b79f-7e4f-80f1-8009-1d990575ab7b`. Engineering proposal, AI-reviewed; no human designer sign-off/pixel-diff certification.

## API and ownership rules

- `ToolbarDivider` has no component-specific public parameters. Do not add Orientation, Size, Label, Disabled, click, selection or keyboard parameters.
- `Overflow.Orientation` and `OverflowRenderContext` come from the existing cascade.
- Primary Toolbar row: `role="separator"`; horizontal Toolbar → vertical separator; vertical Toolbar → horizontal separator.
- Forward inherited Id/Class/Style and safe consumer metadata to the primary row. Filter role/orientation/hidden/focus/editability/accesskey/event-handler overrides.
- Overflow representation is the existing `MenuDivider`: decorative and `aria-hidden="true"`, not a role=separator, menuitem, keyboard stop or focus target. Do not duplicate the consumer primary Id.
- Toolbar owns roving focus; Overflow owns measurement/relocation; Popover owns popup positioning/dismissal/focus restoration; MenuList owns menu traversal; MenuItemGroup owns meaningful named menu grouping.
- Preserve Tooltip-family inherited members; tooltip registration is for the primary Toolbar identity only and is not a separator accessible-name substitute.
- Keep logical CSS and existing Fluent tokens. Forced-colors border uses system `CanvasText`. The divider has no motion/transition. Do not add JS, global tokens, services, packages or localization resources.

## Workflow

- Use the actual Status field of GitHub Project #5: Backlog → Ready → In progress → Review → Done. Never implement a Backlog item or simulate statuses with labels.
- Keep all work on `v3/issue-529-toolbar-divider`; only PR to `bluent-v3`. Never cherry-pick/merge/publish to `Dev`, `main`, stable or 2.x.
- Verify source and rendered output before changing contracts. Never invent API or assert support that was not tested.
- Compare actual Penpot boards with runtime rendering. Record delegated review as AI-performed; do not claim human designer approval, native OS Contrast Themes, spoken AT, WCAG certification or pixel-diff unless actually completed.

## Verification commands

```bash
npm run build:scss --prefix src/Bluent.UI
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ToolbarDividerRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
```

Complete full Release solution build/tests and Chrome/Edge × WebAssembly/production InteractiveServer browser checks before Review. See evidence README for the exact final matrix and residual boundaries.
