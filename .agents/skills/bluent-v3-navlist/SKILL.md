# Bluent v3 NavList — Issue #466 task Skill

> **Implementation and delegated design review complete · hosted exact-head CI / PR acceptance pending · unreleased.** Use only for `v3/issue-466-navlist` targeting `bluent-v3`. The existing 2.x NavList reference remains authoritative for released consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/466
- Canonical reference: `docs/v3/components/nav-list.md`
- Design/API contract: `docs/v3/design/NAVLIST-DESIGN-AND-API-CONTRACT.md`
- API and assets: `docs/v3/design/NAVLIST-API-ASSET-INVENTORY.md`
- Evidence: `docs/v3/quality/evidence/issue-466/README.md`
- Approved Figma fallback: [Bluent v3 Design System](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc), page `00 · Foundation research (#417)` (`0:1`); [Anatomy/API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=298-3) (`298:3`), [States/themes/responsive](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=298-45) (`298:45`), [Keyboard/a11y/ownership](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=298-89) (`298:89`). All are marked `DELEGATED DESIGN ACCEPTED`; this is delegated AI review, not independent human sign-off or pixel-diff certification.
- Source: `src/Bluent.UI/Components/NavListComponent/`
- JS helper: `src/Bluent.UI.Scripts/src/NavList/NavListKeyboard.ts`
- Demo: `/components/nav-lists`
- Focused tests: `tests/RegexSampleGeneratorTest/NavListRenderSemanticsTests.cs`

## Public API guardrails

- `NavList`: `ChildContent`, `Compact`, `CollapsedWidth`.
- `NavItem`: `Text`, `Icon`, `Href`, `Match`, `ChildContent`, `Options`, `Expanded`, `ExpandedChanged`, `AutoCloseDrawer`.
- Keep inherited base and Tooltip members. Do not add a new public parameter, Size, Orientation, Appearance, Density, roving tabindex, typeahead, menu role or keyboard-mode API without a separate approved scope.
- Preserve the native route anchor and current `aria-current=page` marker. Expandable `Href` items require a sibling route link and disclosure button; never wrap nested interactive links in a link/button.
- `Options` is a sibling action region, not a child of the route/disclosure control.

## Semantics and interaction

- Root is a named native `nav` landmark with semantic list structure; do not use `role=menu` / `role=menuitem` for app navigation.
- An expandable group uses a native button with meaningful accessible name, `aria-expanded`, and `aria-controls` referencing its submenu.
- Native Tab/Shift+Tab order is retained. Enter activates links/buttons; Space toggles the native disclosure button.
- Escape closes the nearest expanded group and restores focus to its disclosure button; subsequent Escape closes parent groups.
- Focus moving within the NavList must not close groups; focus leaving the root collapses expanded groups. External controlled collapse returns focus when it was inside the submenu.
- Drawer owns its overlay, containment, outside dismissal and focus restoration. Do not create a second portal/focus manager. `AutoCloseDrawer` remains source-backed.
- Detach `NavigationManager.LocationChanged`, the root-scoped native Escape keydown listener, the .NET callback reference and JS module references during disposal. The capture listener is attached only to the owning `nav.bui-nav-list`, resolves the nearest expanded item inside that same nav (not a nested NavList), and prevents one Escape event from collapsing multiple ancestors. Never register a document/window-global listener.
- Keep RTL spacing/chevrons logical; use existing semantic theme tokens, forced-colors system values and reduced-motion handling.

## Verification

```bash
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~NavListRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
```

Treat HtmlRenderer, Release build, real browser, visual/RTL, native OS contrast and spoken assistive technology as separate evidence. Exact-head browser evidence must name browser, renderer, source SHA, assertions and retained artifacts. Do not infer native High Contrast from browser forced-colors emulation or spoken AT from AX snapshots.

## Release boundary

Keep work on `v3/issue-466-navlist`, PR base `bluent-v3` only. Do not merge to `Dev`/`main`, publish stable NuGet packages, alter 2.x assets or deploy. Project #5 must follow Backlog → Ready → In progress → Review → Done. Review needs a reviewable PR, exact-head local/hosted evidence, real design references/parity, demo/docs/Skill/migration; Done requires acceptance and merge into `bluent-v3`.

## 2026-12-11 completion checkpoint

- NavList design/API parity has been accepted under the maintainer-delegated task review. The Figma fallback boards are linked above; `NavItem.Icon` is source-verified as `IconDefinition?`.
- Local Release solution build: 0 warnings / 0 errors. `RegexSampleGeneratorTest`: 544/544. Docs, Skills, Markdown links, interaction source, Popover foundation and Popover JS bundle contracts pass.
- Shared Popover async focus restoration now ties delayed repair to the exact trigger/generation, repairs render-only focus moves after InteractiveServer acknowledgements, and yields to trusted user pointer/keyboard/click input. Regression tests cover the user-intent and generation guards.
- Real Chrome Popover runtime: WebAssembly 124/124 and production InteractiveServer 93/93. NavList browser checks remain 19/19, headed native macOS keyboard 13 trusted key events, plus Drawer lifecycle/route auto-close/zero-motion checks. Evidence is under `docs/v3/quality/evidence/issue-466/`.
- Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver have not been tested; browser forced-colors emulation and Chromium AX snapshots are not substitutes. No blanket WCAG certification is claimed.
- Exact-head GitHub Actions must be green after the final pushed merge-base/evidence commit. Project #5 must remain In progress until PR #619 is reviewable and moves to Review; Done only after it merges into `bluent-v3`. No Dev/main/2.x, package publication, release or deployment.
