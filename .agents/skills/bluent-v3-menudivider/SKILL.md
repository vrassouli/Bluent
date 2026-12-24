# Bluent v3 MenuDivider — implementation Skill (#526)

> **Completed and integrated:** PR [#694](https://github.com/vrassouli/Bluent/pull/694) merged Issue #526 into `bluent-v3` on 2026-12-17 (final head `0550087a0c123d8aebef9d126c3425d8e39a4edb`; merge `a3c6c2cb367b90a7b674308daa4f28a5f21f58ae`). Issue #526 is closed and Project #5 Status is `Done`. This remains unreleased v3 integration; released consumers continue using the existing 2.x reference until v3 is released.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/526
- Canonical reference: `docs/v3/components/menu-divider.md`
- Design/API contract: `docs/v3/design/MENUDIVIDER-DESIGN-AND-API-CONTRACT.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md` — M96
- Evidence: `docs/v3/quality/evidence/issue-526/README.md`
- Source: `src/Bluent.UI/Components/MenuListComponent/MenuDivider.cs`
- Styles: `src/Bluent.UI/Styles/Components/_menu-list.scss`
- Demo: `/components/menus#menudivider-rtl-showcase`
- Tests: `tests/RegexSampleGeneratorTest/MenuDividerRenderSemanticsTests.cs`
- Owned Penpot: Bluent v3 Design System file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 118 `a65f3fc3-f6d0-80b7-8009-1c90c4205c11`; boards `a65f3fc3-f6d0-80b7-8009-1c90d431dd08`, `a65f3fc3-f6d0-80b7-8009-1c90eebf6cc1`, `a65f3fc3-f6d0-80b7-8009-1c90f190aee4`.

## Non-negotiable contract

- `MenuDivider` declares no component-specific public parameters. Preserve the current API; do not add Orientation, Size, Inset, Variant, Label, click, selection, or keyboard parameters.
- It is a decorative visual break only: render `div.menu-divider[aria-hidden="true"]`, with no `role="separator"`, `role="menuitem"`, or `tabindex`.
- Filter caller `role`, `tabindex`, `aria-hidden`, `contenteditable`, `accesskey`, and all `on*` event-handler attributes. Preserve consumer `id`, inherited `Class`/`Style`, and safe metadata such as `data-*` and `title`.
- `MenuList` #462 owns direct-child navigation. Never add keyboard handlers, focus registries, or event listeners to MenuDivider. It is not part of the `role=menuitem` traversal sequence.
- `MenuItemGroup` #527 owns named logical group semantics. A visual border is not a group header.
- `ToolbarDivider` retains primary-toolbar separator semantics; its Overflow adapter may render MenuDivider. Do not edit ToolbarDivider or its primary row in this issue.
- Preserve the existing `Menu`, `MenuList`, `MenuItem`, `MenuItemGroup`, DockContainer and Toolbar Overflow consumers. Do not alter #527 implementation.
- Use logical `inline-size`, `margin-block`, and `border-block-end`; reuse `strokeWidthThin` / `colorNeutralStroke2`, and use system `CanvasText` in forced colors. Do not add global tokens or animation.
- Do not modify released 2.x source/docs/assets or stable package/release workflows.

## Verification

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~MenuDividerRenderSemanticsTests
npm run build:scss --prefix src/Bluent.UI
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
git diff --check
```

Also verify Light/Dark, RTL, 320px reflow, forced-colors emulation, focus exclusion and accessible-tree semantics in Chrome/Edge for WebAssembly and production InteractiveServer where available. Explicitly identify browser emulation versus native OS contrast, and AX inspection versus spoken screen-reader testing. Record exact SHA, per-cell results, screenshots/reports and skipped gates in the evidence ledger. Do not claim runtime or native AT evidence from HtmlRenderer/build results.

## Release boundary

Historical task branch `v3/issue-526-menudivider` was merged into `bluent-v3` through PR #694; no implementation remains pending for #526. This is v3 integration only, not a stable 2.x/NuGet release. Do not merge other v3 work into `Dev`/`main`, publish stable packages or deploy without explicit final approval.

## Post-merge audit (2026-12-23)

- PR #694 final head `0550087a0c123d8aebef9d126c3425d8e39a4edb` merged as `a3c6c2cb367b90a7b674308daa4f28a5f21f58ae` on 2026-12-17. Issue #526 is closed and Project #5 Status is `Done`.
- Exact-head hosted checks: **63 success, 4 skipped, 1 cancelled, 0 failures**. The cancelled job is WebKit/macOS InteractiveServer D2-D5 (run 50146692867 / job 154633145875). Do not report the final-head WebKit cell as passed.
- Current focused `MenuDividerRenderSemanticsTests`: **3/3**; Sass build passes; current Bluent.UI and Demo.Pages Release builds each have **0 warnings / 0 errors**. Historical full Release solution tests **905/905**, full Release build 0 warnings/errors.
- Published Chrome/Edge × WebAssembly/production InteractiveServer acceptance matrix: **144/144** (36 per cell), with RTL, light/dark, forced-colors emulation, safe structural-attribute filtering, decorative semantics and keyboard exclusion. The evidence is browser emulation, not native Windows Contrast Themes.
- No post-merge diff exists in MenuDivider source, `_menu-divider.scss` (styles remain in shared `_menu-list.scss`), focused tests or component implementation. `MenuDividers.razor` is a later Demo route update from PR #743 / Issue #421; do not attribute it to #526.
- Residual limits: no native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, human designer sign-off, pixel-diff or WCAG certification is claimed. Penpot page 118 remains an editable AI-authored engineering proposal.