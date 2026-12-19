# Issue #544 — evidence

## Branch and design artifact

- Task branch: v3/issue-544-containers, based on origin/bluent-v3.
- Penpot file: **Bluent v3 Design System**, page 127 — Containers Host & DI Contract.
- Three native editable boards cover host composition, DI/render mode, and lifecycle/accessibility. These are AI-authored engineering/design proposals, not independent human designer sign-off or pixel-diff certification.
- The current implementation preserves the parameterless public component and adds an internal per-scope host lease.

## Code and test evidence — 2026-12-19

- Focused command: dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ContainersHostTests
- Focused result: **5 passed, 0 failed**.
- Full Release build: dotnet build Bluent.sln --configuration Release --no-restore -warnaserror — **0 warnings, 0 errors**.
- Full tests: dotnet test Bluent.sln --configuration Release --no-build --no-restore — **984 passed, 0 failed, 0 skipped**.
- Docs contract: PASS, 0 findings.
- Skill contract: PASS, 7 reviewed files, 0 errors.
- Markdown links: 614 Markdown files checked, PASS.
- git diff --check: PASS.
- Both dedicated interactive probe projects (Demo.Interactive.Client and Demo.SSR) built in Release with 0 warnings/errors. The probes are in the Client additional assembly, use CompatibilityLayout (which has no global Containers host), and each mount one host in the page's interactive render boundary.
- Production publish of Demo.SSR completed and includes the _framework/blazor.web.js runtime asset.

## Browser/runtime evidence and limitation

- The #544 production browser probe (`scripts/quality/probe_v3_containers_host.mjs`) is now invoked conditionally by the already active `.github/workflows/v3-compatibility-browsers.yml` matrix. The hook is in `scripts/quality/probe_v3_compatibility_runtime.mjs` and runs only when either the PR head ref (`GITHUB_HEAD_REF`) or the manual-dispatch ref (`GITHUB_REF_NAME`) is `v3/issue-544-containers`; it inherits the real Chrome/Edge × Server/WASM matrix and its artifact upload. The short-lived standalone workflow file was removed because GitHub only accepts `workflow_dispatch` for workflows present on the repository default branch. This wiring is not a test result: all four exact-head cells still need to run.

- Production-published SSR requests for /compatibility/containers-server, /compatibility/server (the pre-existing official fixture), and /compatibility/popover-server returned HTTP 200. Their HTML contains standard Blazor Server component boundary markers; the runtime JS and linked CSS assets returned HTTP 200.
- The browser automation session displayed both the #544 probe and the existing official InteractiveServer compatibility probe. However, clicks issued through the connected browser driver did not update the official probe's existing event counter either; the new #544 counter likewise remained unchanged.
- The production server logs showed no /_blazor negotiate/WebSocket request from that browser session. Browser diagnostics returned no console errors, so there is no evidence of a client exception; the interactive circuit handshake itself was not observed.
- Therefore **actual InteractiveServer event dispatch and Toast rendering are not accepted as passed**. This limitation is shared by the official control route in the same browser session, so it is not attributed to the Containers implementation.
- The WebAssembly probe compiles, but its interactive runtime has not been proven in a browser session.
- No keyboard/focus, RTL, 320px visual, Light/Dark, reduced-motion, browser forced-colors, native Windows Contrast Theme, spoken screen-reader, or physical-device acceptance is claimed for this task. These remain separate gates.

## Delegated AI review record

The source/API, one-host-per-scope guard, DI lifetime, child host ownership, disposal, docs, migration, Skills, demo and focused renderer tests have been reviewed. The one-host invariant is tested for duplicate mount, independent scopes and remount after disposal. Review is AI-performed; no human design approval or assistive-technology result is implied.

## Open acceptance gates

1. Obtain a working interactive browser session that completes the /_blazor handshake, then prove click-count increment and Toast render on production InteractiveServer.
2. Prove the same event/Toast behavior on InteractiveWebAssembly.
3. Complete child-surface visual/accessibility review where relevant and retain exact artifacts.
4. Exact-head hosted PR CI.

Keep Issue #544 and Project #5 in **In progress** until the runtime evidence and exact-head CI gates are resolved.

## Local production-published runtime matrix — 2026-12-19

Executed on VHD-PC4 against the Production-published Demo.SSR host, at source commit `2d57297d4842fd7899dab5d63f434e1432f58f3b` (task ref `v3/issue-544-containers`). Each cell passed **14/14 assertions**; total **4/4 browser/render-mode cells, 56/56 assertions, zero failed checks, zero uncaught runtime exceptions, and verified process cleanup (`remaining=0` in each report)**.

| Browser | Render mode | Result | Evidence |
| --- | --- | --- | --- |
| Chrome | InteractiveServer | PASS 14/14 | [JSON](runtime/local/containers-vhd-pc4-chrome-server.json) · [desktop](runtime/local/containers-vhd-pc4-chrome-server-desktop.png) · [320px](runtime/local/containers-vhd-pc4-chrome-server-320px.png) |
| Chrome | InteractiveWebAssembly | PASS 14/14 | [JSON](runtime/local/containers-vhd-pc4-chrome-wasm.json) · [desktop](runtime/local/containers-vhd-pc4-chrome-wasm-desktop.png) · [320px](runtime/local/containers-vhd-pc4-chrome-wasm-320px.png) |
| Edge | InteractiveServer | PASS 14/14 | [JSON](runtime/local/containers-vhd-pc4-edge-server.json) · [desktop](runtime/local/containers-vhd-pc4-edge-server-desktop.png) · [320px](runtime/local/containers-vhd-pc4-edge-server-320px.png) |
| Edge | InteractiveWebAssembly | PASS 14/14 | [JSON](runtime/local/containers-vhd-pc4-edge-wasm.json) · [desktop](runtime/local/containers-vhd-pc4-edge-wasm-desktop.png) · [320px](runtime/local/containers-vhd-pc4-edge-wasm-320px.png) |

Each cell verifies production publish assets and HTTP 200, attached interactive renderer, a real pointer click reaching the Blazor callback exactly once, visible Toast title/message, polite live-region announcement, native Button focusability, trusted Enter and Space activation (each exactly once), 320px no-horizontal-overflow, and no uncaught browser runtime exception. These are local installed-browser results, not hosted CI, spoken screen-reader acceptance, native Windows contrast, RTL, full Tab-order/focus-ring, or theme acceptance.