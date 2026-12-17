# CardFloatingAction #516 — retained evidence

> Unreleased v3 task evidence. Branch: v3/issue-516-cardfloatingaction. PR target: bluent-v3 only.

## Local browser matrix

The dedicated CDP probe ran against the real Bluent showcase in Chrome and Edge, using WebAssembly and an isolated production-published InteractiveServer host.

| Browser | Hosting mode | Assertions | Failures | Runtime errors | Network failures |
|---|---|---:|---:|---:|---:|
| Chrome | WebAssembly | 12/12 | 0 | 0 | 0 |
| Edge | WebAssembly | 12/12 | 0 | 0 | 0 |
| Chrome | Production InteractiveServer | 12/12 | 0 | 0 | 0 |
| Edge | Production InteractiveServer | 12/12 | 0 | 0 | 0 |
| **Total** | **4 combinations** | **48/48** | **0** | **0** | **0** |

Each mode retains six PNG captures and one JSON report under:
- issue-516-Chrome-WebAssembly/
- issue-516-Edge-WebAssembly/
- issue-516-Chrome-InteractiveServer/
- issue-516-Edge-InteractiveServer/

The captures cover desktop geometry, keyboard focus, Persian RTL, 320px, browser-emulated forced-colors/reduced-motion, and the existing Cards composition. Production Server probes wait for an explicit interactive-ready marker before exercising events.

## Browser assertions

1. Card is the relative positioning context and exposes static composite role=group.
2. CardFloatingAction is a direct child, absolute, and exactly 4px from block-start and logical inline-end.
3. The wrapper adds no independent role or tab stop.
4. The descendant remains a named native focusable Button.
5. Pointer activation updates aria-pressed and the status announcement.
6. Sequential Tab proceeds to the next native Card action in DOM order.
7. Disabled semantics remain on the native child control.
8. Horizontal Card anchors the wrapper to the Card root.
9. RTL mirrors logical inline-end to physical left without reversing DOM order.
10. The 320px showcase content container has no horizontal overflow.
11. Browser forced-colors and reduced-motion emulation are observed.
12. The existing composite Cards demo has no CardHeader/floating-action collision.

## Local build and quality checks

- Focused CardFloatingActionRenderTests: 7/7.
- Full Bluent.sln Release build after rebasing: 0 warnings / 0 errors with warnings treated as errors.
- Full Release solution tests after rebasing: 895/895, 0 failed / 0 skipped.
- Release builds for Bluent.UI, Demo.Pages and Demo.SSR: each 0 warnings / 0 errors.
- Sass build: passed.
- v3 docs contract: 0 findings.
- v3 Skill contract: 7 reviewed files, 0 errors.
- Public inventory audit: 140 source candidates / 66 retrieval families.
- Markdown links: 550 files were checked at the latest successful run before final README cleanup; rerun after final README changes.
- Node probe syntax, PowerShell runner parse and git diff --check: passed.

## Hosted CI history

The pre-rebase commit da847229dba32e0b53b1ea19f7dafb7b89cb9e82 completed with 52 successful checks, 4 intentional skips and 0 remaining failures after transient retries (Button runtime and LabelInfo/fa-IR browser startup). This result does not validate the later rebased SHA.

The current rebased candidate requires a new exact-head hosted CI run after the final branch push. Record its final result here only after the checks finish.

## Evidence limits

- Forced-colors/reduced-motion are Chromium emulation, not native Windows Contrast Themes.
- Browser DOM/keyboard/AX evidence is not spoken screen-reader testing.
- PNGs are runtime captures, not a human-approved pixel-diff baseline. Penpot boards are AI-authored engineering proposals, not independent designer sign-off.
- No stable branch, NuGet release, tag or deployment is part of this issue.

## Design provenance

Owned Penpot file Bluent v3 Design System, page 117. Editable board IDs and decisions are recorded in the design/API contract at ../../../design/CARDFLOATINGACTION-DESIGN-AND-API-CONTRACT.md.