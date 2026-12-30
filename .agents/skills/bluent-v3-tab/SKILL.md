# Bluent v3 Tab — Issue #523 task Skill

> **Completed and integrated:** PR [#689](https://github.com/vrassouli/Bluent/pull/689) merged Issue #523 into `bluent-v3` on 2026-12-17 (final head `ecd62976617901488e30e8bc13d4ff47b44c341e`; merge `24cded29cbc7db182905406aeb7330c0d05c545c`). Issue #523 is closed and Project #5 Status is `Done`. This remains unreleased v3 integration; the released 2.x consumer reference remains authoritative until a stable v3 package is released.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/523
- Canonical reference: ../../../docs/v3/components/tab.md
- Design/API contract: ../../../docs/v3/design/TAB-DESIGN-AND-API-CONTRACT.md
- API and asset inventory: ../../../docs/v3/design/TAB-API-ASSET-INVENTORY.md
- Evidence: ../../../docs/v3/quality/evidence/issue-523/README.md
- Parent contract: ../../../docs/v3/design/TABLIST-DESIGN-AND-API-CONTRACT.md
- Parent TabList task Skill: ../bluent-v3-tablist/SKILL.md
- Penpot: Bluent v3 Design System, page 113, ID 9496bca2-43d8-8054-8009-1b37bbdd63af; native variant set `9496bca2-43d8-8054-8009-1b4f4871133b` (36 variants across State × Size × Appearance); boards 9496bca2-43d8-8054-8009-1b37bc0b1130, 9496bca2-43d8-8054-8009-1b37d345ba31, 9496bca2-43d8-8054-8009-1b37de75c0fc, and brand palette board 9496bca2-43d8-8054-8009-1b5c23d68c74.

## API contract

Direct parameters in Bluent.UI / Bluent.UI.Components:
- Text (string), MenuLabel (string?), Icon (IconDefinition?), Href (string?), Match (NavLinkMatch), Data (object?), DeferredLoading (bool), OnClick (EventCallback), Orientation (Orientation), ChildContent (RenderFragment?), Actions (RenderFragment?).
- Common identity, CSS, unmatched HTML attributes and Tooltip parameters/lifecycle are inherited.
- There is no direct Disabled, Selected, Active, TabIndex or Label parameter. Use native disabled attribute forwarding.

## Design coverage

- Owned Penpot page 113 contains a native `VariantContainer` with 36 variants over State × Size × Appearance; use its recorded ID and page ID in reviews.
- Parent TabList exposes only Transparent/Subtle appearances and Small/Medium/Large sizes; these are parent-family settings, not Tab parameters.
- Brand is inherited from the active `IBluentTheme` palette. The selected underline reads `--colorCompoundBrandStroke`; brand-tinted icons read `--colorNeutralForeground2BrandSelected`. Do not add a `Brand` appearance or a child-level brand parameter. The Demo's header can switch Default/Excel/PowerApps/Teams/etc.
- Source theme values: Default Light/Dark #1267B4/#4F82C8, Excel #11783F/#489360, PowerApps #8D4D8B/#A36EA0, Teams #5659BA/#7675D0.
- Preserve selected indicator, visible focus ring and forced-colors Highlight outline under `prefers-reduced-motion`; suppress movement/animation only.
- The parent #465 issue owns its keyboard/ARIA machinery. #523 validates the child composition and does not add competing handlers.

## Non-negotiable ownership and semantics

- Tab is a declarative child item; it is not standalone. Always nest it under TabList.
- TabList owns collection registration, selected index, tablist semantics, panel relationships, keyboard/focus management, disabled-item skipping and overflow.
- Panel tabs render native buttons; only a non-empty ChildContent produces a panel relationship.
- Href is route navigation rendered as a native anchor with route-current semantics. Do not mix route links and panel tabs in one TabList.
- Actions render as a sibling to the native button/anchor, not inside it. Never nest independent interactive controls inside a tab button.
- Icon artwork is decorative; icon-only items require MenuLabel or aria-label. MenuLabel also names the overflow representation.
- DeferredLoading is the existing lazy ChildContent mechanism, not a new loading-state API.
- No child-specific CSS, JS keyboard manager, focus manager, token, service or package dependency is warranted. Use the shared TabList family.

## Showcase and tests

- Demo: /components/tabs, Tabs.razor + TabShowcase.razor.
- Tests: TabContractTests.cs + parent TabListRenderSemanticsTests.cs.
- Preserve the source-backed 11 direct parameters. Do not invent API.
- Existing TabList tests establish the shared parent behavior; TabContractTests lock the child API and rendering boundaries.

## Verification commands

```bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter 'FullyQualifiedName~TabContractTests|FullyQualifiedName~TabListRenderSemanticsTests'
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
npm run build:scss --prefix src/Bluent.UI
python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
```

HtmlRenderer and .NET compilation do not prove browser visual parity, native OS contrast or spoken assistive-technology acceptance.

## Release boundary

Historical task branch `v3/issue-523-tab` was merged into `bluent-v3` via PR #689; no further implementation is pending for #523. This is v3 integration only, not a stable 2.x/NuGet release. Do not modify the existing 2.x consumer reference, publish NuGet, tag or deploy without explicit final approval. Never claim human design approval when only an AI-authored proposal exists.

## Post-merge audit (2026-12-23)

- PR #689 final head `ecd62976617901488e30e8bc13d4ff47b44c341e` merged as `24cded29cbc7db182905406aeb7330c0d05c545c` on 2026-12-17. Exact-head hosted CI: **64 successes, 4 conditional skips, 0 failures**. Issue #523 is closed and Project #5 Status is `Done`.
- Current focused Tab + TabList renderer tests: **15/15**; current Demo.Pages Release build: **0 warnings / 0 errors**; Sass build passes. Historical full Release solution build: **0 warnings / 0 errors**; full solution tests **895/895**.
- Retained browser evidence: Chrome production InteractiveServer **18/18** (SignalR WebSocket connected), Chrome WebAssembly **16/16**, combined **34/34**. Parent TabList runtime probe: **35/35**. Hosted PR CI adds Chrome/Edge compatibility coverage on exact PR head.
- No post-merge diff exists in Tab component source, `_tab.scss`, TabContractTests or TabShowcase. The sole Tab-related post-merge file is `TabItems.razor`, added by PR #743 / Issue #421 for Demo route/API coverage; do not attribute it to Issue #523.
- Tab remains a declarative child of TabList. TabList owns selection, semantics, panel relationships, keyboard/focus, disabled skipping and overflow; Tab does not create a competing focus/keyboard manager.
- Residual limits: no native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, independent human designer sign-off, pixel-diff or WCAG certification is claimed. Penpot page 113 is an editable AI-reviewed engineering proposal.