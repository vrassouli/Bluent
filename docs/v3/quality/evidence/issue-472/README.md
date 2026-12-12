# Issue #472 — Overflow evidence

> Task-branch evidence log. This is not a claim that the entire Epic #416 family acceptance matrix is complete.

## Scope and implementation checkpoint

- Issue: [#472](https://github.com/vrassouli/Bluent/issues/472), sequence 45/66.
- Branch: `v3/issue-472-overflow`, based on `bluent-v3`; PR [#625](https://github.com/vrassouli/Bluent/pull/625) targets `bluent-v3` only.
- Project #5: **Review**; the issue remains open until the accepted PR is merged.
- Public API: no direct API delta. `Bluent.UI.Components.Overflow` remains an abstract base, not a standalone consumer-facing Razor element; no ungrounded public variants or parameters were added.
- Concrete consumer families: Toolbar (`ToolbarButton`, `ToolbarDivider`) and TabList (`Tab`). The shared `OverflowItemComponentBase` / `OverflowRenderContext` contract is retained.
- Related #411 audit: the historical gap inventory does not contain a specific Overflow finding. The observer ownership defect was verified directly in current source.
- Design: three editable boards in the owned [Bluent v3 Figma working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc): [composition/API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=413-204), [measurement/lifecycle](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=413-236), [accessibility/ownership](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=413-268). Delegated engineering/design review was recorded in Figma version `2431956177976943092`; this is not independent human sign-off or pixel-diff proof.
- Delegated technical acceptance: [ACCEPTANCE-2026-12-12.md](ACCEPTANCE-2026-12-12.md).

## Implementation and automated checks

| Check | Command | Result |
|---|---|---|
| Source lifecycle contract | `python scripts/quality/test_v3_overflow_lifecycle.py` | **5/5 passed** |
| .NET interop lifecycle | `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~OverflowInteropLifecycleTests` | **1/1 passed** |
| TypeScript / ESM / global bundle | `npm run build --prefix src/Bluent.UI.Scripts` | Passed |
| UI library build | `dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror` | **0 warnings / 0 errors** |
| Shipped JS asset parity | `python scripts/quality/check_v3_popover_js_bundle.py` | Passed; four ESM/global JS + map pairs match `wwwroot` |

The JavaScript instance retains its `ResizeObserver` and menu-surface `MutationObserver`, guards callbacks after disposal, disconnects both via idempotent `dispose()`, and clears retained DOM references. `OverflowInterop.DisposeAsync()` invokes JS cleanup before releasing the JS object proxy and module; disconnect teardown and Bluent base cleanup are preserved.

## Browser and consumer evidence

The existing live compatibility fixture exercises the real TabList Overflow consumer and real Toolbar consumer. It covers the live overflow state, hidden trailing items, More trigger, menu opening, menu keyboard traversal, Escape dismissal, and focus behavior in both WASM and production-published InteractiveServer.

| Browser / renderer | Result |
|---|---|
| Chrome / Debug WebAssembly | **24/24 passed** — [JSON](browser/chrome-wasm/wasm-chrome/menulist-consumers-wasm-chrome.json), [Overflow capture](browser/chrome-wasm/wasm-chrome/overflow-consumer-wasm.png), [Toolbar capture](browser/chrome-wasm/wasm-chrome/toolbar-consumer-wasm.png) |
| Chrome / Production InteractiveServer | **24/24 passed** — [JSON](browser/chrome-server/server-chrome/menulist-consumers-server-chrome.json), [Overflow capture](browser/chrome-server/server-chrome/overflow-consumer-server.png), [Toolbar capture](browser/chrome-server/server-chrome/toolbar-consumer-server.png) |
| Edge / Debug WebAssembly | **24/24 passed** — [JSON](browser/edge-wasm/wasm-edge/menulist-consumers-wasm-edge.json), [Overflow capture](browser/edge-wasm/wasm-edge/overflow-consumer-wasm.png), [Toolbar capture](browser/edge-wasm/wasm-edge/toolbar-consumer-wasm.png) |
| Edge / Production InteractiveServer | **24/24 passed** — [JSON](browser/edge-server/server-edge/menulist-consumers-server-edge.json), [Overflow capture](browser/edge-server/server-edge/overflow-consumer-server.png), [Toolbar capture](browser/edge-server/server-edge/toolbar-consumer-server.png) |

These four reports total **96/96 passing assertions** and zero JavaScript exceptions. Production InteractiveServer reports also have zero console and network errors. Each standalone Debug WASM run records one expected optional `/_framework/dotnet-browser-tools/hot-reload-settings.json` 404; the probe classifies it as a tooling diagnostic not served by the standalone host, not an application failure.

## Full-solution and repository validation

| Check | Command | Result |
|---|---|---|
| Entire solution Release build | `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` | **Passed; 0 warnings / 0 errors** |
| Entire solution Release tests | `dotnet test Bluent.sln --configuration Release --no-build --no-restore` | **568 passed; 0 failed; 0 skipped** |
| Docs contract | `python scripts/quality/check_v3_docs_contract.py` | Passed |
| Skill contract | `python scripts/quality/check_v3_skill_contract.py` | Passed |
| Markdown links | `python scripts/quality/check_markdown_links.py` | Passed; 377 Markdown files checked at the implementation checkpoint |
| Public inventory | `python scripts/quality/audit_v3_public_inventory.py --check` | Passed; 140 source candidates / 66 retrieval families |
| Patch hygiene | `git diff --check` | Passed |

The **10/10 hosted GitHub Actions workflows** all passed for the implementation/evidence head `2fcbfa4b9875965fd04af14294623d7920844726`: Component Lab, Local Package Boundary, Menu Runtime, Firefox, WebKit, Compatibility Browsers, Baseline Quality, Interaction Source, Documentation, and Skill Routing. The documentation-only acceptance closeout below must still pass exact-head CI after push.

## Design and technical review

The three editable Figma boards were reviewed against the source-backed CLR/API boundary, concrete consumer/item relationships, observer lifecycle, shared Popover/MenuList/TabList keyboard ownership, and accessibility naming. Delegated AI design/API acceptance was recorded in Figma version `2431956177976943092` and in the task acceptance record. No independent human designer signature or pixel-diff certification is claimed.

## Known evidence boundaries

- `Overflow` is an abstract composition base. Size, appearance, shape, disabled, selected and checked states belong to concrete consumers, not this base.
- `TabListKeyboardInterop` owns panel-tab keyboard behavior; `MenuList` owns menu-item traversal; shared `Popover` owns dismissal, placement and focus return.
- The Overflow-specific browser matrix above is **horizontal LTR**. Source inspection confirms vertical axis measurement and `RightStart` placement, but a direct Overflow vertical runtime matrix was not run in this issue.
- The shared Popover RTL contract has separate real-browser evidence under [Issue #457](../issue-457/README.md), including detached-surface direction and logical placement. That inherited evidence is not represented as a direct RTL Overflow geometry test.
- Native Windows Contrast Themes, native OS UI Automation, spoken Narrator/NVDA/VoiceOver output, independent human design sign-off, pixel-diff certification and blanket WCAG certification are not claimed here. Browser emulation is not native OS/AT testing.
- Static markup does not run JS measurement/reclassification; responsive overflow behavior needs interactivity.

## Final workflow

- PR [#625](https://github.com/vrassouli/Bluent/pull/625) was squash-merged into `bluent-v3` at `88dab1fbaa0549c7c54218d20d5b724766e0ba64`; exact merged head `b2a58e62f4d427f28531c5d70f681665975d9c0b` passed **10/10 workflows and 60/60 checks**.
- Issue [#472](https://github.com/vrassouli/Bluent/issues/472) is **Closed** and the actual GitHub Project #5 Status is **Done**. Epic #416 has the completion note. GitHub automatically deleted the merged task branch.
- Delegated technical/design acceptance is recorded in [ACCEPTANCE-2026-12-12.md](ACCEPTANCE-2026-12-12.md) and Figma version `2431956177976943092`.
- Merge is limited to `bluent-v3`; no merge to `Dev`, `main`, stable or v2.x, and no package publication, release or deployment.