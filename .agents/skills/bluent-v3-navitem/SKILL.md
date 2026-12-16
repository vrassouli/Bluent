# Bluent v3 NavItem — Issue #518 task Skill

> Unreleased child-component work on `v3/issue-518-nav-item`, targeting `bluent-v3`. Do not apply this Skill to the released 2.x package; its existing NavList reference remains authoritative.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/518
- Parent: [NavList #466](../../../docs/v3/components/nav-list.md)
- Canonical reference: [NavItem v3](../../../docs/v3/components/nav-item.md)
- Design/API contract: [NAVITEM-DESIGN-AND-API-CONTRACT.md](../../../docs/v3/design/NAVITEM-DESIGN-AND-API-CONTRACT.md)
- API/assets: [NAVITEM-API-ASSET-INVENTORY.md](../../../docs/v3/design/NAVITEM-API-ASSET-INVENTORY.md)
- Migration: M85 in `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`
- Evidence: `docs/v3/quality/evidence/issue-518/README.md`
- Penpot: Bluent v3 Design System, Page 106 `98b14eb3-7de9-80c9-8009-1a19182ea896`; boards `98b14eb3-7de9-80c9-8009-1a1953eddc8b`, `98b14eb3-7de9-80c9-8009-1a195a758c46`, `98b14eb3-7de9-80c9-8009-1a1966791f04`. Editable draft inspected; no human designer sign-off or pixel-diff approval claimed.

## Public API contract

Keep exactly the source-backed direct parameters: `Text`, `Icon`, `Href`, `Match`, `ChildContent`, `Options`, `Expanded`, `ExpandedChanged`, `AutoCloseDrawer`. Preserve types/defaults from canonical docs. `disabled` is an unmatched native boolean attribute. Do not add `Size`, `Density`, `Appearance`, `Orientation`, custom keyboard, roving tabindex, typeahead, menu or new JS API. Compact presentation belongs to NavList.

## Ownership and semantics

- NavItem owns one row's route, disabled, disclosure and visual state.
- Legacy finding [#411](https://github.com/vrassouli/Bluent/issues/411) about expandable clickable `div` keyboard/ARIA behavior was fixed in the parent NavList work [#466 / PR #619](https://github.com/vrassouli/Bluent/pull/619). Do not reimplement parent-level keyboard/disclosure behavior here.
- NavList owns the named `nav` landmark/list, focus boundary, Escape and controlled group focus restoration.
- Drawer owns overlay/modal containment/dismissal/focus restoration. NavigationManager owns current route authority.
- Keep native `li`, anchors and disclosure buttons. Matched enabled route only: `aria-current="page"`.
- Expandable destinations use sibling anchor and disclosure button; `Options` is another sibling action area. Never nest interactive controls.
- Disabled destinations have no active href/current semantics and cannot set ancestor active-descendant state.
- Browser Tab/Shift+Tab, Enter and Space remain native. Do not add `menu` / `menuitem`, roving focus or a second focus manager.

## Visual decisions

Current route uses `colorBrandBackground2`, `colorBrandForeground2` and `colorBrandStroke1`; hover/pressed use state tokens; focus-visible remains a separate outline. Disabled rows suppress hover/pressed. Long labels wrap at narrow widths (including localized Persian text) rather than being clipped by ellipsis. Forced colors use Canvas/CanvasText/Highlight; reduced motion suppresses item/disclosure animation; RTL uses logical properties.

## Verification commands

```bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter 'FullyQualifiedName~NavItemComponentTests|FullyQualifiedName~NavListRenderSemanticsTests'
npm run build:scss --prefix src/Bluent.UI
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Interactive.Client/Bluent.UI.Demo.Interactive.Client.csproj --configuration Release --no-restore -warnaserror
dotnet publish src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore --output <publish-dir> -warnaserror
python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
```

HtmlRenderer is not browser/focus evidence. Record real browser/renderer/viewport/source SHA and artifacts separately. Browser-emulated forced-colors is not native OS Contrast Themes; AX snapshots are not spoken AT. Use exact limitations in the evidence log.

## Release boundary

Keep the task isolated on `v3/issue-518-nav-item`, PR base `bluent-v3` only. Do not merge into `Dev`/`main`, publish NuGet, update stable assets or deploy. Project #5 must remain `In progress` until a reviewable PR and evidence exist; `Done` only follows accepted merge into `bluent-v3`.
