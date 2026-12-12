# Toolbar #473 — implementation and evidence log

> In progress · unreleased · task branch v3/issue-473-toolbar → bluent-v3.

## Design provenance

Owned Figma file: [Bluent v3 Design System](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc), page 00 · Foundation research (#417) (0:1). Editable boards: anatomy/API 449:260; states/responsive 449:301; keyboard/accessibility 449:378. Saved version 2432012110779459078. All boards remain DRAFT; no independent designer sign-off or pixel-diff acceptance is claimed. Penpot was not connected to the correct Bluent v3 file, so the authorized Figma fallback was used. The Microsoft Fluent 2 Community file remains read-only and was not edited.


Design follow-up (2026-12-12): the constrained horizontal Toolbar description on Figma board `449:301` now auto-sizes vertically; its sample surface, buttons, labels and separator were shifted down 22px to remove text overlap. The corrected board was visually rechecked and saved as Figma version `2432012110779459078`. This is a layout-only correction; all three boards remain DRAFT and independent designer sign-off / pixel parity are not claimed.

## Implemented boundary

- Preserve public Toolbar, ToolbarButton, ToolbarDivider, ToolbarButtonAppearance and inherited abstract Overflow API surface.
- Add Toolbar host semantics (role=toolbar, aria-orientation) and root-scoped roving focus: one Tab stop, axis-based arrow keys, Home/End, wrap, RTL visual order and focus repair after responsive overflow.
- Existing owners remain intact: Button/MenuItem, Popover, MenuList, and Overflow. Toolbar does not add a competing menu keyboard/focus engine or second overflow measurement observer. Its JS-module cleanup explicitly re-maps the inherited IAsyncDisposable contract so no new public declared DisposeAsync() member is introduced.
- Icon-only primary actions use MenuLabel as aria-label fallback only when no explicit consumer accessible name exists.
- ToolbarDivider uses semantic separator role and orientation matching the visual axis; Overflow menu output remains MenuDivider.

## Focused renderer and build checkpoint

| Check | Result |
|---|---:|
| Toolbar HtmlRenderer/source contract tests | 6/6 passed |
| Bluent.UI Release build | 0 warnings / 0 errors |
| Demo.Pages Release build | 0 warnings / 0 errors |
| WebAssembly demo host Release build | 0 warnings / 0 errors |
| SSR demo host Release build | 0 warnings / 0 errors |
| TypeScript ESM/global bundle build | passed |
| Sass build | passed; existing Bootstrap Sass deprecation warnings only |
| Docs contract / Skill contract / Markdown links | passed |
| git diff --check | passed |

Latest validation after rebasing onto the current bluent-v3 base also passed: Bluent.sln Release build 0 warnings / 0 errors; 590/590 tests; v3 docs contract 0 findings; Skills contract 0 errors; 386 Markdown files checked; compiled public inventory passes; Popover bundle 34/34 and foundation compatibility 8/8.

## Real-browser runtime matrix

Runner: scripts/quality/run_v3_toolbar.ps1; CDP probe: scripts/quality/probe_v3_toolbar.mjs. Each run used a fresh GUID-scoped browser profile. Pointer actions use real CDP mouseMoved/mousePressed/mouseReleased input (not HTMLElement.click()), and the callback assertions select the matching live region when the page contains multiple status regions. Cleanup verified zero remaining QA-owned Chromium processes in each cell.

| Browser | Runtime | Assertions | Result report |
|---|---|---:|---|
| Chrome | WebAssembly | 23/23 | webassembly-chrome.json |
| Chrome | Production-published InteractiveServer | 24/24 | server-chrome.json |
| Edge | WebAssembly | 23/23 | webassembly-msedge.json |
| Edge | Production-published InteractiveServer | 24/24 | server-msedge.json |
| Total | 4 cells | 94/94 | Four JSON reports in this folder |

Every cell also verifies composability: a Toolbar inside an ancestor Popover keeps its own arrow-key navigation, and when the focused command becomes disabled, focus moves to the next visible command. Every cell verifies the accessible horizontal, vertical and RTL Toolbar hosts; icon-only MenuLabel names; single roving Tab stop; horizontal/vertical/RTL key movement; Home/End; actual Blazor click callback and toggle state; opening a real Dropdown; MenuList keyboard ownership; actual measured responsive Overflow; focus repair when a previously focused command is moved into Overflow; More commands menu item handoff and ArrowDown traversal among visible menu items; and absence of unhandled JS exceptions, application HTTP errors or network failures.

Both production-published InteractiveServer cells observed the /_blazor SignalR WebSocket handshake with HTTP 101. No browser runtime cell produced an unexpected JS exception, application HTTP failure or network error.

The nested Popover probe verifies that opening a previously closed detached surface restores exactly one Toolbar roving Tab stop. The generic Popover retains its natural DOM Tab order and does not trap or reorder focus. Toolbar keyboard navigation remains active after focus enters its own commands. The menu probe explicitly filters the visible/focusable direct menu-item sequence. The Overflow surface retains non-overflowed items in its DOM but hides them; those hidden entries are not part of the keyboard traversal sequence. This is expected shared MenuList/Overflow behavior, not a Toolbar-specific exception.

## Shared MenuList consumer compatibility

The expanded Toolbar showcase preserves the stable aria-label="Open menu" hook used by the existing MenuList consumer contract. A local Chrome/Edge × WebAssembly/production InteractiveServer rerun of scripts/quality/probe_v3_menulist_consumers.mjs passed 29/29 assertions in each of four cells (116/116 total). In addition to preserving the stable aria-label="Open menu" consumer hook, the probe waits for delayed host mutations and verifies that a detached MenuList surface retains focus. This caught and now guards a Toolbar focus-steal regression: when a Toolbar command becomes hidden while focus is inside a detached Popover/MenuList, Toolbar updates its roving Tab stop but leaves active focus with the popup owner. The probe also records the focus() call stacks on failure and verifies per-run Chromium process-tree cleanup.
## Native accessibility evidence boundary

Not claimed by this matrix: native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver output, independent human visual design approval, pixel-diff certification or blanket WCAG certification. Chromium accessibility-tree inspection or browser-emulated forced-colors does not substitute for native OS and spoken assistive-technology testing. The design boards remain DRAFT.

## Reproducible validation

Run from the repository root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ToolbarRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI

$env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
pwsh -NoProfile -File scripts/quality/run_v3_toolbar.ps1 -Mode WebAssembly
pwsh -NoProfile -File scripts/quality/run_v3_toolbar.ps1 -Mode Server

node scripts/quality/probe_v3_menulist_consumers.mjs WASM chrome
node scripts/quality/probe_v3_menulist_consumers.mjs Server chrome
node scripts/quality/probe_v3_menulist_consumers.mjs WASM edge
node scripts/quality/probe_v3_menulist_consumers.mjs Server edge

$env:CHROME_PATH = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
pwsh -NoProfile -File scripts/quality/run_v3_toolbar.ps1 -Mode WebAssembly
pwsh -NoProfile -File scripts/quality/run_v3_toolbar.ps1 -Mode Server

dotnet test Bluent.sln --configuration Release --no-restore
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
git diff --check
~~~

## Remaining integration gates

Full solution tests/build, docs/API inventory gates and the four-cell runtime matrix are complete. Remaining gates are exact-head hosted CI, a reviewable PR and final technical/design parity review. The Figma boards remain DRAFT; native Windows Contrast Themes, spoken assistive-technology output and pixel-diff acceptance are not claimed. The task must not move to Done before accepted merge into bluent-v3. No stable Dev/main/2.x code, NuGet package, release or deployment is changed.