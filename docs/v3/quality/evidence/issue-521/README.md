# WizardStep #521 — quality evidence

> Task branch `v3/issue-521-wizard-step` · target `bluent-v3` · [PR #684](https://github.com/vrassouli/Bluent/pull/684) · implementation commit `5f8be44e0896bad247ff1a64d8707b44aaa5c263` · base-sync merges `ab366adb134dcfba72b58eb138c0dbd254aae649`, `fca906c61dd846ac2e79dfaf969e8114f27af53b` · unreleased v3 development work.

## Scope

Independently document, design and verify the `WizardStep` child panel while preserving the parent `Wizard` ownership and the five existing direct parameters. No 2.x source/package/docs or stable branch changes are in scope.

## Delegated review

See the retained [AI design/engineering/accessibility review](../../reviews/issue-521.md), including findings, remediation, criteria and remaining limitations.

## Design provenance

- Penpot file: `Bluent v3 Design System` (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`).
- Page 89: `051a1ecc-751a-80d6-8009-16cbed2a5118`.
- Editable #521 board: `9496bca2-43d8-8054-8009-1ad68e97c17a`.
- Status: DRAFT until source/demo parity review. No independent human designer signature or pixel-diff certification is implied.

## Acceptance checklist

- [x] Exact five direct parameters and inherited public surface preserved; no new public parameter/type/dependency.
- [x] Stable named group panel, valid `aria-labelledby`, programmatic focus target and inactive hidden behavior verified.
- [x] Eager/deferred child fragment lifecycle, title/index registration and disposal cleanup covered by focused tests/source.
- [x] Consumer-owned validation/loading/error/retry boundaries documented; runnable parent-owned validation gate demonstrated.
- [x] LTR/RTL, Persian fa-IR content, narrow reflow, browser focus and page-level horizontal overflow checked in Chrome.
- [x] Reduced-motion and browser forced-colors CSS behavior checked in InteractiveServer Chrome runtime.
- [x] Dedicated WizardStep tests and existing Wizard regression suite pass (20/20).
- [x] Demo builds and both InteractiveServer / InteractiveWebAssembly routes have successful browser evidence.
- [x] Canonical docs, API/asset inventory, migration row M90, task Skill and evidence index added.
- [x] Delegated AI source/design/accessibility review recorded; the board remains DRAFT pending human designer sign-off / pixel-diff certification.
- [x] Six hosted workflows passed on pre-sync head `1c75443334487d58d9e3fefe9b23a30e43ac419e` (Baseline Quality Gate, Real Compatibility Browsers: 40/40 jobs completed / 0 failed, Documentation Contract, Skill Routing Contract, Public Component Census, Local Package Boundary).
- [x] Synced current base `6ed8b2cb0a091d88eced1147200fb85b858b5532` into this task branch as `fca906c61dd846ac2e79dfaf969e8114f27af53b`. CardFooter #514 is M90; TreeItem #520 remains M89; WizardStep #521 is M91. Post-sync Release build 0 warnings/errors; full solution 849/849; focused Wizard 20/20; docs/Skill/public-inventory contracts pass; 529 Markdown files link-checked; diff check passes.
- [x] All 12 hosted workflows passed on previous exact head `553975521e51d177cad90208badf0411015d5273` (Real Compatibility Browsers, Real Browser Lab, Button Runtime, Firefox, WebKit, Interaction Source, Component Lab, Baseline Quality Gate, Local Package Boundary, Public Census, Skill Routing and Docs).
- [ ] Final exact-head hosted CI on the post-CardFooter-sync PR commit.
- [ ] Native Windows Contrast Themes and spoken screen-reader acceptance.

## Verification log

**2026-12-16 · local verification**

- `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~WizardRenderSemanticsTests` — **20/20 passed**.
- `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` — **0 warnings / 0 errors**.
- `dotnet test Bluent.sln --configuration Release --no-build` — **849/849 passed**.
- Release builds for Bluent.UI, Demo.Pages, Demo.Interactive.Client and Demo.SSR — each **0 warnings / 0 errors**.
- `python scripts/quality/check_v3_docs_contract.py` — 0 findings; `check_v3_skill_contract.py` — 0 errors; `check_markdown_links.py` — passed across 529 Markdown files; `audit_v3_public_inventory.py --check` — 0 findings; `git diff --check` — clean at final source verification.
- Chrome `159.0.8154.59`, `InteractiveServer` route `/compatibility/wizardstep-521-server` — **18/18**. SignalR WebSocket connected. Verified four stable panels; resolved `aria-labelledby`; inherited id/class/style/data attributes; inactive hidden panels; consumer-owned validation gate; deferred mount/unmount; Persian `fa-IR` RTL; focus target; reduced-motion disables panel entrance animation; forced-colors uses parent system Highlight tokens; no horizontal overflow at 320px.
- Chrome `159.0.8154.59`, `InteractiveWebAssembly` route `/compatibility/wizardstep-521-wasm` — **16/16** in the last successful recorded run. Verified shared child semantics, attributes, validation gate, deferred lifecycle, focus, RTL and 320px overflow. A later repeat with the expanded CSS checks was interrupted by the local browser process closing before the first transition; the existing successful 16/16 report and screenshots remain unchanged. The extra reduced-motion/forced-colors assertions are therefore only claimed for InteractiveServer, not WASM.
- Combined retained browser evidence: **34/34** successful assertions (Server 18/18 + WASM 16/16). Retained captures: `chrome-server-desktop.png`, `chrome-server-mobile-320.png`, `chrome-server-runtime.json`, `chrome-wasm-desktop.png`, `chrome-wasm-mobile-320.png`, and `chrome-wasm-runtime.json` in this folder.

HtmlRenderer/build/browser evidence does not establish native Windows Contrast Themes, spoken screen-reader acceptance, independent human design sign-off, pixel-diff certification, or a full accessibility conformance claim. The Penpot board remains an editable engineering proposal in DRAFT. Hosted workflows passed on previous head `553975521e51d177cad90208badf0411015d5273`; a new run is required for the post-CardFooter-sync head.
