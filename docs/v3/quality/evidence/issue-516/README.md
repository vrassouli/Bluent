# CardFloatingAction #516 — retained evidence

> Unreleased v3 task evidence. Exact working branch: `v3/issue-516-cardfloatingaction`. PR target: `bluent-v3` only.

## Runtime matrix

The dedicated CDP probe ran against the real Bluent showcase in Chrome and Edge, with both a Debug Interactive WebAssembly host and an isolated Production-published InteractiveServer host.

| Browser | Hosting mode | Assertions | Failures | Runtime errors | Network failures |
|---|---|---:|---:|---:|---:|
| Chrome | WebAssembly | 12/12 | 0 | 0 | 0 |
| Edge | WebAssembly | 12/12 | 0 | 0 | 0 |
| Chrome | Production InteractiveServer | 12/12 | 0 | 0 | 0 |
| Edge | Production InteractiveServer | 12/12 | 0 | 0 | 0 |
| **Total** | **4 combinations** | **48/48** | **0** | **0** | **0** |

Each mode retains its JSON assertion report and six PNG captures in its sibling folder:

- `issue-516-Chrome-WebAssembly/`
- `issue-516-Edge-WebAssembly/`
- `issue-516-Chrome-InteractiveServer/`
- `issue-516-Edge-InteractiveServer/`

The six captures per mode are desktop, keyboard focus, Persian RTL, 320px narrow viewport, browser-emulated forced-colors/reduced-motion, and the existing Cards composition. The production Server probes wait for their explicit interactive-ready marker before exercising events, so they test after the Blazor InteractiveServer circuit is live, not just the static SSR HTML.

## What the browser assertions verify

1. Card is the relative positioning context and exposes its static composite `role=group`.
2. `CardFloatingAction` is a direct child, positioned absolutely with the exact 4px block-start and logical inline-end offsets.
3. The wrapper has no independent role or tab stop.
4. Its descendant remains a named, native, focusable Button.
5. Pointer activation updates the Button's `aria-pressed` state and the live status message.
6. Sequential Tab continues from the floating action to the next native Card footer action in DOM order.
7. Disabled behavior stays on the descendant native Button.
8. Horizontal Card keeps the floating action anchored to the Card root.
9. RTL places logical inline-end at the physical left with the 4px offset; DOM order is unchanged.
10. At 320px the showcase's content container has no horizontal overflow.
11. The browser observes forced-colors and reduced-motion emulation.
12. The existing composite Cards example no longer layers its CardHeader contextual action over the floating action.

## Local build and quality checks

Verified on this task branch:

- Focused `CardFloatingActionRenderTests`: 7/7 passed.
- Release build of `Bluent.UI`: 0 warnings / 0 errors.
- Release build of `Bluent.UI.Demo.Pages`: 0 warnings / 0 errors.
- Release build of `Bluent.UI.Demo.SSR`: 0 warnings / 0 errors.
- `npm run build:scss --prefix src/Bluent.UI`: passed.
- `scripts/quality/check_v3_docs_contract.py`: passed, 0 findings.
- `scripts/quality/check_v3_skill_contract.py`: passed, 7 reviewed files, 0 errors.
- `scripts/quality/audit_v3_public_inventory.py --check`: passed, 140 source candidates / 66 retrieval families.
- Node probe syntax check, PowerShell runner parse and `git diff --check`: passed.

- Full `Bluent.sln` Release build with `-warnaserror`: 0 warnings / 0 errors.\r\n- Full Release solution tests: 895/895 passed; 0 failed / 0 skipped.\r\n- Markdown local-link validation: 545 files checked, no broken local links.

## Evidence boundaries

- Forced-colors and reduced-motion are Chromium emulation, not native Windows Contrast Themes or native OS behavior.
- Browser DOM/keyboard and Chromium CDP evidence is not spoken screen-reader testing. No Narrator, NVDA, JAWS or VoiceOver speech acceptance is claimed.
- PNG captures are retained runtime evidence, not a human-approved pixel-diff baseline. The Penpot boards are editable AI-authored engineering proposals, not independent human designer sign-off.
- The runner creates disposable profiles, uses a unique local port, and removes its owned browser/host processes and temporary Production publish/source copies.

## Design provenance

Owned Penpot file **Bluent v3 Design System**, page 117. The editable anatomy/API, parent variants, accessibility/responsive, and size/orientation boards are listed in [the design/API contract](../../../design/CARDFLOATINGACTION-DESIGN-AND-API-CONTRACT.md).

- Full `Bluent.sln` Release build with `-warnaserror`: 0 warnings / 0 errors.
- Full Release solution tests: 895/895 passed; 0 failed / 0 skipped.
- Markdown local-link validation: 545 files checked, no broken local links.
- Pre-rebase hosted CI on `da847229dba32e0b53b1ea19f7dafb7b89cb9e82`: 52 successful checks, 4 intentionally skipped, 0 remaining failures after retries. Button RTL and LabelInfo startup failures both passed when rerun.\r\n- Rebased candidate HEAD `0fbbdf5f2d5e61ad1ee96b6cc49e27bac44fe9a0` includes target `bluent-v3` commit `f3078dc6a0a5c73ba26f8272c7b2f9d6411eb184`; full Release build passed with 0 warnings/errors and tests passed 895/895 locally. Hosted exact-head CI for the rebased commit must be re-run.