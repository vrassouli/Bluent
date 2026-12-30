# Issue #525 — ActionCardGroup acceptance evidence

Captured on 2026-12-17 from the isolated implementation branch `v3/issue-525-actioncardgroup`; PR #691 and its documentation follow-up PR #693 are now merged into `bluent-v3`. Issue #525 is closed and Project #5 Status is `Done`.

## Published browser matrix

| Browser | Render mode | Result | Runtime/network errors |
|---|---|---:|---:|
| Chrome | Production-published InteractiveServer | 12/12 | 0 |
| Edge | Production-published InteractiveServer | 12/12 | 0 |
| Chrome | Production-published WebAssembly | 12/12 | 0 |
| Edge | Production-published WebAssembly | 12/12 | 0 |
| **Total** | **4 independent browser/runtime combinations** | **48/48** | **0** |

The JSON reports are chrome-server.json, edge-server.json, chrome-webassembly.json and edge-webassembly.json. Each report records its timestamp, browser, mode, route, individual assertions and runtime/network error list. Corresponding PNG captures are retained beside the reports.

## Assertions exercised in each combination

1. The named role=group root contains exactly three direct ActionCards in DOM order; the wrapper does not create a Tab stop.
2. Child cards retain their native link/action controls and their own disclosure controls.
3. HeaderAction remains a separate button outside the primary action.
4. Persian fa-IR group retains the named RTL direction.
5. Real keyboard Tab reaches the first and last child actions. Both expose a visible 2px focus-visible outline with 2px offset and the outline extent remains within the group's clipped boundary.
6. HeaderAction callback updates the live status region independently.
7. Enter activates the child-owned disclosure.
8. The 320px viewport has no horizontal document/body overflow; RTL remains RTL.
9. Dark theme can be rendered; reduced-motion and forced-colors media emulation are recognized.
10. No unexpected JavaScript exception, console error or failed application request is recorded.

The overflow: clip risk was therefore tested against actual keyboard focus, not inferred from CSS declarations. No group CSS change was required.

## Evidence boundaries

- The browser matrix uses production-published application assets and real browser engines. It is not a hosted GitHub Actions result.
- Forced-colors and reduced-motion were browser-emulated. This does not certify native Windows Contrast Themes.
- No spoken Narrator/NVDA/VoiceOver result is claimed.
- This task does not claim formal WCAG certification or pixel-diff sign-off.
- The initial WebAssembly static-host smoke used an incorrect root base path and produced 404s. It was not counted. The final WASM reports use the app's /Bluent base path and record zero errors.

## Local automated checks

Focused renderer/API tests: ActionCardGroupRenderSemanticsTests — 4/4.
Release builds previously completed with zero warnings/errors for Bluent.UI, Bluent.UI.Demo.Pages and Bluent.UI.Demo.SSR.
Docs/Skill/Markdown validators: zero findings.
Sass build: passed.

Post-merge closeout: implementation PR #691 final head `c73cf835ec1ead5ab72225ff9c4561f15e7f9a70` merged as `f3078dc6a0a5c73ba26f8272c7b2f9d6411eb184`; exact CI **52 success / 4 conditional skips / 0 failures**. Documentation PR #693 final head `64e367bafd740ebac974658d10824661efa2160a` merged as `856426939ca264f06a29a2106b499039465bf19`; exact CI **40 success / 4 conditional skips / 0 failures**. Historical full Release solution build **0 warnings / 0 errors**, full solution tests **888/888**. Both PRs are integrated; no stable 2.x/NuGet release is implied.
