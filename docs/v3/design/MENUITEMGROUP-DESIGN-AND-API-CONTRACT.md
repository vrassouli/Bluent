# MenuItemGroup — Design and API contract (#527)

**State:** AI-performed design/API/accessibility review complete; merged into unreleased `bluent-v3` via PR #695 as `f63807a59540e612ce706520a317322db0ae3405` (2026-12-18). Exact-head hosted CI passed 12/12 workflows. This is an engineering design and verification record, not human designer sign-off or pixel-diff certification.

## Ownership

- Menu (#461): trigger disclosure and root Menu/Popover lifecycle.
- MenuList (#462): menu naming, live menuitem sequence, typeahead, ArrowUp/Down and Home/End.
- MenuItem (#517): command role, label, action, disabled state, link and submenu behavior.
- MenuDivider (#526): decorative separator output.
- **MenuItemGroup (#527): structural grouping wrapper and accessible name only.**
- Popover: detached-surface mechanics, positioning, dismissal and focus lifecycle.

## Source audit and API

Source: `src/Bluent.UI/Components/MenuListComponent/MenuItemGroup.razor(.cs)`; existing title styles are in `src/Bluent.UI/Styles/Components/_menu-list.scss`, selector `.item-group > .title`.

Direct parameters:
- `Title : string`, `[Parameter, EditorRequired]`, required and displayed as heading.
- `ChildContent : RenderFragment?`, `[Parameter]`, optional.

Inherited: `Id`, `Class`, `Style`, `AdditionalAttributes` and Tooltip-family API. No new direct CLR parameter, callback, enum, JS module, resource, global token or package dependency is introduced.

## Semantic decision

Render one root `div[role="group"]`; its `aria-labelledby` references the visible title. The title receives a deterministic ID derived from the group's inherited component ID (`{Id}-title`).

Preserve inherited ID/class/style resolution. Forward safe unmatched attributes. Filter conflicting and interactive root overrides: role, competing accessible-name/hidden attributes, tabindex, contenteditable, accesskey and all `on*` handlers. The title remains the single accessible-name source.

The wrapper has no tabindex, click behavior, selected/disabled state, roving focus, focus ring, menuitem role or keyboard handler. Empty ChildContent remains valid.

## Menu sequence and regression boundary

The existing MenuList runtime builds its sequence from visible `[role="menuitem"]` descendants whose nearest `[role="menu"]` is the current menu. MenuItem descendants nested in `role="group"` therefore remain in the same parent sequence in DOM order. Nested submenu descendants remain excluded by that nearest-menu boundary.

This protects the Menu keyboard/accessibility findings historically tracked under #411 and the subsequent #461/#462/#517 work: a group must not become a focus stop, split the parent item sequence, or absorb item activation, disabled or submenu logic.

## Fluent 2 and visual states

Fluent 2 menu guidance treats a group heading as a structural label for related commands. Bluent retains the existing title style (secondary foreground, semibold, existing 32px title row and padding); no interactive hover/pressed/selected/disabled treatment is assigned to the group.

MenuItem owns hover, pressed, focus-visible, disabled and checked-visual states. MenuList/Popover own menu-level interactions. Light/Dark use existing semantic tokens. Forced-colors legibility comes from normal text/system color handling; group identity is not communicated by color alone. No group animation is introduced.

## RTL and responsive

- Persian `dir="rtl"` and `lang="fa"` are inherited from the containing host/menu surface.
- The heading follows its text's natural writing direction.
- Logical layout may mirror; DOM and keyboard order never reverse.
- Long labels use existing menu sizing/wrapping; no fixed width or new breakpoint.
- The group is static and never becomes a focus target at narrow widths.

## Editable design artifact

Owned Penpot file **Bluent v3 Design System**:
- File: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page 119: `a65f3fc3-f6d0-80b7-8009-1cb51aa0bf5d`
- Anatomy/API board: `a65f3fc3-f6d0-80b7-8009-1cb51ac788d3`
- Visual states/themes board: `a65f3fc3-f6d0-80b7-8009-1cb53b8839cf`
- Accessibility/keyboard/RTL board: `a65f3fc3-f6d0-80b7-8009-1cb53cdf6c07`

The boards are editable issue-specific engineering artifacts; they do not imply human designer sign-off or pixel-diff acceptance.

## Acceptance matrix

| Area | Required proof |
| --- | --- |
| API | Exactly Title and ChildContent direct parameters; Title stays EditorRequired; empty fragment is valid. |
| Semantics | One role=group, labelled by visible title; stable ID; safe attrs pass and conflicting/interactive attrs do not. |
| Keyboard | Group has no tab stop; descendants remain in parent MenuList Arrow/Home/End/typeahead sequence in rendered order. |
| RTL | Persian group and children render under fa/RTL; semantics and menuitem order remain unchanged. |
| Responsive | 320px/390px/desktop probes show no document overflow and preserve title relationship. |
| Themes/contrast | Light/Dark and browser forced-colors checks preserve heading/child focus; browser emulation is not native OS high contrast. |
| Motion | No group animation/transition; existing MenuItem/Popover motion remains their ownership. |
| Docs/demo/quality | Canonical docs, family contract, migration, Skill, evidence and live runtime proof retained. |

## Verification commands

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~MenuItemGroupRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj -c Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln -c Release --no-restore -warnaserror
dotnet test Bluent.sln -c Release --no-build --no-restore
node scripts/quality/probe_v3_menu_runtime.mjs WASM chrome
node scripts/quality/probe_v3_menu_runtime.mjs SERVER chrome
```

Do not represent browser-emulated forced colors as native Windows Contrast Themes or an AX-tree snapshot as spoken screen-reader acceptance.
