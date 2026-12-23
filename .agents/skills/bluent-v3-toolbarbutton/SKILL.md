# Bluent v3 ToolbarButton — Issue #522 implementation Skill

> **Completed and integrated:** PR [#686](https://github.com/vrassouli/Bluent/pull/686) merged Issue #522 into `bluent-v3` on 2026-12-16 (final head `88ce99fb6b9a445e0407b6b3a66505f89b25e077`; merge `0d34d5e706f10a6a0121f5d245b5438385d33298`). Issue #522 is closed and Project #5 Status is `Done`. This remains unreleased v3 integration; existing 2.x references remain authoritative for released packages.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/522
- Parent Toolbar: `docs/v3/components/toolbar.md` and `docs/v3/design/TOOLBAR-DESIGN-AND-API-CONTRACT.md`
- Canonical ToolbarButton reference: `docs/v3/components/toolbar-button.md`
- Design/API contract: `docs/v3/design/TOOLBAR-BUTTON-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/TOOLBAR-BUTTON-API-ASSET-INVENTORY.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M92
- Evidence: `docs/v3/quality/evidence/issue-522/README.md`
- Owned Penpot file: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 112 `9496bca2-43d8-8054-8008-1b00c81f6618`; boards `9496bca2-43d8-8054-8008-1b00f0a67ba6`, `9496bca2-43d8-8054-8008-1b0113eaf2e3`, `9496bca2-43d8-8054-8008-1b0118619371`.
- Source: `src/Bluent.UI/Components/ToolbarComponent/ToolbarButton.cs`.
- Showcase: `/components/toolbars`, `src/Bluent.UI.Demo.Pages/Pages/Components/Toolbars.razor`.
- Focused tests: `tests/RegexSampleGeneratorTest/ToolbarRenderSemanticsTests.cs`.

## Public API and behavior

- Preserve all existing direct parameters and `ToolbarButtonAppearance` values (`Default`, `Primary`, `Subtle`).
- Add `Size : ButtonSize`, default `ButtonSize.Medium`; reuse the existing enum and pass it to the primary shared `Button` only. This is a per-command Button size, not a Toolbar-root Size/Density parameter.
- Size metrics align with Button/default theme tokens: Small 24px (12px text, 16px icon), Medium 32px (14px, 20px), Large 40px (16px, 22px). Existing `_toolbar-button.scss` applies the Small/Large modifiers to ToolbarButton; Medium omission preserves previous behavior.
- Do not add a direct `Disabled`, Density, Shape, Loading, selection or keyboard parameter. Disabled continues via inherited Boolean `AdditionalAttributes["disabled"]`.
- Primary output delegates native button/link activation, disabled behavior, tooltip, focus-visible and native `aria-pressed` to Button. Toggled null means ordinary Button; true/false use the existing ToggledChanged callback.
- Overflow output remains MenuItem. Preserve MenuLabel ?? Text, icon/link/callback/dropdown; do not forward ToolbarButton.Size to MenuItem. #517 Checked remains visual-only under role=menuitem: no aria-checked or menuitemcheckbox.
- MenuLabel supplies icon-only primary accessible name only when no caller aria-label/aria-labelledby exists.

## Ownership rules

- Toolbar #473 owns root semantics, orientation, roving focus, keyboard navigation, RTL arrow direction and normal Tab exit. Never add local key handlers or a competing focus registry.
- Button #428 owns native primary control behavior, size/appearance, disabled state, Tooltip and pressed state.
- Overflow #472 owns responsive measurement/relocation and observers.
- Popover owns popup lifecycle, positioning/dismissal and focus restoration; MenuList owns menu traversal/typeahead; MenuItem #517 owns item semantics/activation.
- Do not add local portals, observers, JS modules, theme tokens, icon/font assets, packages or localization providers.

## Verification

Run from the repository root:

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ToolbarRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
npm ci --prefix src/Bluent.UI
npm run build:scss --prefix src/Bluent.UI
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
```

For runtime acceptance, exercise `/components/toolbars` in Chrome/Edge on WebAssembly and production-published InteractiveServer. Cover 3 appearances × 3 sizes, default Medium, overflow relocation, disabled/toggled and native activation, horizontal/vertical/RTL keyboard flow, focus inside dropdown/Overflow, Light/Dark, forced-colors and reduced motion. Use the existing Toolbar runner/probe so keyboard, overflow and popup behavior are tested through their actual owners. Record exact commit, browser/runtime, assertions and cleanup results. Do not claim spoken AT, native Windows Contrast Themes, pixel-diff or WCAG certification unless separately performed.

## Release boundary

Historical task branch `v3/issue-522-toolbar-button` was merged into `bluent-v3` via PR #686; no implementation remains pending for #522. This is unreleased v3 integration, not a stable 2.x/NuGet release. Keep subsequent v3 work isolated from Dev/main/stable/2.x; never publish or deploy without explicit final approval. AI-performed design/technical review must be labelled accurately; no human designer/reviewer sign-off is claimed.

## Post-merge audit (2026-12-23)

- PR #686 final head `88ce99fb6b9a445e0407b6b3a66505f89b25e077` merged as `0d34d5e706f10a6a0121f5d245b5438385d33298` on 2026-12-16. Issue #522 is closed; Project #5 Status is `Done`. Exact-head hosted CI: **62 successes, 4 conditional skips, 0 failures**.
- The sole additive public component API is `ToolbarButton.Size : ButtonSize`, default `Medium`, forwarded to the primary Button only. Existing ToolbarButton parameters and `ToolbarButtonAppearance` values remain unchanged; the Overflow MenuItem retains menu-owned sizing/semantics. Current checkout `ToolbarRenderSemanticsTests`: **14/14**.
- Historical final Release solution build: **13 projects, 0 warnings / 0 errors**; full tests **853/853**, 0 failed / 0 skipped. Docs/Skill contracts and 528-file Markdown links passed; public API inventory passed. Compiled CLR regression **31/31** and Issue #418 additive-ledger regression **8/8**. Current Sass build passes (existing Sass deprecation notices from legacy imports remain).
- Dedicated `/components/toolbars` browser matrix: **112/112** across Chrome/Edge × WebAssembly/production InteractiveServer (27 assertions per WASM cell, 29 per Server cell). Size heights 24/32/40px and Default/Primary/Subtle appearances verified; both Server cells established SignalR WebSocket 101 and invoked the Save callback with live status update. Browser cleanup reported 11 owned / 0 remaining.
- Post-merge attribution: PR #697 / Issue #528 later added shared `.bui-toolbar-button` focus-visible, Dark focus, forced-colors and reduced-motion rules in `_toolbar-button.scss`; this is a follow-on shared-style change, not the `Size` API implementation from #522. `Toolbars.razor` later received demo-only updates via PR #687 (interactive size examples), PR #703 / Issue #529 (ToolbarDivider) and PR #743 / Issue #421 (component Demo coverage); `ToolbarButtonShowcase.razor` belongs to #743. `ToolbarButton.cs` and `ToolbarRenderSemanticsTests.cs` have no post-merge diff.
- Penpot Page 112 boards were inspected as editable engineering proposals and received delegated AI design review, not human designer sign-off or pixel-diff certification. Browser evidence does not claim spoken Narrator/NVDA/VoiceOver, native Windows Contrast Themes, physical touch or WCAG certification.