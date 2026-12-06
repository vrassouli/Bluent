# Issue #461 — Menu evidence ledger

> Current status: active implementation on `v3/issue-461-menu`. The task is unreleased and not yet merged into `bluent-v3`. Project #5 Status remains **In progress** until the design/code review gate and a reviewable PR are complete.

## Design and source provenance

- Issue: [#461](https://github.com/vrassouli/Bluent/issues/461).
- Task branch: `v3/issue-461-menu`, based on `origin/bluent-v3` at `78473816`.
- Design: [Figma anatomy/API board](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-169), [keyboard/focus board](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-305), [state/theme/RTL board](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-375). Existing Bluent working file, page `14:2`; Figma fallback was used because the Penpot connection was unavailable. Boards are editable and remain **DRAFT · SOURCE REVIEW** pending a separate design-to-code parity review. Roboto is only a temporary Figma canvas font because Segoe UI is absent from the file font catalogue; runtime typography remains the existing Segoe UI stack.
- Source inventory and component contract: [Menu v3 reference](../../../components/menu.md) and [design/API contract](../../../design/MENU-DESIGN-AND-API-CONTRACT.md).

## Automated validation

| Check | Result | Scope / boundary |
| --- | --- | --- |
| TypeScript / Webpack ESM + Global | PASS | Both production bundles built from `src/Bluent.UI.Scripts/src`; generated `dist` artifacts synced to package `wwwroot`. |
| Sass component CSS | PASS | `npm --prefix src/Bluent.UI run build:scss`; no compile errors. |
| Full Release solution build with warnings as errors | PASS, **0 warnings / 0 errors** | `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror`. |
| Focused Menu HtmlRenderer tests | PASS, **11/11** | Root Button disclosure ARIA, named MenuList, protected action-item attributes, checkbox/radio roles and state indicators, checkable-item validation, group/separator semantics and additive API contract. |
| Full solution tests | PASS, **478/478** | `dotnet test Bluent.sln --configuration Release --no-build`; 0 failed, 0 skipped. |
| Git whitespace validation | PASS | `git diff --check`. |

## Real-browser validation — Chrome / InteractiveServer

Validated manually against the dedicated `/compatibility/menus-server` probe, which renders the shared demo page with a live Blazor InteractiveServer circuit. This avoids treating the ordinary static-SSR `/components/menus` route as an interactive test.

| Scenario | Result | Evidence |
| --- | --- | --- |
| Root menu opening | PASS | Click, keyboard `Enter`, keyboard `Space` and `ArrowDown` from a focused root trigger. `ArrowUp` is implemented to open at the last item; no separate final browser assertion is recorded. |
| Keyboard activation | PASS | Tab to root trigger → ArrowDown → Enter activates first action; click/focus an item → Enter invokes its callback; Space toggles a focused checkbox and leaves the surface open; Enter selects a radio and leaves it open. |
| Nested portal lifecycle | PASS | Three visible menu levels remain open while entering the third level; activating a leaf closes the entire stack. |
| Escape focus/dismissal | PASS | Escape closes one active level at a time; the root closes on the final Escape; root trigger can reopen with ArrowDown. |
| Tab exit | PASS | Tab from a three-level open menu dismisses the entire menu stack without a focus trap. |
| Checkbox / radio | PASS | Checkbox toggles its bound state and remains open; radio selects the requested value and remains open. |
| RTL submenu | PASS | Persian RTL submenu surface is positioned to the logical left of its trigger; detached surfaces inherit computed direction. |
| Narrow / overflowing menu | PASS | At a 320px-wide viewport, menu width remains bounded; a long menu is height-bounded and End scrolls the focused last item into view. |
| Accessible roles / labels | PASS | Browser snapshots expose named `menu`, `menuitem`, `menuitemcheckbox` and `menuitemradio` roles. |

## Remaining evidence before Review/Done

- Edge was not installed on MacBook3 (`/Applications/Microsoft Edge.app` was absent); repeat the browser matrix in Edge on a capable host.
- The WebAssembly host was started, but its local run displayed the Blazor error overlay together with 404/service-worker asset failures. Its interactions are not counted as a WebAssembly pass. Repeat the matrix on a correctly based/deployed host; Chrome InteractiveServer remains the validated browser runtime in this task session.
- Capture Light/Dark visual comparisons and browser-emulated forced-colors checks; the token/forced-colors styling exists, but these modes have not yet been claimed as browser-validated.
- Capture visual snapshots/pixel-diff evidence and obtain a separate design review that can move the Figma boards from DRAFT. The canvas substitute font is not typography-parity evidence.
- Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver acceptance and native UI Automation remain unverified; browser CSS/DOM tests are not substitutes.
- Hosted exact-head GitHub Actions remain pending until the PR is pushed and CI completes.

No stable 2.x package, release, deployment, `Dev` or `main` branch is modified by this task.
