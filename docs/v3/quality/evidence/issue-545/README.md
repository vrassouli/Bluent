# DockBar #545 - evidence ledger

Status: PR #717 merged into bluent-v3 on 2026-12-20 as b4275527201c6d335804cf0a9a8b42c7f89af754; Issue #545 Closed; Project #5 Done; v3 remains unreleased.

## Design provenance

- Owned Penpot file: Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000.
- Page 132: ece5d74f-da10-808d-8009-1f385c1828b7.
- Editable boards: ece5d74f-da10-808d-8009-1f385c783b86 (anatomy/API/states) and ece5d74f-da10-808d-8009-1f39186a7644 (Fluent mapping/acceptance).
- Both boards remain DRAFT. They were authored and visually inspected during grooming. The connected Penpot plugin was suspended during the implementation pass, so no fresh visual review is claimed. No independent human designer sign-off or pixel-diff certification is claimed.
- Penpot page: https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=ece5d74f-da10-808d-8009-1f385c1828b7

## Baseline and source-backed contract

- Source/API audit baseline: fcbe99d94831a6f7374b6ca12440d90ca3e30e25. The task branch was fast-forwarded to bluent-v3 base 7d3513949b32a49c2c78a435b53e671ffe265d87 before final build, tests and browser verification; PR #717 final head is 93dce34a59fd2f9d488bd0a6b8395e650164ffa0 and merged as b4275527201c6d335804cf0a9a8b42c7f89af754.
- Compiled public type: Bluent.UI.Components.DockBar, public in assembly Bluent.UI.
- Direct API: DockName (EditorRequired), DisplayTitle=false, Orientation=Horizontal, RotateItems=false.
- Inherited surface: Id, Class, Style, AdditionalAttributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow.
- Root is role=group; consumers supply an accessible group name. Child Button owns native button semantics, toggle state and focus. DockBar does not add a tablist, roving focus or arrow-key model.
- Five IDockService subscriptions are filtered by DockName, renderer-dispatched, and detached in DisposeAsync. That lifecycle fix was already delivered in #482 / PR #646; this issue does not duplicate it.
- Corresponding DockPanel, DockBar, and DockContainer instances must share the intended scoped IDockService.
- Root flexes by row/column; rotation is forwarded to child Button. Host layout owns responsive placement and overflow.

## Implementation and automated checks

| Area | Result |
| --- | --- |
| Focused HtmlRenderer tests | **PASS, 8/8** on 2026-12-20. |
| Bluent.UI and Demo.Pages Release builds | **PASS**, warnings treated as errors; full solution Release build includes both projects. |
| Sass pipeline | **PASS**: npm run build:scss --prefix src/Bluent.UI (exit 0). Existing Bootstrap Sass @import deprecation notices are pre-existing; generated CSS is unchanged and excluded from this diff. |
| Docs / Skill / links / public inventory | **PASS**: docs 0 findings; Skill 8 reviewed files / 0 errors; 645 Markdown files; public inventory check passed. |
| Full Release solution build/tests | **PASS**: 13 projects, 0 warnings / 0 errors; **1,058 passed, 0 failed, 0 skipped** on 2026-12-20. |

## Final repository verification

All local gates were rerun on the current task branch after the browser matrix and evidence update:

- Node syntax check for the issue-specific browser probe: PASS.
- Focused DockPanel/DockBar renderer tests: 8/8 PASS.
- v3 documentation contract: PASS, 0 findings.
- v3 Skill contract: PASS, 8 reviewed files, 0 errors.
- Markdown local links: PASS, 645 files checked.
- Public component inventory check: PASS.
- Sass build: PASS.
- Full Release solution build with warnings as errors: PASS, 13 projects, 0 warnings and 0 errors.
- Full Release solution tests: PASS, 1,058/1,058.
- git diff --check: PASS.

## Production browser matrix

Dedicated Chromium profiles, real production-published Demo.SSR host, issue-specific DockBar probe, and run-owned browser cleanup were used. The WASM path was provided by the dedicated compatibility fixture DockPanelsWebAssemblyProbe.razor; this is a test route, not a new DockBar consumer API.

| Renderer | Browser | Route | Assertions | Runtime errors | HTTP failures | Owned browser cleanup |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| InteractiveServer | Chrome | /compatibility/dock-panels-server | **40/40** | 0 | 0 | 0 remaining |
| InteractiveServer | Edge | /compatibility/dock-panels-server | **40/40** | 0 | 0 | 0 remaining |
| InteractiveWebAssembly | Chrome | /compatibility/dock-panels-wasm | **40/40** | 0 | 0 | 0 remaining |
| InteractiveWebAssembly | Edge | /compatibility/dock-panels-wasm | **40/40** | 0 | 0 | 0 remaining |

Combined browser matrix: **160/160 assertions** across Chrome/Edge x InteractiveServer/InteractiveWebAssembly; no runtime or HTTP failures and zero remaining QA-owned browser processes in every cell.

The matrix covers named group semantics, visible title without duplicate accessible name, vertical orientation, rotated child Button, activation and matching labelled DockContainer region, keyboard focus, Space toggle and focus retention, dynamic panel lifecycle, shared-DockName containers and mode synchronization, LTR/RTL, Light/Dark theme, host-owned compact density, 390px/320px viewport overflow, reduced-motion emulation and browser-emulated forced-colors.

Reports and screenshots are retained in browser-production/ and browser-wasm/. Browser forced-colors is an emulation only, not native Windows Contrast Themes.

## Keyboard-test boundary

The focused child Button receives focus and its Space activation is verified in both renderer modes. Enter was not counted as a passing assertion: the CDP Input.dispatchKeyEvent path used by this harness did not synthesize a native click even for a plain HTML button control in either Chrome or Edge. This is a harness limitation, not evidence of a DockBar/Button regression. The source renders a native button type=button and delegates activation to the existing Button component; this issue intentionally adds no keyboard handler or separate keyboard model. A real interactive keyboard/AT check is not claimed by this synthetic CDP test.

## Known acceptance boundaries

- No native Windows Contrast Themes or spoken Narrator/NVDA/VoiceOver output was run or claimed.
- No independent human designer/reviewer sign-off or screenshot pixel-diff certification is claimed. The Penpot boards remain DRAFT.
- Browser tests exercise production-published Server and WASM routes, but browser forced-colors and reduced motion are emulated preferences.
- The Virtualize advances its bounded DOM window to final records assertion belongs to the wider #482 DockPanel virtualized-feed smoke and is not counted in this #545 DockBar matrix.

## Review notes

This is an AI-performed engineering review; the detailed criteria, findings, limitations and exact implementation commit are recorded in the delegated review at ../../reviews/issue-545.md. No DockBar runtime API was added or changed; the task adds API/consumer documentation, design/API inventory, migration/Skill routing, a rotated consumer demo, renderer assertions and retained browser evidence. Any product behavior change beyond the accepted scope should be a separately approved issue.
