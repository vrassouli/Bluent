# Bluent v3 CardPreview — Issue #515 task Skill

> **Completed and integrated:** PR [#690](https://github.com/vrassouli/Bluent/pull/690) merged Issue #515 into `bluent-v3` on 2026-12-17 (final PR head `29bac70abe3b1fa588853bea1fb567888ae9eaaa`; merge `06f0fde2580ddfa9cfce50d19888305c192b06ca`). Issue #515 is closed and Project #5 Status is `Done`. This remains unreleased v3 integration, not a NuGet release; existing 2.x Card guidance remains authoritative for released consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/515
- Canonical component reference: docs/v3/components/card-preview.md
- Design/API contract: docs/v3/design/CARDPREVIEW-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: docs/v3/design/CARDPREVIEW-API-ASSET-INVENTORY.md
- Migration: M93 in docs/v3/design/MIGRATION-IMPACT-LEDGER.md
- Evidence: docs/v3/quality/evidence/issue-515/README.md
- Review record: docs/v3/quality/reviews/issue-515.md
- Penpot: Bluent v3 Design System, page 114 9496bca2-43d8-8054-8009-1b383265fd75, board 9496bca2-43d8-8054-8009-1b38566a3f86.
- Component source: src/Bluent.UI/Components/CardComponent/CardPreview.razor(.cs).
- Parent CSS: src/Bluent.UI/Styles/Components/_card.scss.
- Parent component: src/Bluent.UI/Components/CardComponent/Card.cs.
- Showcase: /components/card-previews, CardPreviewShowcase.razor(.css).
- InteractiveServer probe: /compatibility/card-preview-server.
- Focused tests: tests/RegexSampleGeneratorTest/CardPreviewRenderTests.cs.

## Non-negotiable API and behavior

- Preserve exactly two direct nullable parameters: ChildContent: RenderFragment? and Logo: RenderFragment?.
- Preserve the plain div.card-preview wrapper. Emit ChildContent first; emit div.logo only when Logo is supplied.
- Keep Id/Class/Style/AdditionalAttributes and Tooltip members inherited. Do not duplicate or declare them directly.
- Do not add Preview Size, Appearance, Orientation, Disabled, Selected, Href, OnClick, role, tabindex, keyboard callbacks, focus manager, ARIA widget state, loading/error/empty placeholders or independent theme tokens.
- Card owns border, radius, shadow, surface, size, appearance, orientation, theme and every whole-card semantic/interaction state.
- Static/composite Card may host independent sibling actions. Active whole-card action, selectable Card and link Card must not contain nested interactive descendants.
- Media alternative text and decorative-vs-informative Logo naming are consumer-owned.
- Preview media is constrained to the available inline size and clipped within its viewport; do not impose object-fit, fixed vertical height, crop point or aspect ratio.
- The current horizontal parent slot remains 64 × 64px. Logo remains 32 × 32px with 12px logical inset.
- RTL changes logical visual placement only; never reverse DOM or keyboard order.

## Verification

Run from repository root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~CardPreviewRenderTests
dotnet build src/Bluent.UI/Bluent.UI.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj -c Release --no-restore -warnaserror
npm run build:scss --prefix src/Bluent.UI
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet build Bluent.sln -c Release --no-restore -warnaserror
dotnet test Bluent.sln -c Release --no-build
~~~

Run the dedicated route in Chrome and Edge, once with WebAssembly and once against a production-published InteractiveServer host. Verify media overflow, logo clipping/position, parent border radius and shadow, horizontal 64px geometry, vertical caller-owned ratio, 320px layout, Persian RTL, Light/Dark/brand themes, focus behavior of parent Card, and no independent Preview AX node. Distinguish browser forced-colors emulation from native OS contrast themes and Chromium AX inspection from spoken screen-reader testing.

Issue #515 is already integrated into `bluent-v3` through PR #690 and is closed / Done in Project #5. This remains a v3-only integration, not a stable release. Do not merge to Dev/main, release NuGet, tag or deploy without explicit final v3 authorization.

## Post-merge audit (2026-12-23)

- PR #690 final head `29bac70abe3b1fa588853bea1fb567888ae9eaaa` merged as `06f0fde2580ddfa9cfce50d19888305c192b06ca` on 2026-12-17. Issue #515 is closed and Project #5 Status is `Done`.
- Final PR-head checks: **61 success, 4 skipped, 1 cancelled, 0 failures**. The cancelled check is WebKit/macOS InteractiveServer D2-D5 on final head `29bac70` (run 50067423908). WebKit D2-D5 passed **35/35** on the earlier implementation head `888b41fb461a7ec2d30d4923d8126f7e8245eb94` (run 49905269944 / job 154078273799); this is pre-sync implementation evidence, not final-head CI.
- Current checkout focused `CardPreviewRenderTests`: **12/12**; Sass build passes. Historical full Release solution build **0 warnings / 0 errors**, full solution tests **869/869**.
- No post-merge diff exists in CardPreview component source, `_card.scss`, focused tests or dedicated CardPreview demo files. No CardPreview implementation/API delta is attributed after merge.
- Residual limits: no native OS Contrast Themes, physical-device touch, spoken screen-reader acceptance, independent human designer sign-off, pixel-diff certification or WCAG certification is claimed.