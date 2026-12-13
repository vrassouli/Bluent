# DockPanel #482 — delivery evidence

**State:** implementation and delegated AI acceptance review complete on `v3/issue-482-dockpanel`; unreleased. Implementation commit: `e5f176a095c9828b4a0b035ce4ee45c08cfd5ed3`. The task branch includes the current `bluent-v3` base through merge commit `ff9ddde027e6036ecba4324fd88e45303beda9b1`. Post-sync Release solution build: 0 warnings/errors; solution tests: 683 passed. After syncing the latest base, production Chrome and Edge were rerun and each passed 33/33 assertions, with zero runtime errors, zero HTTP failures and browser cleanup remaining=0. Exact-head hosted CI on `f4e0e66420313033348b7fa703cdc45328e4c614` passed all 14 workflows; the Compatibility Browsers workflow completed 29/30 jobs successfully, with one issue-scoped DataPager job intentionally skipped and the Chrome/WASM cleanup retry passing. All run links are recorded in PR #646. No stable `Dev`/`main`/2.x code, NuGet package, tag, release or deployment is changed.

## Design artifact

Owned Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page 92 (`051a1ecc-751a-80d6-8009-17261af01e17`), with four editable boards:

- Anatomy/API ownership: `051a1ecc-751a-80d6-8009-172684171015`
- Pinned/Floating/lifecycle: `051a1ecc-751a-80d6-8009-172687788750`
- Keyboard/accessibility/RTL: `051a1ecc-751a-80d6-8009-17268a5fd287`
- Themes/focus/tokens: `1af586cb-2d33-8029-8009-172e11d27dbf`

All remain **DRAFT**. The artifact inventory is not maintainer sign-off, independent designer approval or pixel-diff certification. Implementation review used the documented component anatomy, states, semantics and token contract; there is no claim of approved screenshot parity.

## Production browser verification

Executed on Dev01 against the Release-published `Bluent.UI.Demo.SSR` host using real headless Chromium browsers and the InteractiveServer route `/compatibility/dock-panels-server`. Each probe awaited the DevToolsActivePort/CDP target and the route's interactive-ready marker before assertions.

| Browser | Version | Assertions | Runtime errors | HTTP failures | Browser cleanup |
|---|---|---:|---:|---:|---|
| Chrome | `Chrome/159.0.8154.58` | **33/33 passed** | 0 | 0 | `remaining=0`, status 0 |
| Edge | `Edg/159.0.4402.55` | **33/33 passed** | 0 | 0 | `remaining=0`, status 0 |

Retained machine-readable reports and screenshots are in `browser-production/` (`chrome-report.json`, `edge-report.json`, and matching PNG captures). The assertions cover:

- InteractiveServer hydration, named DockBar groups, icon-only accessible names, active named regions and native pressed state.
- Dynamic registration, activation, DockContainer content update, removal and unregister-on-dispose.
- A 10,000-record `Virtualize` inside a real DockPanel, bounded DOM size and progression to the final records via browser wheel input.
- Two separate containers sharing a DockName; More actions, Pinned/Floating transitions and bidirectional state synchronisation.
- Consumer-owned error/retry states, RTL, dark theme, host-owned compact density, 390px and 320px no-page-overflow layouts.
- Reduced-motion and browser-emulated forced-colors behavior.

Both browser runs completed with zero JavaScript runtime errors, zero HTTP 4xx/5xx responses and no QA-owned Chrome/Edge processes left behind. The browser-emulated forced-colors assertion is not a native Windows Contrast Themes test.

## Shared MenuList consumer verification (DockPanel host)

The shared MenuList consumer probe originally carried retired demo labels (`Toggle Dynamic Panels` / `Activate Panel 7`) and expected unsupported positional options (`Top` / `Left` / `Right`). The current DockPanels demo exposes `Add dynamic panel` / `Activate dynamic panel`, while the approved DockPanel contract exposes only `Pinned` / `Floating`. The probe was corrected to assert the actual current lifecycle controls and the two supported mode options; it still exercises the real Popover/MenuList keyboard and focus path, and waits until the dynamic activation control is enabled before clicking it.

| Renderer | Browser | Assertions | Failures | App/browser/profile cleanup |
|---|---|---:|---:|---|
| InteractiveServer | Chrome | **29/29 passed** | 0 | all true |
| WebAssembly | Chrome | **29/29 passed** | 0 | all true |
| InteractiveServer | Edge | **29/29 passed** | 0 | all true |
| WebAssembly | Edge | **29/29 passed** | 0 | all true |

**Total: 116/116 assertions passed.** Machine-readable JSON reports and five screenshots per cell are retained in `menu-consumer/{server-chrome,wasm-chrome,server-edge,wasm-edge}/`. This is a host-consumer compatibility probe: its assertions include DockPanel registration/activation, the More actions trigger, the real MenuList surface, and the `Pinned`/`Floating` entries. It is not a claim that unsupported positional docking modes exist.

## Release build and test verification

| Check | Result | Scope |
|---|---|---|
| Focused DockPanel renderer/service tests | **7/7 passed** | Registration, active ownership, move/unregister, mode notification/payload and preservation, DockBar semantics/subscription disposal, DockContainer region/actions |
| Full Release solution build | **Exit code 0** | `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror -v:q` |
| Full solution tests | **683 passed, 0 failed, 0 skipped** | `dotnet test Bluent.sln --configuration Release --no-build --no-restore` |
| SCSS compilation | Passed | `npm run build:scss --prefix src/Bluent.UI` |
| v3 docs contract | Passed, 0 findings | `scripts/quality/check_v3_docs_contract.py` |
| v3 Skills contract | Passed, 7 files reviewed, 0 errors | `scripts/quality/check_v3_skill_contract.py` |
| Markdown links | 426 files checked | `scripts/quality/check_markdown_links.py` |
| Public API inventory | Passed | `scripts/quality/audit_v3_public_inventory.py --check` |
| Probe syntax and Git whitespace | Passed | `node --check`; `git diff --check` |

The focused tests use the actual Blazor HtmlRenderer for markup semantics and DockService for registration/lifecycle behavior. They complement rather than replace the production browser checks.

## Explicit limitations and remaining workflow gates

- Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver were not tested.
- No independent human designer sign-off or pixel-diff certification is claimed; the owned Penpot boards remain Draft.
- The final baseline-quality, compatibility-browser and additional source/runtime workflows were triggered by the PR `pull_request` event for the PR head. Run URLs and exact head SHA are recorded in PR #646. Earlier `workflow_dispatch` runs were against the pre-sync head and are historical only.
- The PR targets `bluent-v3`. Keep Project #5 in **Review** while the PR is open; move to **Done** only after the accepted merge into `bluent-v3` and issue closure.
