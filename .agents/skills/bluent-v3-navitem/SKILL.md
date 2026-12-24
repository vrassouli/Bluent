# Bluent v3 NavItem — Issue #518 task Skill

> **Completed and integrated:** PR [#678](https://github.com/vrassouli/Bluent/pull/678) merged into `bluent-v3` on 2026-12-16 (final PR head `6b0c99d6c0cc22d16f8414c3521e27661b089b0c`, merge commit `13698bff397a8d49186b78fe78b4a64e76975915`). Issue [#518](https://github.com/vrassouli/Bluent/issues/518) is closed and Project #5 Status is `Done`. This is unreleased v3 integration, not a stable 2.x or NuGet release; existing 2.x NavList documentation remains authoritative for released consumers.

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

Historical task branch `v3/issue-518-nav-item` was merged through PR #678 into `bluent-v3`. This completed issue does not authorize merging to `Dev`/`main`, NuGet publication, stable assets, tags or deployment. Any further changes require a separately scoped issue/branch.
## Completion record — 2026-12-23 audit

- PR #678 final head: `6b0c99d6c0cc22d16f8414c3521e27661b089b0c`; merged into `bluent-v3` as `13698bff397a8d49186b78fe78b4a64e76975915` on 2026-12-16.
- Exact-head hosted CI: **64 successful, 3 conditional skips, 0 failed**. Issue #518 was closed on 2026-12-16; Project #5 Status is `Done`.
- Current Issue #424 validation at task head `8c6e3570c474ac2d9ca136f03771bbbf9e1e6697`: focused `NavItemComponentTests` + `NavListRenderSemanticsTests` **13/13**; `Bluent.UI` and Demo.Pages Release builds **0 warnings / 0 errors**; SCSS build passed; full Release solution build **0 warnings / 0 errors** and full tests **1108/1108**, 0 failed / 0 skipped.
- NavItem source, shared NavList Sass, NavLists showcase and focused NavItem tests have no diff after merge `13698bff...` in the current #424 checkout.
- Retained task browser evidence is Chrome-focused: local InteractiveServer and WebAssembly probes, keyboard disclosure/Tab/Space/Escape, and 320px LTR/RTL/long-label checks; a production-published Chrome SSR semantic/DOM smoke was also recorded. The issue folder contains a consolidated README, not per-run JSON/PNG captures. No Edge-specific NavItem run, native Windows/macOS Contrast Themes, spoken Narrator/NVDA/VoiceOver, independent human designer sign-off or pixel-diff certification is claimed.
- Penpot Page 106 remains an editable AI-reviewed engineering draft. No stable 2.x/NuGet release or deployment is part of #518.