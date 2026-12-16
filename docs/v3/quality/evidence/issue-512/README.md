# Issue #512 — CardHeader verification and review evidence

> Unreleased task branch: v3/issue-512-cardheader → bluent-v3. This record distinguishes completed tests from the remaining human/platform-specific acceptance boundaries.

## Scope and source

- Component: src/Bluent.UI/Components/CardComponent/CardHeader.razor and CardHeader.razor.cs
- Parent Card family: #452; clickability and interactive-root ownership remains with the parent.
- Demo: /components/card-headers (InteractiveAuto route wrapper CardHeaders.razor); shared interactive content CardHeaderShowcase.razor is reused by the production InteractiveServer probe.
- Focused tests: tests/RegexSampleGeneratorTest/CardHeaderRenderTests.cs
- Design: owned Bluent v3 Design System Penpot file, page 105 and three editable boards (IDs in the design contract).
- Browser probe: scripts/quality/probe_v3_cardheader.mjs, scripts/quality/run_v3_cardheader.ps1.

## Local test and build results

| Check | Result | Evidence boundary |
| --- | --- | --- |
| CardHeader focused HtmlRenderer/reflection tests | **6/6 passed** | Optional slot omission, slot order, contextual class, inherited/common attributes, exact five-parameter public surface and static Card group composition |
| Full solution Release build | **0 warnings / 0 errors** | dotnet build Bluent.sln --configuration Release --no-restore -warnaserror |
| Full solution tests | **811/811 passed** | dotnet test Bluent.sln --configuration Release --no-build |
| Bluent.UI Release build | **0 warnings / 0 errors** | Warnings treated as errors |
| Demo.Pages Release build | **0 warnings / 0 errors** | Includes new CardHeader route and scoped CSS |
| Demo.SSR Release build/publish | **Succeeded** | Includes dedicated production InteractiveServer probe |
| SCSS build | **Passed** | npm run build:scss --prefix src/Bluent.UI |
| v3 docs contract | **Passed, 0 findings** | check_v3_docs_contract.py |
| v3 Skill contract | **Passed, 0 errors** | check_v3_skill_contract.py |
| Markdown links | **494 Markdown files checked** | check_markdown_links.py |
| Public inventory | **Generator write + check passed** | CardHeader route overrides are stored in generator source |

## Real-browser matrix

Each row exercised the new page with a real Chrome/Edge browser process and the live Blazor app. Every run recorded a JSON report and eight PNG captures under its named evidence directory.

| Browser | Runtime | Assertions | Runtime exceptions | Failed network responses |
| --- | --- | ---: | ---: | ---: |
| Chrome | WebAssembly | **18/18** | 0 | 0 |
| Edge | WebAssembly | **18/18** | 0 | 0 |
| Chrome | Production-published InteractiveServer | **18/18** | 0 | 0 |
| Edge | Production-published InteractiveServer | **18/18** | 0 | 0 |
| Chrome | Production-published InteractiveAuto main route | **18/18** | 0 | 0 |
| **Total** | **5 combinations** | **90/90** | **0** | **0** |

The browser checks cover:
- Static Card group semantics and accessible name in the accessibility tree.
- Named native child Button role/name; CardHeader itself has no role or tab stop.
- Contextual action visibility at rest, parent hover and focus-within.
- Actual click callback and keyboard Tab/Enter/Space activation.
- Persian RTL logical placement of Image and Action.
- 320px layout without page-level horizontal overflow.
- Mobile/touch input emulation leaves the action operable.
- Chromium forced-colors and reduced-motion media emulation.
- No unhandled page/runtime errors and no unexpected failed network requests.

Report and screenshot directories:
- issue-512-Chrome-WebAssembly/
- issue-512-Edge-WebAssembly/
- issue-512-Chrome-InteractiveServer/
- issue-512-Edge-InteractiveServer/
- issue-512-InteractiveAuto/ (Chrome, production-published main route)

## Delegated AI review

The source/API review found no product-code correction necessary. The main route uses InteractiveAuto; the same content is reused by the dedicated InteractiveServer probe. Four Chrome/Edge WebAssembly/Server runs (72/72) and a separate production-published InteractiveAuto main-route run (18/18) passed after the change. The main route callback, keyboard activation and accessibility tree were verified on the published host. The reviewed composition boundary matches the parent Card contract: use a static/composite Card group when Action contains an independent interactive control.

## Residual limitations — not claimed as accepted

- The Penpot page is an AI-authored engineering proposal; Roboto is a temporary preview font because Segoe UI was unavailable. No independent human designer sign-off or pixel-diff parity approval is claimed.
- Forced-colors and reduced-motion checks use Chromium CDP emulation, not native Windows Contrast Themes or host OS certification.
- Touch availability was exercised in Chromium mobile/touch-input emulation. This is not a physical touch-device test and does not claim a specific primary-pointer media-query value.
- No spoken Narrator, NVDA or VoiceOver session is claimed.
- Hosted exact-head CI must be verified against the final task-branch commit before merge.
