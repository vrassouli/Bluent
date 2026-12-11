# Issue #472 — Overflow evidence

> Task-branch evidence log. This is not a claim that the entire Epic #416 family acceptance matrix is complete.

## Scope and implementation checkpoint

- Issue: [#472](https://github.com/vrassouli/Bluent/issues/472), sequence 45/66.
- Branch: v3/issue-472-overflow, based on bluent-v3.
- Project #5: In progress.
- Public API: no direct API delta; Overflow remains an abstract base. No standalone Overflow markup is supported or added.
- Related #411 audit: the historical gap inventory does not contain a specific Overflow finding. This task's observer ownership defect was verified directly in the current source.
- Design: editable Figma fallback proposal in the [owned Bluent v3 working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc); see the three board links in the [design/API contract](../../../design/OVERFLOW-DESIGN-AND-API-CONTRACT.md). Not independent human sign-off or pixel-diff proof.

## Automated checks completed

| Check | Command | Result |
|---|---|---|
| Source lifecycle contract | python scripts/quality/test_v3_overflow_lifecycle.py | **5/5 passed** |
| .NET interop lifecycle | dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~OverflowInteropLifecycleTests | **1/1 passed** |
| TypeScript / ESM / global bundle | npm run build --prefix src/Bluent.UI.Scripts | Passed |
| UI library build | dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror | **0 warnings / 0 errors** |
| Shipped JS asset parity | python scripts/quality/check_v3_popover_js_bundle.py | Passed; four ESM/global JS + map pairs match wwwroot |

The lifecycle test asserts that .NET invokes JS dispose() before disposing the JavaScript object reference, and releases the module afterwards. The Python suite checks observer ownership, disconnection, idempotency, callback guards, missing surface safety and cleanup order.

## Browser / visual / accessibility evidence

The existing live MenuList consumer probe exercises a real TabList Overflow consumer: host resize, hidden trailing tabs, the More trigger, opening the popup, menu keyboard traversal, Escape dismissal, and focus behavior. It also exercises other concrete MenuList consumers. Record exact task-head runs below before moving the issue to Review.

| Browser / renderer | Result |
|---|---|
| Chrome / Debug WebAssembly | **24/24 passed** — [JSON](browser/chrome-wasm/wasm-chrome/menulist-consumers-wasm-chrome.json), [Overflow capture](browser/chrome-wasm/wasm-chrome/overflow-consumer-wasm.png), [Toolbar capture](browser/chrome-wasm/wasm-chrome/toolbar-consumer-wasm.png) |
| Chrome / Production InteractiveServer | **24/24 passed** — [JSON](browser/chrome-server/server-chrome/menulist-consumers-server-chrome.json), [Overflow capture](browser/chrome-server/server-chrome/overflow-consumer-server.png), [Toolbar capture](browser/chrome-server/server-chrome/toolbar-consumer-server.png) |
| Edge / Debug WebAssembly | **24/24 passed** — [JSON](browser/edge-wasm/wasm-edge/menulist-consumers-wasm-edge.json), [Overflow capture](browser/edge-wasm/wasm-edge/overflow-consumer-wasm.png), [Toolbar capture](browser/edge-wasm/wasm-edge/toolbar-consumer-wasm.png) |
| Edge / Production InteractiveServer | **24/24 passed** — [JSON](browser/edge-server/server-edge/menulist-consumers-server-edge.json), [Overflow capture](browser/edge-server/server-edge/overflow-consumer-server.png), [Toolbar capture](browser/edge-server/server-edge/toolbar-consumer-server.png) |

Native Windows Contrast Themes, native OS UI Automation, spoken Narrator/NVDA/VoiceOver output and pixel-diff certification are separate gates and are not claimed here. Browser-emulated forced-colors, if run, must be labelled as emulation.

## Known boundaries

- Size, appearance, shape, disabled, selected and checked are owned by the concrete consumers, not by abstract Overflow.
- TabListKeyboardInterop owns panel-tab keyboard behavior; MenuList owns menu-item traversal; Popover owns popup dismissal and focus return.
- RTL element measurement uses the computed direction and logical inline padding; popup placement mirroring needs runtime evidence.
- Static markup does not run JS measurement/reclassification; responsive overflow behavior needs interactivity.

## Finalization gates

- Run and retain the four browser/renderer reports and screenshots on this exact branch head.
- Run documentation, Skill, Markdown-link and public-inventory checks.
- Build and run the focused plus full Release solution test suites.
- Open a PR targeting bluent-v3, wait for exact-head hosted CI and technical review; only then move Project #5 to Review. Do not mark Done until the accepted PR is merged into bluent-v3.
The four runs above total **96/96 passing assertions**. All four report zero browser JavaScript exceptions. The two production InteractiveServer runs also have zero console errors and zero network errors. The two standalone Debug WebAssembly runs each record one known 404 for /_framework/dotnet-browser-tools/hot-reload-settings.json; the probe explicitly classifies this optional Hot Reload endpoint as a known diagnostic not served by the standalone WASM host. It is not an application network failure and is excluded from the unexpected-console/application-network assertions. No other unexpected console or application network failures are reported.

Additional runtime screenshots (menu, dock, drawing, plus the initial fixture capture) are retained beside each JSON report under browser/. The overflow-consumer screenshot shows the live TabList overflow state; toolbar-consumer captures the real Toolbar consumer.

## Full-solution validation

| Check | Command | Result |
|---|---|---|
| Entire solution Release build | dotnet build Bluent.sln --configuration Release --no-restore -warnaserror | **Passed; 0 warnings / 0 errors** |
| Entire solution Release tests | dotnet test Bluent.sln --configuration Release --no-build --no-restore | **568 passed; 0 failed; 0 skipped** |
| Docs contract | python scripts/quality/check_v3_docs_contract.py | Passed |
| Skill contract | python scripts/quality/check_v3_skill_contract.py | Passed |
| Markdown links | python scripts/quality/check_markdown_links.py | Passed; 377 Markdown files checked |
| Public inventory | python scripts/quality/audit_v3_public_inventory.py --check | Passed; 140 source candidates / 66 retrieval families |
| Whitespace / patch hygiene | git diff --check | Passed |
