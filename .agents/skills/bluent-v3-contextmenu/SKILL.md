# Bluent v3 ContextMenu — Issue #768 implementation Skill

> **Completed and released:** PR [#770](https://github.com/vrassouli/Bluent/pull/770) merged into `bluent-v3` on 2026-12-26 (merge commit `4ccbe25467ca2a3f31ecc95419bd548ae81a2965`). Issue #768 is closed and Project #5 Status is Done. Release preparation PR [#771](https://github.com/vrassouli/Bluent/pull/771) merged; the five synchronized NuGet packages were published as `3.0.0-beta.6` from tag `v3.0.0-beta.6` at commit `fa69c8ad26f882a3b9a9863cd386705a59f8b0af`. Existing 2.x packages remain unchanged.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/768
- Canonical component reference: `docs/v3/components/context-menu.md`
- Design/API contract: `docs/v3/design/CONTEXTMENU-DESIGN-AND-API-CONTRACT.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md` — M130
- Evidence: `docs/v3/quality/evidence/issue-768/README.md`
- Workflow: `docs/v3/PENPOT-WORKFLOW.md`; use VHD-Penpot only. Do not use Figma unless the maintainer explicitly reauthorizes it.
- Owned Penpot file: Bluent v3 Design System, `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page: `141 · ContextMenu · #768`, `be0cce50-6da6-80bd-8009-27c9b418a060`
- Board 141: `be0cce50-6da6-80bd-8009-27c9b4343f0d` — AI reviewed; delegated design acceptance complete.
- Board 142: `be0cce50-6da6-80bd-8009-27cc4bf92acd` — AI reviewed; delegated design acceptance complete.
- Board 143: `be0cce50-6da6-80bd-8009-27cc4d2dc367` — AI reviewed; delegated design acceptance complete.
- Source component: `src/Bluent.UI/Components/ContextMenuComponent/ContextMenu.razor(.cs)`
- Popover integration: `src/Bluent.UI/Components/PopoverComponent/PopoverSettings.cs`, `Popover.razor.cs`
- Runtime: `src/Bluent.UI.Scripts/src/Popover/Popover.ts`, `PopoverSettings.ts`
- Showcase: `src/Bluent.UI.Demo.Pages/Pages/Components/ContextMenus.razor`, route `/components/context-menus`
- Renderer/API tests: `tests/RegexSampleGeneratorTest/ContextMenuRenderSemanticsTests.cs`
- Browser probe: `scripts/quality/probe_v3_contextmenu_runtime.mjs`
- Compiled API snapshot: `docs/v3/inventory/public-component-contracts.json`
- Public source routing: `scripts/quality/audit_v3_public_inventory.py`
- Demo routing: `docs/v3/quality/COMPONENT-DEMO-ROUTE-OVERRIDES.json`

## Public API — preserve exactly

- Package / namespace: `Bluent.UI` / `Bluent.UI.Components`.
- Public type: `ContextMenu`.
- Exactly two direct required parameters:
  - `ChildContent : RenderFragment`
  - `Items : RenderFragment`
- Inherited BluentUiComponentBase parameters remain available. Do not add direct `Placement`, `IsOpen`, `OnOpen`, `OnClose`, command collections, open-state callbacks or menu keyboard parameters.
- `aria-label` / `aria-labelledby` are unmatched attributes routed to MenuList, not public parameters.

## Ownership rules

- ContextMenu owns target registration, native contextmenu handling, touch long-press fallback and invocation coordinates.
- Popover owns virtual-reference positioning, collision handling, portal, theme/direction propagation, Escape/outside dismissal, focus restoration and disposal.
- MenuList owns the single `role="menu"`, keyboard traversal and nested menu semantics.
- MenuItem/MenuItemGroup/MenuDivider own their existing item semantics.
- Consumers own target focusability, commands and command callbacks.

Do not create another Floating UI instance, Popover service/registry, focus trap or keyboard navigation implementation.

## Runtime behavior

1. Native `contextmenu` is primary for mouse and keyboard.
2. Pointer Events touch fallback opens after 550 ms stationary hold.
3. Cancel pending fallback on movement beyond 8 CSS px, pointerup, pointercancel, secondary pointer/multi-touch, scroll, window blur or disposal.
4. If native contextmenu arrives while touch is pending, cancel fallback and open once.
5. Suppress the synthetic click for the same pointer/target after a successful long-press.
6. Ignore `input`, `textarea`, `select`, editable `contenteditable` and descendants marked `data-bui-context-menu-ignore`.
7. Use `clientX/clientY` as a Floating UI virtual reference. Keyboard zero-coordinate invocation uses the focused target's logical lower edge (RTL right / LTR left).
8. Route accessible naming to MenuList; fallback is "Context menu".
9. The target must be focusable for keyboard invocation. Do not mutate consumer tab order. Eligible focusable descendants outside native form controls, contenteditable regions and explicit ignore regions receive context-menu disclosure ARIA; those excluded regions remain browser-owned.
10. Preserve the shared Popover/MenuList behavior for Light/Dark, RTL, nested submenus, Escape, outside interaction and focus restoration. Dynamic ChildContent changes must keep descendant disclosure ARIA synchronized; caller-authored native disclosure ARIA is preserved, while Bluent-managed Button triggers opt into component ownership.

## Verification

Run from repository root:

~~~powershell
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --warnaserror --filter FullyQualifiedName~ContextMenuRenderSemanticsTests
python scripts/quality/test_v3_compiled_contract.py
python scripts/quality/audit_v3_public_inventory.py --check
python scripts/quality/audit_v3_component_demos.py --check
python scripts/quality/check_v3_popover_js_bundle.py
python scripts/quality/test_v3_popover_js_bundle.py
python scripts/quality/test_v3_popover_foundation_compatibility.py
python scripts/quality/generate_v3_component_lab_queue.py --check
python scripts/quality/check_v3_component_lab.py
python scripts/quality/test_v3_component_lab_acceptance.py
node scripts/quality/probe_v3_contextmenu_runtime.mjs WASM chrome
node scripts/quality/probe_v3_contextmenu_runtime.mjs SERVER chrome
node scripts/quality/probe_v3_contextmenu_runtime.mjs WASM edge
node scripts/quality/probe_v3_contextmenu_runtime.mjs SERVER edge
~~~

## Current status

- Browser runtime matrix: **40/40 per cell, 160/160 total** across Chrome/Edge × WebAssembly/InteractiveServer, including the real Chromium AX tree for the named menu and expanded trigger.
- Coverage includes native mouse contextmenu, Context Menu key, Shift+F10, target ARIA state, nested submenu, command activation, RTL, editable exclusions, touch fallback/cancellation/race, synthetic click suppression, mobile viewport, Light/Dark, browser-emulated forced-colors/reduced-motion, viewport collision, Escape/outside dismissal, focus restoration and component disposal.
- All four ContextMenu reports record successful browser/app cleanup; all four shared Popover regression reports record zero runtime errors and successful cleanup.
- Penpot boards 141–143 passed delegated AI design review and implementation-parity spot-check; independent human designer signature and pixel-diff certification are not claimed.
- Physical touch hardware, native Windows Contrast Themes and spoken screen-reader output were not tested.
- Shared Popover regression matrix: **124/124 WASM and 93/93 InteractiveServer per browser; 434/434 total** across Chrome/Edge. Popover foundation compatibility contract: 8/8.
- Local Release builds/tests and repository contracts are recorded in the issue evidence log.
- PR #770 exact-head hosted CI passed; PR #770 merged to `bluent-v3` at `4ccbe25467ca2a3f31ecc95419bd548ae81a2965`.
- Release PR #771 merged at `fa69c8ad26f882a3b9a9863cd386705a59f8b0af`; tag `v3.0.0-beta.6` points to that exact commit.
- Publish workflow [run #51983509574](https://github.com/vrassouli/Bluent/actions/runs/51983509574) succeeded: five NuGet packages pushed and GitHub prerelease created.
- All five NuGet v3 flat-container version indexes expose `3.0.0-beta.6`; an independent .NET 10 consumer restored all five package references from NuGet.org and built with 0 warnings / 0 errors.
- Existing 2.x packages and `Dev` / `main` branches were not changed by this v3 release.
