# Bluent v3 Rect — Issue #538 task Skill

> **Completed and merged into bluent-v3 via PR #719 on 2026-12-20 (merge commit 694653d2ec205ef79b2dc49e4ef66bb1d74365e9).** Issue #538 is Closed and Project #5 is Done. Rect remains unreleased v3 work; 2.x consumers use the released Diagram Shapes docs/package.

Sources: issue #538; docs/v3/components/rect.md; docs/v3/design/RECT-DESIGN-AND-API-CONTRACT.md; docs/v3/design/RECT-API-ASSET-INVENTORY.md; parent #488 docs/v3/components/diagram.md and bluent-v3-diagram Skill; family #489 docs/v3/components/basic-shapes.md and bluent-v3-basic-shapes Skill; Penpot Page 134 b771bf23-01dd-805a-8009-1fbbd52eca5f; source Rect.cs / RectElement.cs; shared gesture ElementSelection.razor.cs; demo /components/basic-shapes; tests RectResizeInteractionTests and DiagramRenderSemanticsTests; evidence/review under issue-538; migration M118.

## API — preserve exactly nine direct members
X double? null; Y double? null; Width double EditorRequired; Height double EditorRequired; Rx double? null; Ry double? null; StrokeWidth double? null; Fill string? null; Stroke string? null. No extra API, handler, event, callback, role, tabindex, ARIA, JS, CSS, token, dependency or theme resolver. Requires DrawingCanvas cascade, creates one RectElement, updates same model on parameter changes and removes it on disposal. EditorRequired is not runtime validation. Fill/Stroke remain caller-owned; geometry is not RTL-mirrored.

## Interaction ownership
DrawingCanvas owns viewport, coordinates, hit test, selection, keyboard/pointer, tools and commands. ElementHost owns the focusable named SVG group, accessible name and focus/selection visuals. ElementSelection owns updatable handles and pointer state. RectElement corner points are TopLeft/TopRight/BottomLeft/BottomRight; resize preserves opposite anchor and guards axes independently. Rect hit testing is inclusive Boundary.Contains; do not use Line's tolerance.

Capture Canvas.ScreenToDiagram(e.ToClientPoint()) on pointer-down in HandlePointUpdaterSelect; calculate later moves from that origin. Pointer-up commits PointUpdateCommand; cancel/leave rolls back. The #538 first-move fix is shared across all IHasUpdatablePoints.

## Visual/accessibility constraints
Rect is a Bluent Diagrams extension, not a Fluent 2 control equivalent. Shared host provides focus and system Highlight in forced colors. Light/Dark fill/stroke are caller-owned. RTL changes shell only. Reflow doesn't rewrite geometry. No Rect-owned motion. Localization from shared DiagramResources (en/fa-IR).

## Verification
~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~RectResizeInteractionTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~DiagramRenderSemanticsTests
dotnet build src/Bluent.UI.Diagrams/Bluent.UI.Diagrams.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet build Bluent.sln -c Release --no-restore -warnaserror
dotnet test Bluent.sln -c Release --no-build
~~~
Also exercise live Chrome/Edge WebAssembly and production InteractiveServer: parameter update, resize, focus/keyboard, 320/390px, Persian RTL, Light/Dark, runtime/network and disposal. Native OS Contrast Themes and spoken AT only when actually run.

Task completion: PR #719 was merged into bluent-v3; Issue #538 is Closed and Project #5 is Done. This does not authorize a stable 2.x merge, NuGet publication, tagging, release or deployment. Never claim human designer sign-off.
## Production InteractiveServer acceptance

The retained, Rect-specific CDP probe is scripts/quality/probe_v3_rect.mjs; its isolated Production-published runner is scripts/quality/run_v3_rect_interactive_server.ps1. Run both browser engines:

~~~powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_rect_interactive_server.ps1 -Browser Edge
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_rect_interactive_server.ps1 -Browser Chrome
~~~

The 2026-12-20 production-published InteractiveServer runs passed 13/13 in Edge and 13/13 in Chrome, with zero runtime exceptions and zero network failures in either run. Coverage includes accessible SVG host and keyboard selection, four resize handles, pointer-down-to-first-move delta, opposite-anchor preservation, live parameter update, RTL geometry invariance, desktop/390px/320px layout, Dark/RTL specimens and browser forced-colors/reduced-motion emulation. Reports and screenshots are under docs/v3/quality/evidence/issue-538/runtime/. Browser emulation is not native OS Contrast Themes or spoken AT acceptance.

Penpot Page 134 and its three boards completed delegated AI design review on 2026-12-20; page, board names, visible titles and badges are synchronized to AI REVIEWED · DESIGN ACCEPTED. Final exports verify clean layout, including the recreated RTL text nodes. This is not a human designer signature or pixel-diff certification. Final synchronized PR head a8a1a77bc48851b1869f7268d84a2dfee01c0030 passed 56 hosted checks: 49 success, 7 expected conditional skips, 0 failures, 0 pending. Full Release tests: 1,072/1,072; build warnings/errors: 0/0. PR #719 merged at 694653d2ec205ef79b2dc49e4ef66bb1d74365e9; Issue #538 Closed; Project #5 Done. Native OS Contrast Themes and spoken AT remain unperformed.

## Hosted CI — exact head 692e2eb

- Documentation Contract: success, run 50589208879.
- Baseline Quality Gate: success, run 50589205856 (full Release build/tests, consumer examples, SSR smoke, five-package pack/inspect; no publication).
- Real Compatibility Browsers: run 50589212288; 43 jobs completed, 36 success, 7 expected skips, 0 failures.
- Detailed retained issue-specific evidence: docs/v3/quality/evidence/issue-538/README.md.
## Completion status

- PR #719 merged into bluent-v3 at 694653d2ec205ef79b2dc49e4ef66bb1d74365e9; final source head a8a1a77bc48851b1869f7268d84a2dfee01c0030.
- Issue #538: Closed. Project #5: Done.
- Hosted CI: 49 success / 7 conditional skips / 0 failures / 0 pending.
- Full Release solution tests: 1,072/1,072. Focused Rect resize + diagram renderer tests: 23/23.
- Component remains unreleased v3; no stable package/release/deployment was produced.