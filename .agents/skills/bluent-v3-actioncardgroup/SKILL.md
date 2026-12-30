# Bluent v3 ActionCardGroup — Issue #525 task Skill
> **Completed and integrated:** implementation PR [#691](https://github.com/vrassouli/Bluent/pull/691) merged into `bluent-v3` on 2026-12-17 (final head `c73cf835ec1ead5ab72225ff9c4561f15e7f9a70`; merge `f3078dc6a0a5c73ba26f8272c7b2f9d6411eb184`). Documentation PR [#693](https://github.com/vrassouli/Bluent/pull/693) subsequently merged on the same day (head `64e367bafd740ebac974658d10824661efa2160a`; merge `856426939ca264f06a29a2106b499039465bf19`). Issue #525 is closed and Project #5 Status is `Done`. This remains unreleased v3 integration, not a stable 2.x/NuGet release.

Use this Skill when implementing, reviewing, documenting or debugging the independent ActionCardGroup task under issue #525.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/525
- Canonical component record: `docs/v3/components/action-card-group.md`
- Design/API contract: `docs/v3/design/ACTIONCARDGROUP-DESIGN-AND-API-CONTRACT.md`
- Migration impact: M94 in `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`
- Owned Penpot file: Bluent v3 Design System, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 116 `a65f3fc3-f6d0-80b7-8009-1c5284484624`, boards `a65f3fc3-f6d0-80b7-8009-1c528481a768`, `a65f3fc3-f6d0-80b7-8009-1c52f554c10a`, `a65f3fc3-f6d0-80b7-8009-1c5312525638`.
- Source: `src/Bluent.UI/Components/ActionCardComponent/ActionCardGroup.razor(.cs)`; style: `src/Bluent.UI/Styles/Components/_action-card-group.scss`.
- Demo: `src/Bluent.UI.Demo.Pages/Pages/Components/ActionCardGroups.razor`; production Server probe: `src/Bluent.UI.Demo.SSR/Components/Pages/ActionCardGroupServerProbe.razor`.
- Renderer tests: `tests/RegexSampleGeneratorTest/ActionCardGroupRenderSemanticsTests.cs`.
- Browser runner/probe: `scripts/quality/run_v3_actioncardgroup.ps1`, `scripts/quality/probe_v3_actioncardgroup.mjs`, `scripts/quality/serve_v3_actioncardgroup.mjs`.

## Public API and semantic ownership

- Preserve exactly one direct parameter: `ChildContent : RenderFragment?`, default null.
- Preserve inherited Id, Class, Style, AdditionalAttributes and Tooltip family.
- Root is always `div[role="group"]`; filter a caller-supplied role and preserve supported ARIA/data attributes.
- Group provides composition only. It never owns selection, radio/listbox/toolbar/menu behavior, roving focus, arrow-key navigation, focus trapping, or exclusive expansion.
- Group wrapper is not tabbable by default and is not a click target.
- Child ActionCards own native button/anchor/disclosure semantics, disabled state, action callbacks, expansion and nested panel content.
- HeaderAction is independent. Preserve DOM order as keyboard order.

## Styling and verification boundary

- Group is a vertical seamless stack with shared outer boundary and separators. Do not add Orientation/Gap/Size/Density API without an independently approved design and consumer need.
- Use existing semantic tokens. Do not add global tokens.
- Keep child ActionCard <=480px responsive wrapping; this is responsive reflow, not a second content size.
- Use logical layout so fa-IR RTL changes visual inline alignment only.
- Verify `overflow: clip` against real focused child controls. A computed outline declaration alone is not proof that a visible ring is not clipped.
- Browser-emulated forced colors/reduced motion are useful checks but are not native Windows Contrast Themes or spoken assistive-technology certification.

## Required commands

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ActionCardGroupRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
npm run build:scss --prefix src/Bluent.UI
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
~~~

Browser evidence and exact assertion boundaries: docs/v3/quality/evidence/issue-525/README.md. Run the four Published Chrome/Edge × WebAssembly/InteractiveServer jobs with scripts/quality/run_v3_actioncardgroup.ps1; the WebAssembly job uses serve_v3_actioncardgroup.mjs to preserve the published /Bluent base path. The 2026-12-17 local matrix completed 12/12 each (48/48 total) with zero runtime/network errors. Browser-emulated forced-colors/reduced-motion is not native Windows Contrast Themes or spoken assistive-technology acceptance. Also run the full Release solution build/test before Review. Record exact SHA, test results, report paths, screenshots and residual limitations. Keep the task isolated on `v3/issue-525-actioncardgroup` targeting `bluent-v3`; do not merge into Dev/main/stable/2.x or publish/release.

## Post-merge audit (2026-12-23)

- PR #691 exact-head hosted CI: **52 successes, 4 conditional skips, 0 failures**. PR #693 documentation CI: **40 successes, 4 conditional skips, 0 failures**. Both PRs are merged; Issue #525 is closed and Project #5 Status is `Done`.
- Current checkout `ActionCardGroupRenderSemanticsTests`: **4/4**; current Sass build passes. Historical full Release solution build: **0 warnings / 0 errors**; full solution tests: **888/888**. Bluent.UI, Demo.Pages and Demo.SSR Release builds were clean; docs/Skill/link validation recorded zero findings.
- Dedicated published Chrome/Edge × WebAssembly/production InteractiveServer matrix: **48/48**, 12 assertions per cell, zero runtime/network errors. Actual first/last child keyboard focus and 2px visible focus outline remained within the clipped group; HeaderAction callback, child Enter disclosure, fa-IR RTL and 320px no-overflow were checked.
- No post-merge diff exists in ActionCardGroup source/code-behind, `_action-card-group.scss`, focused tests, dedicated demo or production Server probe. No CLR/API/CSS change is attributed to the later merged base.
- Preserve the group as structural-only `div[role=group]`; Child ActionCards retain native action/link/disclosure behavior and DOM/keyboard order. No independent group selection or keyboard manager is introduced.
- Residual limits: forced-colors/reduced-motion are browser emulation, not native Windows Contrast Themes; no spoken Narrator/NVDA/VoiceOver, human designer sign-off, pixel-diff or WCAG certification is claimed. Penpot page 116 remains an editable AI-reviewed engineering artifact.