# Slider native accessibility and Fluent visual review checkpoint

Date: 2026-11-30
Repository: `vrassouli/Bluent`
Implementation source head tested: `ea4184ea8328c9cd61732c6047677af215651082`
Task branch: `v3/issue-442-slider` → `bluent-v3`
Published test route: `http://127.0.0.1:53342/compatibility/sliders-server`

This evidence supplements the dedicated 104/104 Chrome/Edge × WebAssembly/production-published InteractiveServer Slider matrix. It does not change product source code or claim independent human sign-off.

## 1. Native Windows Contrast Themes

Environment: Windows 11 Pro, build 28000; Microsoft Edge; the published Bluent InteractiveServer route above. The system High Contrast mode was enabled using the native Windows `SystemParametersInfoW(SPI_SETHIGHCONTRAST)` API, with `High Contrast Black` and then `High Contrast White`; the enabled state was read back from Windows after each change. This was native OS Contrast Themes, not CSS `forced-colors` emulation.

Both screenshots were captured while the named system theme was active:

- `BLUENT-SLIDER-NATIVE-HC-BLACK-2026-11-30.png`
- `BLUENT-SLIDER-NATIVE-HC-WHITE-2026-11-30.png`

Visual inspection: track, selected segment, thumb and keyboard-focus state remained distinguishable in both palettes. The disabled control remained visually distinct from enabled controls. This is a native visual check of this published page; it is not a complete contrast-ratio certification across all system colors, browsers, states or controls.

The machine's initial High Contrast state was OFF (stored scheme `High Contrast Black`). After capture, High Contrast was restored to OFF and read back as OFF (`dwFlags=126`).

## 2. Native Narrator speech

Windows Narrator was started and its Speech Recap was inspected via the native UI Automation tree. The following utterances were observed in the actual Speech Recap while interacting with the published Slider page:

| Action / target | Narrator Speech Recap |
| --- | --- |
| Focus Volume | `Volume, slider at 62 percent` |
| ArrowRight on Volume | `63 percent` (rendered value changed from 62 to 63) |
| Home on Volume | `0 percent` |
| End on Volume | `100 percent` |
| Focus vertical Zoom | `Zoom, slider at 100` |
| ArrowDown on vertical Zoom | `95` (vertical value decreased) |
| Focus disabled Locked setting | `Locked setting, slider at 35, disabled` |
| ArrowRight on disabled Locked setting | no value change |
| Focus Audio balance | `Audio balance, slider at 0` |

Native UI Automation exposed the controls as Slider controls with their names, values and disabled state. The Audio balance helper sentence is visibly present in the DOM and linked through `aria-describedby="balance-help"`, but the Edge UI Automation `HelpText` property was empty and Narrator's Speech Recap did not announce that description, including after increasing Narrator's context verbosity and reading the focused item. This is retained as a historical observation only. The run did not capture UIA FullDescription (30159), which is the property mapped from aria-describedby, so the empty HelpText value cannot establish a failed aria-describedby mapping. See the 2026-12-21 reassessment in Section 8.

Narrator was exercised on this Windows host only. NVDA and VoiceOver were not run. The evidence establishes a real Narrator speech path for core name/value/state/keyboard behavior, not full screen-reader certification.

## 3. Pinned Fluent 3.1.3 visual comparison

The comparison uses the exact upstream packages:

- `@fluentui/web-components@3.1.3`
- `@fluentui/tokens@1.0.0-alpha.24`, `webLightTheme`

The official package was installed in an isolated temporary Vite fixture. The Bluent side used the published InteractiveServer Slider route. Both were captured in Microsoft Edge at `1026×740`, device scale factor `1`, Light theme, value `62`, with continuous pointer mode. The fixture aligns the content, card size, typography, label and value placement to the first Bluent sample; no Fluent package styles or Bluent product tokens were modified to tune the comparison.

Artifacts:

- `BLUENT-SLIDER-FLUENT-313-ALIGNED-2026-11-30.png`
- `BLUENT-SLIDER-LOCAL-ALIGNED-2026-11-30.png`
- `BLUENT-SLIDER-FLUENT-313-CARD-DIFF-2026-11-30.png`
- `BLUENT-SLIDER-FLUENT-313-DIFF-2026-11-30.json`

Pixel comparison (RGB, same coordinates and crop):

| Region | Crop | Pixels | Identical RGB | Changed by more than 8/channel | Mean absolute channel error |
| --- | --- | ---: | ---: | ---: | ---: |
| Full control card | `204,202` · `602×100` | 60,200 | 89.66% | 10.14% | 11.679 |
| Track + thumb region | `285,210` · `460×40` | 18,400 | 78.77% | 21.11% | 30.937 |

The differences concentrate around the track/thumb rendering and product styling. Fluent's slider host retains its upstream `32px` minimum height; Bluent's thumb is `20px`. The result is a quantified comparison, not pixel parity, a WCAG result, or a declaration that Bluent should copy Fluent's exact colors. Bluent's documented distinct visual identity remains intentional.

## 4. Design review and independent acceptance

Authoritative editable design source:

- Penpot file `Bluent v3 Design System`: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page `65 · Slider · Fluent design decision & contract`: `8067d431-800c-8049-8009-0528027ab60a`
- Slider board: `8067d431-800c-8049-8009-052802a74cad`

At this checkpoint the board still showed REVIEW DRAFT with a DELEGATED REVIEW / SIGN-OFF PENDING chip. After the maintainer explicitly delegated final project review to the owner and ChatGPT, the task-scoped design/API review was completed and the board was updated to AI REVIEWED / TASK ACCEPTED. The final export was visually inspected. This is delegated AI review for #442, not independent third-party certification.

The initial checkpoint recorded external review requests before the maintainer clarified that the project is operated by the owner and ChatGPT. No external reviewer role is required for this delegated workflow. A final technical self-review was recorded on PR #577, then the PR was squash-merged into bluent-v3 as 0df020e526c8d16373f0bb6c72da03cc6c7febfd; Issue #442 was closed as Done.

## 5. Remaining acceptance boundaries

- The Audio balance `aria-describedby` text is present in DOM/Chromium AX. The older Windows probe checked UIA HelpText rather than FullDescription (30159), so it did not measure the mapped property; Narrator’s automatic Speech Recap omission alone is inconclusive. Repeat the test against FullDescription and the on-demand Narrator description interaction.
- NVDA and VoiceOver were not tested.
- Independent human review/approval of the Penpot board and visual differences is pending.
- The pixel diff measures differences; it does not certify parity.
- RangeSlider (#443), global token/foundation acceptance (#418), and the representative-only Component Lab Slider pilot remain separate scopes.

No merge, release, stable package publication, `Dev`/`main` change or 2.x asset change was performed in this checkpoint.

## 6. Updated design and source verification — 2026-11-30

The Penpot board export was rechecked after replacing the existing text nodes with new, styled text shapes (the connected Penpot Text.characters field is read-only). The exported board visibly reflects the implemented custom DOM, source-backed API, supported states, and pointer-target dimensions. The final exported board image visibly carries AI REVIEWED / TASK ACCEPTED, recording the delegated task-specific review; it is not represented as independent third-party certification.

The updated source browser matrix is 104/104 (26 checks in each of Chrome/Edge × WebAssembly/production-published InteractiveServer). It includes the 32px Medium / 24px Small pointer-target checks and the Audio balance description in the Chromium accessibility tree. Release full-solution build: 0 warnings / 0 errors; full solution tests: 326/326.

The native Edge/Narrator description result remains insufficiently measured because UIA FullDescription was not captured; NVDA/VoiceOver remain untested. See Section 8 before classifying this as a defect.
## 7. Final delegated review and merge — 2026-11-30

At the maintainer's explicit direction, the project owner and ChatGPT completed the technical and design review without an external reviewer dependency. The final technical self-review was recorded on PR #577. All 13/13 exact-head GitHub Actions workflows passed on 7530eda2e1708fc9c311fd09803bd3381441dabb; the compatibility browser matrix completed 30/30 jobs. PR #577 was squash-merged into bluent-v3 as 0df020e526c8d16373f0bb6c72da03cc6c7febfd. Issue #442 is closed as completed and Project #5 status is Done.

Penpot page 65 / board 8067d431-800c-8049-8009-052802a74cad now visibly displays AI REVIEWED / TASK ACCEPTED. The implementation remains unreleased until the wider Bluent v3 release process.

Known evidence limits: the older native test observed no automatic Narrator announcement and inspected HelpText only; FullDescription (30159) and the on-demand description interaction were not tested. NVDA/VoiceOver are untested; Fluent pixel-diff evidence is not parity or WCAG certification. RangeSlider #443 and global #418/#421/#425 work remain separate.

## 8. `aria-describedby` standards and UI Automation mapping review — 2026-12-21

The remaining Audio balance finding was rechecked against current W3C description computation and UIA mapping documents.

- `Slider.razor` places `aria-describedby="@AccessibleDescribedBy"` on the focusable `[role="slider"]` thumb. The parameter forwards the consumer IDREF without rewriting it.
- `probe_v3_slider.mjs` verifies the DOM IDREF (`balance-help`) and checks `Accessibility.getFullAXTree` for the description. This assertion is included in the retained 104/104 Chrome/Edge × WebAssembly/production InteractiveServer matrix; Chromium AX exposes “Negative values move audio left”.
- [WAI-ARIA 1.2 Recommendation](https://www.w3.org/TR/wai-aria-1.2/) defines the IDREF relationship. The current [AccName 1.2 Working Draft, 16 December 2026](https://www.w3.org/TR/2026/WD-accname-1.2-20261216/) lists `aria-describedby` first in accessible-description computation; it remains a draft, not a Recommendation.
- [Core-AAM 1.2 Candidate Recommendation Draft, 16 December 2026](https://www.w3.org/TR/2026/CRD-core-aam-1.2-20261216/) maps `aria-describedby` to UIA `FullDescription`. Microsoft's [UIA property identifiers](https://learn.microsoft.com/en-us/windows/win32/winauto/uiauto-automation-element-propids) distinguish `UIA_FullDescriptionPropertyId` 30159 from `UIA_HelpTextPropertyId` 30013.
- [WAI-ARIA APG names/descriptions guidance](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/) notes that some screen readers do not announce descriptions automatically and instead signal that one is available. [WCAG technique ARIA1](https://www.w3.org/WAI/WCAG21/Techniques/aria/ARIA1) describes the programmatic IDREF association.

**Reassessment:** the older Windows evidence records empty `HelpText` and no helper in automatic Narrator Speech Recap, but it does not capture `FullDescription` (30159) or demonstrate a Narrator command to read the description. An empty HelpText is not evidence that an `aria-describedby` mapping failed. The native observation is unresolved / insufficiently measured, not a confirmed Edge/UIA/AT defect. Do not add a component workaround from this evidence.

**Required follow-up on the approved Windows test environment:** record UIA `Name`, `Value`, `FullDescription` (30159), `HelpText` (30013, diagnostic only), and the actual `aria-describedby` target; then test both automatic Narrator announcement and the interaction used to read an available description. Record Windows/Edge/Narrator versions and exact user interaction. NVDA and VoiceOver remain untested.
