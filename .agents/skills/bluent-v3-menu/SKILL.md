# Bluent v3 Menu — implementation skill (#461)

> Task-branch guidance only. The component is unreleased and the design boards are editable DRAFTs pending final design/code parity review. This Skill is not the released 2.x Menu consumer reference.

## Ownership and provenance

- Product issue: [#461 — Menu](https://github.com/vrassouli/Bluent/issues/461)
- Task branch: `v3/issue-461-menu`
- Integration target: `bluent-v3` only.
- Canonical API: `docs/v3/components/menu.md`
- Design/API record: `docs/v3/design/MENU-DESIGN-AND-API-CONTRACT.md`
- Migration record: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md` — M45.
- Evidence ledger: `docs/v3/quality/evidence/issue-461/README.md`
- Demo: `/components/menus` in `src/Bluent.UI.Demo.Pages/Pages/Components/Menus.razor`.
- Existing working Figma file: [Bluent v3 working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc), page `14:2`, boards `213:169`, `213:305`, `213:375`. Penpot was unavailable; the repository-authorized Figma fallback was used. Boards remain DRAFT. Do not claim Penpot, human sign-off or pixel-diff acceptance.

## Source/API contract

- `Menu`: `Trigger` (required `RenderFragment`), `Items` (required `RenderFragment`), `Placement` (`Bottom` default) plus inherited `BluentUiComponentBase` identity, style, unmatched attributes and Tooltip members.
- `MenuList`: `ChildContent` plus inherited base members; renders named `role=menu`.
- `MenuItem`: `Title` (required), `OnClick`, `ChildContent` (submenu when present), `Icon`, `Checked`, `CheckedChanged(bool)`, `Role`, `Data`, `Href`, plus inherited base members.
- `MenuItemRole`: `MenuItem` (default), `MenuItemCheckbox`, `MenuItemRadio`.
- `MenuItemGroup`: required `Title`, optional `ChildContent`; renders `role=group` named by the visible title.
- `MenuDivider`: no direct public parameters; horizontal `role=separator`.
- `MenuItem.Data` is not passed to OnClick automatically. Do not invent a callback argument shape.
- Existing `Checked=true` visual behavior remains available on the default action role. Checkable interaction semantics require an explicit checkbox/radio role. CheckedChanged supplies the next Boolean state; when omitted, a checkbox item maintains local state. Radio group mutual exclusion is owned by the consumer.
- Checkable roles are invalid with a submenu or Href and throw at parameter validation.

## Keyboard/focus architecture

Reuse `src/Bluent.UI.Scripts/src/Popover/Popover.ts`; do not add a competing Menu-only listener/state machine. That file already owns the shared focus stack, keydown and menu type-ahead. For menu items its selector must include `menuitem`, `menuitemcheckbox`, and `menuitemradio`.

Expected behavior:

- ArrowUp/ArrowDown, Home/End: navigate enabled entries in the current menu and keep the focused item visible.
- Enter/Space: action closes; checkbox toggles and remains open; radio selects and remains open; submenu trigger opens the next level.
- Logical right/left arrows open/close submenus and reverse in RTL.
- Escape closes one level and restores focus to that level's trigger.
- Tab/Shift+Tab closes the complete open menu stack without preventing native tab navigation.
- Type-ahead uses the shared 700ms prefix buffer.
- Disabled items are skipped according to the existing Bluent policy.

Keep submenu portals non-modal and non-trapping. A nested MenuItem uses a Popover surface and a managed trigger. `Menu` cascades `BluentButtonManagedMenuTrigger` to a Bluent Button; custom triggers are responsible for equivalent disclosure ARIA.

## Styling rules

- Reuse the current theme tokens; do not introduce new global token aliases.
- Menu rows have the current 32px base size. No public `Size`, `Appearance`, `Density` or animation API is defined.
- Limit menu width/height to the viewport; overflow vertically with focus-aware scrolling.
- Preserve visible focus, forced-colors Canvas/Highlight/GrayText treatment and logical RTL submenu affordance.

## Validation and contribution notes

- Run `npm --prefix src/Bluent.UI.Scripts run build` after TypeScript changes.
- Run `npm --prefix src/Bluent.UI run build:scss` after SCSS changes.
- Run `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` and `dotnet test Bluent.sln --configuration Release --no-build`.
- Run the focused `MenuRenderSemanticsTests` (latest local run: 11/11) and source-contract tests (latest full solution: 478/478).
- Browser tests should cover Chrome/Edge × WebAssembly/production InteractiveServer, menu naming/roles/checked state, root trigger disclosure, all keyboard keys, nested Escape/Tab behavior, RTL submenu placement, long-menu scroll, 320px, Light/Dark and browser forced-colors. This task session verified Chrome InteractiveServer; Edge was not installed and the local WebAssembly host had an unresolved error overlay / service-worker 404. HtmlRenderer/build results do not prove browser behavior.
- Keep native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver and pixel-diff claims separate unless evidence is directly captured.
- Update this Skill, canonical docs, M45 migration row, `.bluent/PROJECT.md`, `.bluent/HANDOFF.md`, changelog and issue/PR with verified final-head results.
- All Epic #416 work remains on task branches from `bluent-v3`; PR targets `bluent-v3`. Never merge v3 work into `Dev`, `main` or stable 2.x branches or publish a stable package without separate explicit approval.
