# Bluent v3 MenuList — implementation Skill (#462)

> **Merged into `bluent-v3` by PR #611 on 2026-12-09 · unreleased.** This Skill is retained for understanding and maintaining the merged v3 MenuList implementation; the existing 2.x reference remains authoritative for released consumers. Do not resume the superseded `v3/issue-462-menulist` or `v3/issue-462-menulist-rebased` task branches. Future changes require a new, explicitly scoped feature branch from current `bluent-v3`; never modify `main`, `dev` or 2.x release branches.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/462
- Canonical component reference: `docs/v3/components/menu-list.md`
- Design/API decisions and source inventory: `docs/v3/design/MENULIST-DESIGN-AND-API-CONTRACT.md`
- Menu family ownership: `docs/v3/design/MENU-FAMILY-INTEGRATION-CONTRACT.md`
- Migration record: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md` — M50
- Evidence ledger: `docs/v3/quality/evidence/issue-462/README.md`
- Owned Penpot file: Bluent v3 Design System `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 15 `07c521b9-e441-80bd-8008-c4d95657c458`; accepted boards `6b3b1721-c479-8045-8009-0f0804fbaed7`, `6b3b1721-c479-8045-8009-0f083fe9f268`, `6b3b1721-c479-8045-8009-0f085ae34f89`.

## API and ownership rules

- Keep `MenuList.ChildContent` as its sole direct public parameter. Preserve inherited Id/Class/Style/AdditionalAttributes/Tooltip members. Never add Items, Orientation, ActiveIndex, SelectionMode, Size, Density or keyboard callback parameters without a separately approved issue/API decision.
- Keep one `role="menu"` per MenuList. `aria-labelledby` wins over `aria-label`, then fallback `aria-label="Menu"`; structural role/id/class/style cannot be replaced through unmatched attributes.
- #461 owns root trigger/disclosure/open-close/focus-return. #462 owns the ordered direct-child sequence, list navigation and typeahead. #517 owns item role/ARIA, hard non-activation, leaf/link action and submenu trigger/handoff. Popover is the only shared portal/dismissal/focus/lifecycle/dispatch owner. Never add a competing document keyboard engine.
- For managed Button triggers, keep the initial `aria-expanded=false` in markup. Popover owns live state and its scoped disclosure observer reconciles InteractiveServer attribute rewrites and trigger-node replacement; the observer must disconnect when no managed disclosure remains or Popover is disposed.
- Build the live direct-child sequence in DOM order; exclude nested menu descendants, hidden/inert elements and unavailable visibility. Do not rely on the private MenuItem layout-registration list for navigation order.
- Keep disabled entries in Arrow/typeahead order (`aria-disabled=true`), but never activate them. The hard activation guard stays with #517. This is a deliberate v3-only change; do not touch 2.x.
- Preserve 700ms and repeated-character cycling. Normalize NFC, locale lowercase, Unicode code points and `fa` Arabic Yeh/Kaf aliases only; preserve diacritics and avoid NFKC stripping/transliteration. Resolve accessible labels before falling back to visible `.title`; exclude decorative marks.
- Keep portal `dir` and `lang` context synchronized and restore authored surface language on close/destroy/dispose.
- When a semantic MenuList is hosted by any Popover trigger (Menu, ToolbarButton Dropdown, Overflow, Dock or Drawing), first-open focus handoff belongs to the existing shared Popover dispatcher. Move focus only when the opener/surface owns focus or focus was lost to the document; never steal focus from an unrelated control. A delayed close/transition acknowledgement must not restore focus to an older trigger while a newer Popover surface is open.

## Styling and compatibility

- Preserve existing dimensions and icon/check columns unless a new issue explicitly approves a change.
- Use the existing Button focus-ring host variable with theme fallbacks; no new global token or Razor API. Forced-colors uses system `Highlight`.
- Preserve root Menu, Button dropdown/split-button, Toolbar, Overflow, Dock, Drawing and nested MenuItemGroup/MenuDivider composition. State exactly which hosts were exercised in current evidence; do not treat source references or the Component Lab as complete cross-host keyboard certification.
- `MenuItem.Checked` is visual-only at this stage. Do not infer checkbox/radio semantics or `aria-checked`.

## Validation commands

```bash
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Debug --no-restore -warnaserror  # regenerate published minified CSS through BundlerMinifier
python3 scripts/quality/check_v3_popover_js_bundle.py
python3 scripts/quality/test_v3_popover_js_bundle.py
python3 scripts/quality/test_v3_popover_foundation_compatibility.py
node --check scripts/quality/probe_v3_button_toggle_interactive_server.mjs

dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~MenuRenderSemanticsTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~MenuListRenderSemanticsTests
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build

python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
python3 scripts/quality/audit_v3_public_inventory.py --check
```

Run the compatibility probe with a local Chrome executable:

```bash
CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' node scripts/quality/probe_v3_button_toggle_interactive_server.mjs chrome
BLUENT_MENULIST_SCREENSHOT_DIR=docs/v3/quality/evidence/issue-462/screenshots CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' node scripts/quality/probe_v3_button_toggle_interactive_server.mjs chrome
```

The focused Button probe validates the managed dropdown in Chrome Production InteractiveServer/WebAssembly (76 checks per renderer), including disabled focus/non-activation, Persian/NFC typeahead, repeat cycling, the 700ms buffer reset, live child insert/reorder/remove, nested submenu handoff, RTL keys and focus-visible states. The independent consumer probe `scripts/quality/probe_v3_menulist_consumers.mjs` runs the real Menu, Toolbar, TabList Overflow, DockContainer and DrawingCanvas compositions in both render modes; local Chrome passed 24/24 per renderer after waiting for all six Overflow children and exercising the ResizeObserver recalculation. The published-host Button/MenuList probe passed 152/152 (76 per renderer), including the 2px focus-visible ring in default/dark/forced-colors modes; regenerate `bluent.ui.components.min.css` by building Bluent.UI after Sass because `build:scss` alone does not minify the published asset. It is included in `.github/workflows/v3-menu-runtime-contract.yml` for the Chrome/Edge × WASM/Server matrix. Edge is not installed on the MacBook3 host and awaits exact-head hosted CI. Native OS contrast and spoken AT are not implied. Regenerate the shipped JS/CSS bundles from their source; do not edit generated assets by hand. Keep generated ESM/Global JS and source maps synchronized between `src/Bluent.UI.Scripts/dist` and `src/Bluent.UI/wwwroot`.

## Workflow and release isolation

PR #611 is already merged into `bluent-v3`, and Issue #462 is closed as completed. This lifecycle paragraph is a guardrail for future work only: use a new scoped PR and exact-head evidence for any follow-up, and do not infer Project #5 card status from issue closure. Never merge to `Dev`, `main`, stable/v2.x, publish NuGet, release or deploy from this component Skill. #517’s independent Checked decision does not block the MenuList public API and must not be implemented from this Skill.
