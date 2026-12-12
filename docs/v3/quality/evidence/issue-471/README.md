# Issue #471 — MessageBar evidence log

## Task identity and boundaries

- Issue: https://github.com/vrassouli/Bluent/issues/471
- Branch: v3/issue-471-messagebar
- Base: bluent-v3
- Initial task checkpoint (2026-12-11): GitHub Project #5 Status was In progress. Final status is recorded below as Done after PR #622 merged.
- No changes are made to Dev/main/stable/2.x. No package, release or production deployment is authorized.

## Design

- Penpot was not connected; the approved Figma fallback was used in the owned Bluent v3 Design System file.
- Figma file: https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc
- Existing page 0:1, “00 · Foundation research (#417)”, used because the Starter plan limits pages to three.
- Component Set 348:426; 20 Intent × Theme × Layout variants.
- Boards: 348:192 (anatomy/API), 348:290 (variants/responsive), 348:358 (accessibility/behavior).
- Saved version: 2431754807370820978.
- The initial component grid and anatomy board were visually inspected. This is a technical proposal, not independent human design approval or pixel-diff certification.

## Local validation

| Command | Result |
| --- | --- |
| npm ci --prefix src/Bluent.UI --no-audit --no-fund | Completed |
| npm run build:scss --prefix src/Bluent.UI | Passed; upstream Sass/Bootstrap deprecation warnings only |
| dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~MessageBarRenderSemanticsTests | **10/10 passed** |
| dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror | **0 warnings / 0 errors** |
| dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror | **0 warnings / 0 errors** |
| dotnet test Bluent.sln --configuration Release --no-build --no-restore | **554/554 passed, 0 failed, 0 skipped** |
| dotnet pack src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror | Passed; Bluent.UI.1.0.0.nupkg inspected (54 entries, README, assembly, static web assets, and fa-IR/Bluent.UI.resources.dll; bundled CSS contains bui-message-bar). Not published. |
| python scripts/quality/test_v3_compiled_contract.py -v | **20/20 passed**; the reviewed snapshot adds only MessageBar.DismissButtonLabel (825 → 826 declared component properties). |
| dotnet restore Bluent.sln; dotnet build Bluent.sln --configuration Release --no-restore -warnaserror | **0 warnings / 0 errors**. Restore refreshed stale local assets to the existing Bluent.UI.Demo.SSR project reference 10.0.16; no source dependency change or NU1903 suppression was required. |

## InteractiveServer browser evidence

The actual shared MessageBars showcase was rendered by a temporary QA-only probe route at /compatibility/message-bars-server, using the real MessageBars.razor page and InteractiveServer render mode.

Verified in the dedicated Chrome browser:
- The five intent types render with their intended role: Default/Information/Success are status; Warning/Danger are alert.
- Hide message removes the controlled success message, and Show message reopens it.
- The named close button (Dismiss saved message) dismisses the controlled message.
- OnDismiss invokes the parent callback, which changes the parent Dismissed value and removes the message; the parent confirmation appears.
- At viewport **390 × 844**, the page's visible elements stayed within the viewport bounds (zero horizontal overflow offenders); multiline Warning and Danger messages wrapped.

The ordinary WebAssembly demo expects deployment base path /Bluent/; opening it at the root path in the local test host produces unrelated _framework/service-worker path failures. That failed root-path attempt is not treated as component evidence. Edge-specific browser execution and focus parity, plus browser forced-colors review, remain pending.

Browser diagnostics after reload contained one 404 for an unidentified host resource; no blanket “zero console errors” claim is made. The SSR probe is a temporary QA route, not a consumer navigation item.

## Functional renderer coverage

The focused MessageBar tests exercise:
- Default polite live-region semantics and decorative icon ownership.
- Warning/Danger assertive role vs Default/Information/Success polite role.
- Actions and dismiss control outside the live region.
- Caller-provided accessible close-button name.
- External Dismissed transitions in both directions.
- Local dismissal stability when the parent re-renders the same input.
- Existing OnDismiss override precedence and DismissedChanged behavior.

HtmlRenderer is not browser, keyboard, layout, native OS contrast or spoken screen-reader evidence.

## Remaining acceptance evidence

- Edge-specific keyboard/focus parity and cross-browser parity remain pending.
- RTL browser verification: Chrome InteractiveServer with inherited dir=rtl at 320 × 780; all status/alert regions retained correct roles and visible content stayed within the viewport (zero horizontal overflow offenders).
- Chrome InteractiveServer keyboard verification at 1440 × 1200: Tab moved focus in order Show message → Hide message → Dismiss; each focused button showed a visible focus ring. Enter activated Dismiss and the parent OnDismiss callback removed the message. Immediately after removal, the browser cleared the visible focus indicator rather than restoring focus to a nearby control; the next Tab moved to the next logical control (Reset override example). No custom focus-stealing code is added. Edge keyboard parity remains pending.
- Light/Dark and browser forced-colors review.
- Native Windows Contrast Themes, if available.
- Spoken Narrator/NVDA/VoiceOver evidence, if available.
- Final Figma-to-source parity review and acceptance decision.
- Exact-head GitHub Actions workflows and PR review/acceptance.

Never mark the issue Review/Done or claim 100% coverage until the remaining evidence and required PR review/merge gates are complete.


## 2026-12-11 CLR baseline and localization follow-up

- Focused MessageBar renderer tests now pass **10/10**, including the Persian fa-IR localized dismiss-name fallback, the English default and caller override.
- The compiled Release metadata candidate was structurally compared with the canonical CLR snapshot before update. Exactly one delta: MessageBar adds the optional Blazor Parameter DismissButtonLabel (String, getter/setter); all other 139 component entries, all eight shared base contracts, types, methods, constructors and events remain unchanged. The declared property total is now **826** (previously 825); methods remain 201.
- The canonical snapshot now pins this exact additive delta. The compiled CLR regression suite passes **20/20** and the compiled inventory checker reports **140 types / 826 properties / 23 inherited-base properties**.
- Embedded resources: English “Dismiss message”; Persian “بستن پیام”. DismissButtonLabel is now a nullable optional override rather than a required consumer localization value.


## 2026-12-11 Chrome keyboard/focus verification and hosted CI review

- A temporary local-only InteractiveServer QA route rendered the actual shared MessageBars showcase. The route was removed after testing and is not part of the task branch.
- At 1440 × 1200, Chrome Tab order was Show message → Hide message → dismiss button (OnDismiss example); a visible focus ring appeared on each focused button.
- Enter activated the dismiss button; the parent OnDismiss callback removed the message and displayed its confirmation. Immediately after removing the active button, Chrome exposed no visible focus ring on the next element. Pressing Tab moved focus to the next logical button, Reset override example. The component does not add programmatic focus management or move focus automatically.
- This confirms native keyboard activation and sequential focus progression in Chrome/InteractiveServer. It does not certify screen-reader speech, Edge focus parity, native Windows contrast, or focus restoration by an application-specific parent.
- Hosted PR #622 on head 5b6b2efe: Release build/tests/five-package validation passed; token contract, compiled CLR export baseline, public census, docs/skills, component lab, Dialog after rerun, Popover after rerun, DropdownSelect and most browser-family cells passed. At the latest exact-head check, Label Info/Chrome/en-US passed after retry. Edge/WASM retained 51/51 passing assertions but failed only during PowerShell browser-cleanup (ETIMEDOUT). SelectField/Chrome/Server de-DE and fa-IR timed out waiting for a SelectField browser condition; these belong to the separate #437 component scope. The WebKit/macOS InteractiveServer D2-D5 job was canceled before executing steps, including on its retry. These are not MessageBar functional assertions, but remain PR-level CI gates and are not waived.

## 2026-12-11 Chrome and Edge InteractiveServer parity follow-up

- A temporary QA-only SSR route rendered the actual shared `MessageBars.razor` page in a production-published Bluent.UI.Demo.SSR host using InteractiveServer. The temporary route and browser script were removed after validation; a final Release publish after removal passed.
- Chrome 158.0.8127.108: **11/11 assertions passed**. Edge 158.0.4370.61: **11/11 assertions passed**.
- Both browsers verified: Default/Information/Success `role=status`; Warning/Danger `role=alert`; accessible names on dismiss controls; Actions outside each live-region body; controlled Hide/Show; parent-owned OnDismiss; sequential keyboard-generated Tab to Hide and Dismiss with a visible 2px focus ring; RTL at 320x780 without horizontal overflow; distinct Light/Dark warning surfaces; and CSS Forced Colors emulation using system surface/text colors with a visible border.
- Keyboard events were generated through the browser DevTools Protocol, not physical hardware. Forced Colors used browser emulation, not a native Windows Contrast Theme session. No Narrator/NVDA/VoiceOver spoken-output or independent Figma parity approval is claimed. Existing Chrome Enter-activation/focus-after-removal findings remain separately recorded above.
- Hosted CI on head `452f0f6b3ac9dcf40ec68947d45dd90674440a1f` was running/queued when this evidence was recorded; see PR #622 for the live check state.

## 2026-12-11 hosted CI follow-up — commit `210e9e9b`

The following hosted workflows completed successfully on the task branch head `210e9e9b7c1dbacad57928e40da9e4444a3e929d`:

- Baseline Quality Gate: pass (Release build/tests/five-package validation and evidence policy/source-doc checks).
- Public Component Census / compiled CLR export baseline: pass.
- Documentation Contract: pass.
- Skill Routing Contract: pass.
- Token Contract: pass.
- Local Package Boundary: pass.
- Component Lab Pilot: **4/4** Chrome/Edge × WebAssembly/InteractiveServer cells passed.
- Firefox Portal Lab: pass (InteractiveServer D2-D5).
- WebKit Portal Lab: pass (macOS InteractiveServer D2-D5).

The separate DropdownSelect/Popover browser workflow was still queued at the time of this record. A manual `workflow_dispatch` of the full compatibility matrix was queued for this SHA, but it does not replace the required pull-request event check. That run superseded/cancelled the automatic PR-event attempt through the workflow's same-branch concurrency group. A subsequent PR synchronization is required to produce the exact-head PR check; see PR #622 for the current run.

The Firefox and WebKit workflows' concurrency groups were corrected in this task branch to include `${{ github.event.pull_request.number || github.ref }}`, preventing unrelated PRs from cancelling each other's portal evidence. This change is infrastructure-only and does not change product behavior.
## 2026-12-11 Native Windows Contrast Themes — High Contrast Black

- Windows 11 Pro build 28000, native High Contrast Black, Microsoft Edge desktop, production-published InteractiveServer route `/compatibility/message-bars-native-highcontrast`.
- **9/9 assertions passed**. All ten actual showcase MessageBars retained their expected `role=status` / `role=alert`, `aria-atomic`, decorative icon and sibling live-region boundaries. Four native dismiss buttons exposed the localized accessible name `Dismiss message`.
- Edge reported native `(forced-colors: active)` and `(prefers-contrast: more)`. All intents resolved to system Canvas `rgb(32,32,32)`, CanvasText `rgb(255,255,255)`, visible 1px system borders; body/icon text mapped to CanvasText and `forced-color-adjust:auto`.
- Chromium accessibility tree: 4 alert nodes, 7 status nodes and 4 named dismiss buttons. Native High Contrast focus ring: 2px solid system `Highlight`.
- Responsive viewport 320px: no horizontal overflow/clipping in LTR or RTL. No runtime, console or HTTP errors.
- Original Windows accessibility settings were restored and verified after the test. Screenshot: `windows-edge-native-hc-black.png`; structured report: `windows-edge-native-hc-black-report.json`.
- High Contrast White was not verified on this host and is not claimed. No spoken NVDA/Narrator/VoiceOver transcript or WCAG contrast certification is claimed.
## Combined validation after syncing the latest v3 base (2026-12-11)

- Release solution build: **0 warnings / 0 errors**; full solution tests: **567/567 passed, 0 failed, 0 skipped** (Accordion #469 + MessageBar #471).
- Compiled CLR contract regression: **21/21**; additive API ledger regression: **8/8**; canonical combined inventory: 140 types / 827 properties / 201 methods.
- Documentation contract: 0 findings; Skills contract: 0 errors; Markdown links: 373 files, 0 broken.
- Local Chrome/Edge InteractiveServer MessageBar parity: 11/11 each; native Windows High Contrast Black: 9/9. High Contrast White and spoken screen-reader output are not claimed.
- Historical entries above record the task-branch snapshot before syncing Accordion #469; the combined snapshot now includes its independent HeadingLevel addition alongside MessageBar.DismissButtonLabel.
## 2026-12-11 Popover cold-start retry validation

- Exact-head PR workflow `48851855368` initially recorded the adjacent `Real Popover / Chrome / Server` job as `0/0`, `Timeout CDP port`. The failure artifact confirms that no product assertion ran; Chrome did not create its DevToolsActivePort within the old 32-second cold-start window.
- The shared `scripts/quality/probe_v3_popover_runtime.mjs` now allows 90 seconds for Chrome/Edge DevTools startup and includes bounded browser stderr tail in the timeout diagnostic. No Popover product behavior was changed.
- Re-ran the complete official Popover runtime probe locally against production-published InteractiveServer: **Chrome 93/93 passed; Edge 93/93 passed**, zero failures. Coverage includes 12 placements, Escape/focus restoration, ARIA and AX-tree, dynamic manual Show/Close, stacked surfaces, reduced motion/RTL, and Calendar callback lifecycle.
- The startup-harness fix was committed as `0cb77e625e08c36d22e59fb1ff61e5fb1f5b4444`; exact-head hosted CI passed and PR #622 was squash-merged into `bluent-v3` as `4b28922728c138b7129d84ab16e55c70c7e8819a`.
## Final acceptance and integration — 2026-12-11

- PR #622 was marked Ready for review after delegated implementation/design parity review. Exact-head hosted CI passed on `0cb77e625e08c36d22e59fb1ff61e5fb1f5b4444` with no failed or pending checks: Real Compatibility Browsers **34/34**, Popover/DropdownSelect interaction **9/9**, Component Lab **4/4**, plus baseline Release build/tests, Firefox, WebKit, package boundary, API census, docs, Skills, token and Button Runtime contracts.
- [PR #622](https://github.com/vrassouli/Bluent/pull/622) was squash-merged into `bluent-v3` on 2026-12-11. Merge commit: `4b28922728c138b7129d84ab16e55c70c7e8819a`. Reviewed source head: `0cb77e625e08c36d22e59fb1ff61e5fb1f5b4444`.
- Issue #471 is closed as completed. GitHub Project #5 Status is verified as **Done**. Epic #416 completion checklist and project handoff were updated.
- Component remains unreleased v3. No stable Dev/main/2.x branch, NuGet publication, stable release or deployment changed.
