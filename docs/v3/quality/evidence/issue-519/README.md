# Issue #519 — Radio option implementation evidence

> **Completed and integrated:** PR [#682](https://github.com/vrassouli/Bluent/pull/682) merged Issue #519 into `bluent-v3` on 2026-12-16 (final head `9706a8fbeac0abac909cd17e9d7f165bbb4c27b3`; merge `c0cea55ec9f866730eb2b44b039683c9ab955873`). Issue #519 is closed and Project #5 Status is `Done`. This remains unreleased v3 integration, not a stable 2.x or NuGet release. This record distinguishes renderer, build, browser/runtime and design evidence.

## Scope and implementation summary

- Preserve the existing `Radio<TValue>` direct API: required typed `Value`, optional `Label`. No direct parameter, enum, callback, JS module, service, dependency or public CLR API was added.
- Retain inherited `Id`, `Class`, `Style`, `AdditionalAttributes`, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance and DisplayTooltipArrow behavior.
- Fix hover/pressed indicator feedback so it is driven by the full option wrapper, including the readable caption; set the disabled indicator cursor to default.
- Fix narrow-layout wrapping by allowing the option wrapper to shrink within its parent and allowing the readable label to wrap long text. Preserve the 24px native input target and 16px indicator.
- Expand the `/components/radios` showcase with inherited Class/Style, safe attributes, Tooltip, a long caption and a selected disabled option.
- Add child-specific HtmlRenderer/API tests, source contract checker, canonical reference, design/API and asset inventory, task Skill and migration ledger M88.

## Design provenance and review

Owned **Bluent v3 Design System** Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 59 (`0125a79e-69b2-807f-8008-f726bd56fcc7`):

- Anatomy / state / API: `9496bca2-43d8-8054-8009-1aaa63bfd4fa`.
- Keyboard / semantics / attribute ownership: `9496bca2-43d8-8054-8009-1aaad6508926`.
- RTL / responsive / visual state matrix: `9496bca2-43d8-8054-8009-1aaaf4d35bba`.

The boards are recorded as **AI REVIEWED · SOURCE-ALIGNED**, based on source/API and browser review delegated for this task. This is not independent human designer sign-off or pixel-diff certification.

## Focused renderer and contract tests

| Command / suite | Result |
|---|---:|
| `RadioRenderSemanticsTests` | 3/3 passed |
| `RadioGroupRenderSemanticsTests` parent regression | 9/9 passed |
| `test_v3_radiogroup_contract.py` | 19/19 passed |
| `check_v3_radio_contract.py` | PASS |
| `check_v3_radiogroup_contract.py` | PASS |
| `check_v3_docs_contract.py` | PASS; 0 findings |
| `check_v3_skill_contract.py` | PASS; 0 errors, 7 Skills reviewed |
| `check_markdown_links.py` | PASS; 514 Markdown files |

The child tests assert the direct/inherited API boundary, absence of Radio Size/Appearance, safe native attribute ownership, wrapper Class/Style, input/label association and invariant-culture serialization of a decimal option value.

## Build and full suite

Final-source checks after the responsive CSS correction:

- `npm run build:scss --prefix src/Bluent.UI` — passed. Existing upstream Sass deprecation warnings are not compilation failures.
- `dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror` — 0 warnings / 0 errors.
- `dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror` — 0 warnings / 0 errors.
- `dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror` — 0 warnings / 0 errors.
- `dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Debug --no-restore -warnaserror` — 0 warnings / 0 errors.
- `dotnet publish src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore` — succeeded for production InteractiveServer probe.
- Final full solution verification after the responsive CSS correction: Release build 0 warnings / 0 errors; full test suite 837/837 passed after synchronizing the current `bluent-v3` base.

## Real-browser runtime evidence

The existing RadioGroup CDP probe was extended for issue #519. Both browser sessions used Chrome installed on the MacBook. The InteractiveServer session ran against a Release-published server process launched from its publish content root and verified a successful Blazor negotiate and WebSocket handshake (HTTP 101).

| Renderer / browser | Assertions | Runtime signals | Result |
|---|---:|---:|---|
| Chrome / Debug WebAssembly | 32/32 | 0 exceptions, console errors or app HTTP failures | PASS |
| Chrome / Release-published InteractiveServer | 32/32 | successful `/_blazor/negotiate`; WebSocket handshake 101; 0 exceptions, console errors or app HTTP failures | PASS |

The 32 assertions cover native fieldset/legend and radio semantics, shared-name group isolation, accessibility tree names, Tab/Arrow/Space navigation, disabled skipping, native form submission, EditContext validation, parent group pointer activation, #519 wrapper attributes, inherited Class/Style, selected+disabled state, wrapper-level hover/pressed CSS states, native option-label activation, inherited Tooltip focus-open / blur-dismiss lifecycle and aria-describedby association, RTL association, forced-colors browser emulation, Dark theme and 320px reflow without horizontal overflow.

Machine-readable reports and PNG captures are in `browser/`:

- `Chrome-WebAssembly.json`, `Chrome-WebAssembly-1280px.png`, `Chrome-WebAssembly-initial-1280px.png`, `Chrome-WebAssembly-320px.png`, `Chrome-WebAssembly-radio-option-initial.png`.
- `Chrome-InteractiveServer.json`, `Chrome-InteractiveServer-1280px.png`, `Chrome-InteractiveServer-initial-1280px.png`, `Chrome-InteractiveServer-320px.png`, `Chrome-InteractiveServer-radio-option-initial.png`.

The CSS hover/pressed states were applied using Chrome's CDP `CSS.forcePseudoState` to the real `.bui-radio-box` wrapper; the browser computed the changed indicator border. The readable option label was activated through the native HTML label activation algorithm and the bound Radio value was verified. This is not a claim of physical pointer input; CDP `mouseMoved` to the long-label target did not acknowledge reliably in the headless Mac test session.

## Explicit limitations

- Edge is not installed on the original MacBook, so the Edge cells were not run locally. Exact-head hosted PR #682 CI subsequently passed all four dedicated Radio child-option cells across Chrome/Edge × WebAssembly/InteractiveServer; the local and hosted evidence are distinct.
- Forced-colors evidence is browser media emulation only. Native Windows Contrast Themes/High Contrast has not been tested for this task.
- Browser accessibility-tree assertions are not spoken Narrator/NVDA/VoiceOver acceptance; no spoken AT certification is claimed.
- No independent human designer signature or screenshot pixel-diff certification is claimed.
- No stable `Dev`/`main`/2.x code, package, tag, release or deployment was changed.

## Post-merge reconciliation (2026-12-23)

- PR #682 final head `9706a8fbeac0abac909cd17e9d7f165bbb4c27b3` merged as `c0cea55ec9f866730eb2b44b039683c9ab955873`; Issue #519 is closed and Project #5 Status is `Done`.
- Exact-head hosted CI completed with **61 successes, 3 conditional skips and 0 failures**. The four dedicated Radio option jobs all passed: Chrome/Edge × WebAssembly/InteractiveServer. This resolves the original pending statement in the PR description.
- Current checkout focused verification: Radio **3/3**, parent RadioGroup **9/9**, Radio and RadioGroup source contracts pass, RadioGroup contract mutation suite **19/19**, Sass pass. Full Release build/tests remain as the pre-merge M88 task-tree record: 0 warnings/errors and 837/837.
- The option component, `_radio.scss`, focused tests and showcase have no post-merge source diff. No additional public CLR API, enum, callback, JS module, dependency or package change is present.
- Chrome local browser evidence: 32/32 for WASM and 32/32 for Release-published InteractiveServer, with live SignalR WebSocket 101. Hosted Edge adds the two Edge cells. Native Windows contrast themes, physical pointer input, spoken AT, human design sign-off and pixel-diff remain unclaimed.