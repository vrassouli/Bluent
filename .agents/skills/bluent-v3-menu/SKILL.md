# Bluent v3 Menu — implementation skill (#461)

> Task-branch guidance only. The root design boards are editable DRAFTs pending final design/code parity review. This Skill is not the released 2.x Menu reference.

## Ownership / provenance

- Product issue: [#461 — Menu](https://github.com/vrassouli/Bluent/issues/461)
- Related but separately owned components: [#462 — MenuList](https://github.com/vrassouli/Bluent/issues/462), [#517 — MenuItem](https://github.com/vrassouli/Bluent/issues/517).
- Branch: `v3/issue-461-menu`; PR [#601](https://github.com/vrassouli/Bluent/pull/601) targets `bluent-v3` only.
- Canonical root API: `docs/v3/components/menu.md`.
- Design/API record: `docs/v3/design/MENU-DESIGN-AND-API-CONTRACT.md`.
- Migration record: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md` — M45.
- Evidence ledger: `docs/v3/quality/evidence/issue-461/README.md`.
- Demo: `/components/menus` in `src/Bluent.UI.Demo.Pages/Pages/Components/Menus.razor`.
- Design: existing [Bluent v3 working Figma file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc), page `14:2`, boards `213:169`, `213:305`, `213:375`. Penpot was unavailable; approved Figma fallback used. Boards must be corrected to root-only scope and remain DRAFT. Do not claim human sign-off or pixel-diff acceptance.

## Public API contract

`Menu` remains exactly the source-backed direct API:

- `Trigger` — required `RenderFragment`.
- `Items` — required `RenderFragment`.
- `Placement` — `Placement.Bottom` by default.
- Inherited `BluentUiComponentBase` identity/style/attributes/Tooltip members remain available.

Do not add `Role`, `AccessibleTriggerState`, label-specific public parameters, enums, size/density/appearance properties or Menu-specific keyboard state. The existing Popover parameters are implementation details inside Menu and are reused as-is.

## Trigger and surface contract

- Prefer a Bluent `Button` trigger. Cascade `BluentButtonManagedMenuTrigger` so the existing Button renders the menu disclosure relationship; configure the existing Popover `AccessibleTriggerState=true`.
- Custom triggers remain consumer-owned and must supply a focusable disclosure pattern and accessible name/state.
- Use the existing Popover parameter `AccessibleTriggerState=true` for the managed Button disclosure contract; other consumed Popover parameters are `Placement`, `TriggerEvents`, `DisplayArrow` and `KeepSurface`.
- `MenuList` remains the single semantic `role="menu"` node. Route Menu unmatched `aria-label` and `aria-labelledby` to that MenuList, not the host. They are mutually exclusive; fallback name is `Menu`.
- Keep the outer Popover surface as a controlled container; never add a second nested `role="menu"` to it.
- Retain Menu host `Id`, `Class`, `Style`, unrelated `AdditionalAttributes` and Tooltip lifecycle. `display: contents` keeps the wrapper from adding a layout box.
- Reuse shared Popover placement, portal/theme scope, focus, outside-click and disposal behavior. Do not implement a second Popover registry or positioning system.

## Keyboard / focus scope

Root trigger Enter/Space, ArrowDown and ArrowUp open through the shared Popover trigger handler. Escape/Tab/outside click and focus restoration remain in the existing Popover lifecycle. This issue does **not** implement or claim MenuList/MenuItem navigation, selected-item semantics, nested submenu behavior, checkbox/radio state or item scrolling; those belong to #462/#517.

## Validation

- Run the TypeScript build after changing `src/Bluent.UI.Scripts/src/Popover/Popover.ts`; sync generated JS and source maps to `src/Bluent.UI/wwwroot` as the repository requires.
- Run `npm --prefix src/Bluent.UI run build:scss` only when the component styles change.
- Run `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror`, focused `MenuRenderSemanticsTests`, and the full solution tests.
- Run `scripts/quality/check_v3_popover_js_bundle.py`, `test_v3_popover_js_bundle.py`, `check_v3_docs_contract.py`, `check_v3_skill_contract.py`, `audit_v3_public_inventory.py --check`, and the compiled CLR export baseline gate. No CLR baseline change is expected; do not refresh snapshots to silence unrelated API drift. The Menu showcase must retain the census-required existing usage examples for MenuDivider #526 and MenuItemGroup #527; do not alter their owned implementation or public contracts.
- Browser tests should verify root click/Enter/Space/ArrowDown/ArrowUp, disclosure `aria-haspopup`/live `aria-expanded`/`aria-controls`, surface role/name/labelledby/fallback, Escape/Tab/outside close, placements and RTL. This task session has no Edge installation; a local WebAssembly host produced an error overlay/service-worker 404. Do not mark those configurations passed.
- Keep visual Figma parity, Light/Dark/forced-colors review, native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver acceptance distinct unless evidence is captured.

## Isolation

All Epic #416 work remains on task branches from `bluent-v3`; PR targets `bluent-v3`. Never merge v3 work into `Dev`, `main` or stable 2.x branches, or publish a stable package without separate explicit approval.
