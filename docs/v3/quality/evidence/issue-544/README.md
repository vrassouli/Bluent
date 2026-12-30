# Issue #544 — Containers evidence

## Scope and branch

- Issue: https://github.com/vrassouli/Bluent/issues/544
- Task branch: `v3/issue-544-containers`
- Pull request: https://github.com/vrassouli/Bluent/pull/712 (merged 2026-12-19 into bluent-v3; merge commit 91da3514b3c05e709580e0c496612c76ce08e291; final head afd1e0cefbe725edbe09931bcb1501ff7dc1e174)
- Public component: `Bluent.UI.Components.Containers` in `Bluent.UI`.

This task preserves the parameterless public composition host for Dialog, Drawer, Popover, Tooltip and Toast. An internal scoped, idempotent lease enforces one mounted `Containers` host per interactive DI scope. The public `AddBluentUI(ServiceLifetime lifetime = Scoped)` signature is unchanged; Scoped remains the documented supported shared-host lifetime.

## Design artifact

Owned Penpot file **Bluent v3 Design System**, page 127 — Containers Host & DI Contract:

- Page: `0d68bf3d-d0b1-80ec-8009-1e9aecc89aa0`
- Host composition board: `0d68bf3d-d0b1-80ec-8009-1e9aecfa1d33`
- DI/render-mode board: `0d68bf3d-d0b1-80ec-8009-1e9aeed719cb`
- Lifecycle/accessibility board: `0d68bf3d-d0b1-80ec-8009-1e9af014eb6f`

These are editable AI-authored engineering/design proposals, not independent human designer sign-off or pixel-diff certification.

## Code and automated test evidence

The initial implementation checkpoint (`5e7b6ab4c46a06905b41b74f4d0b1e87a55ce29`) recorded:

- Focused `ContainersHostTests`: **5 passed, 0 failed**.
- Full Release solution build: **0 warnings, 0 errors**.
- Full Release solution tests: **984 passed, 0 failed, 0 skipped**.
- Docs contract: PASS, 0 findings.
- Skill contract: PASS, 7 reviewed files, 0 errors.
- Markdown links: 614 Markdown files, PASS.
- `git diff --check`: PASS.

After the final API/lifecycle review, `Containers` implements `IDisposable` explicitly; the compiled CLR inventory snapshot is unchanged (no new public `Dispose()` method). The experimental SSR Portal Lab now selects a hostless layout and mounts exactly one route-local `<Containers />` within its InteractiveServer island, avoiding the shared MainLayout host. A Release/Production-published SSR smoke test returned HTTP 200 for `/v3/interactive-portal-lab` with expected page and Blazor markers.

After synchronizing with Chart XScale (#535), the merged task worktree was revalidated: npm Charts TypeScript/Vite production build PASS; `ContainersHostTests` 6/6; `XScaleRenderSemanticsTests` 13/13; full Release solution build 0 warnings/0 errors; full Release solution tests **1,013/1,013**; docs contract 0 findings; Skill contract 7 files/0 errors; 627 Markdown files link-checked; both browser probes pass Node syntax and `git diff --check`. Containers now owns Migration Ledger entry M112 (XScale is M110; M111 is MdiTabToolbarItem #541).

Both dedicated interactive probe projects (`Bluent.UI.Demo.Interactive.Client` and `Bluent.UI.Demo.SSR`) build in Release. The probes use `CompatibilityLayout`, which deliberately has no global `Containers` host, and mount one host inside the interactive page boundary.

## Local production-published runtime matrix

Executed on VHD-PC4 against the Production-published `Bluent.UI.Demo.SSR` host, with real installed Chrome and Edge, at probe/source commit `a8e9234522767a6ed976b388d3868399746e5788` on `v3/issue-544-containers`.

**4/4 browser/render-mode cells passed; 68/68 assertions passed; zero runtime exceptions; zero failed checks.** Each cell passed 17/17 assertions.

| Browser | Render mode | Result | Retained evidence |
| --- | --- | --- | --- |
| Chrome | InteractiveServer | PASS 17/17 | [JSON](runtime/local/containers-vhd-pc4-chrome-server.json) · [RTL](runtime/local/containers-vhd-pc4-chrome-server-rtl.png) · [reduced motion](runtime/local/containers-vhd-pc4-chrome-server-reduced-motion.png) · [forced colors](runtime/local/containers-vhd-pc4-chrome-server-forced-colors.png) · [desktop](runtime/local/containers-vhd-pc4-chrome-server-desktop.png) · [320px](runtime/local/containers-vhd-pc4-chrome-server-320px.png) |
| Chrome | InteractiveWebAssembly | PASS 17/17 | [JSON](runtime/local/containers-vhd-pc4-chrome-wasm.json) · [RTL](runtime/local/containers-vhd-pc4-chrome-wasm-rtl.png) · [reduced motion](runtime/local/containers-vhd-pc4-chrome-wasm-reduced-motion.png) · [forced colors](runtime/local/containers-vhd-pc4-chrome-wasm-forced-colors.png) · [desktop](runtime/local/containers-vhd-pc4-chrome-wasm-desktop.png) · [320px](runtime/local/containers-vhd-pc4-chrome-wasm-320px.png) |
| Edge | InteractiveServer | PASS 17/17 | [JSON](runtime/local/containers-vhd-pc4-edge-server.json) · [RTL](runtime/local/containers-vhd-pc4-edge-server-rtl.png) · [reduced motion](runtime/local/containers-vhd-pc4-edge-server-reduced-motion.png) · [forced colors](runtime/local/containers-vhd-pc4-edge-server-forced-colors.png) · [desktop](runtime/local/containers-vhd-pc4-edge-server-desktop.png) · [320px](runtime/local/containers-vhd-pc4-edge-server-320px.png) |
| Edge | InteractiveWebAssembly | PASS 17/17 | [JSON](runtime/local/containers-vhd-pc4-edge-wasm.json) · [RTL](runtime/local/containers-vhd-pc4-edge-wasm-rtl.png) · [reduced motion](runtime/local/containers-vhd-pc4-edge-wasm-reduced-motion.png) · [forced colors](runtime/local/containers-vhd-pc4-edge-wasm-forced-colors.png) · [desktop](runtime/local/containers-vhd-pc4-edge-wasm-desktop.png) · [320px](runtime/local/containers-vhd-pc4-edge-wasm-320px.png) |

Every local JSON report records the exact source SHA/ref, every assertion, both screenshot dimensions/byte counts/SHA-256 hashes, and scoped process cleanup. Each cleanup reports `terminated=3` or `terminated=4` with `remaining=0`; a post-run process scan found **zero** remaining Chrome/Edge processes belonging to the unique `bluent-v3-containers-544-*` test profile. Cleanup is restricted to those owned test processes; the normal browser profile is never targeted.

The 17 assertions per cell cover Production publish assets and HTTP 200, interactive renderer attachment, an actual pointer input invoking the Blazor callback exactly once, visible Toast title/message, polite live-region content, native Button focusability, trusted Enter activation, trusted Space activation, mirrored LTR/RTL Toast placement and direction-aware slide animation, reduced-motion animation duration of at most 1ms, forced-colors system foreground/background/border with no shadow, 320px no-horizontal-overflow, and no uncaught browser runtime exception.

## Hosted browser matrix

The dedicated Containers probe is conditionally invoked by the existing base-branch workflow `.github/workflows/v3-compatibility-browsers.yml`, through `scripts/quality/probe_v3_compatibility_runtime.mjs`. It runs only when the PR head ref or manual-dispatch ref is exactly `v3/issue-544-containers`. It reuses the established Chrome/Edge × Server/WASM jobs and their retained artifact upload; unrelated PRs do not run this issue-specific probe. The short-lived standalone workflow was removed because a `workflow_dispatch` workflow must exist on the repository default branch to be dispatchable.

Previously completed hosted runs:

- [Run 50489582047](https://github.com/vrassouli/Bluent/actions/runs/50489582047): **30/30 jobs successful**, including all four dedicated Containers browser/render-mode cells for the initial probe version.
- [Run 50490703258](https://github.com/vrassouli/Bluent/actions/runs/50490703258): **30/30 jobs successful**, including all four Chrome/Edge × Server/WASM cells with the 14-assertion keyboard-enhanced probe.

Run [50498079272](https://github.com/vrassouli/Bluent/actions/runs/50498079272) ran against the superseded pre-base-sync head `f3592a21` and was cancelled when the branch was synchronized with the newer XScale (#535) base. It had no failed jobs; the interrupted browser cells are superseded by the complete local 4/4 matrix on merge commit `a8e92345`. Superseded by final PR #712 run 50502542631 on head afd1e0cefbe725edbe09931bcb1501ff7dc1e174; all four dedicated Containers jobs passed and emitted containers-chrome-server.json, containers-chrome-wasm.json, containers-edge-server.json and containers-edge-wasm.json plus their retained screenshot artifacts.

## Accessibility and visual acceptance boundaries

Verified by the issue-specific probe: the service-created Toast is visible; its title/message are present in the stable polite live region; the trigger is a native focusable Button; trusted pointer, Enter and Space inputs activate the callback; and the tested surface has no horizontal overflow at 320px.

Verified by browser-emulated runtime checks in Chrome and Edge across both render modes: RTL logical placement and direction-aware slide animation, reduced-motion duration, and forced-colors system surface/border/foreground behavior. The screenshots are browser-emulated evidence, not native OS contrast certification. Not claimed as verified: spoken screen-reader output (NVDA/Narrator/VoiceOver), native Windows Contrast Themes, exhaustive Tab-order/focus-ring behavior, Light/Dark pixel parity, or physical touch hardware.

## Review and release boundary

The delegated source/API/lifecycle/design review and implementation tests are recorded in the review record. Issue #544 is Closed and Project #5 Status is Done after PR #712 merged into bluent-v3. Remaining unverified boundaries are native Windows Contrast Themes, spoken AT, Light/Dark pixel parity, exhaustive Tab/focus-ring behavior and physical touch hardware. No stable/2.x merge, package publish or deployment occurred.
