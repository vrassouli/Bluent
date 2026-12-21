# Fluent 2 parity audit — first 18 Bluent v3 Component Lab families

> **Current audit record — 2026-12-21.** Replaces the 2026-10-19 planning snapshot. This is an evidence-led retrospective, not blanket Fluent 2 conformance, WCAG certification, stable NuGet API approval, or release approval.

> **Delegated audit review:** [Issue #552 acceptance review](reviews/issue-552.md). The audit inventory is complete for 18/18 families; 5 are verified within bounded scope, 13 retain explicitly assigned evidence/approval gaps, 0 confirmed source defects were found, and 0/18 have blanket Fluent parity approval. The review accepts the audit deliverable, not those residual family gaps as passes.

- Tracking: [Issue #552](https://github.com/vrassouli/Bluent/issues/552) · Epic [#416](https://github.com/vrassouli/Bluent/issues/416).
- Baseline: **bluent-v3** at **abd09f819d5991fa8a9610429ec9289025529421**; task branch: **v3/issue-552-fluent-parity-audit-rebuild**.
- Product lifecycle: **18/18** child issues are closed / Project #5 Done. This does **not** make the audit complete.
- Disposition: **5** verified within accepted scope; **13** implemented but missing evidence/approval dimensions; **0** confirmed source implementation gaps.
- **0/18** have blanket Fluent parity approval. Scoped acceptance is not exhaustive pixel identity or universal platform accessibility.

## Method and status semantics

The machine-readable source of truth is [FLUENT-PARITY-RETRO-AUDIT.json](FLUENT-PARITY-RETRO-AUDIT.json). Each family records Issue/merged PR, implementation/API, pinned upstream relationship or no-counterpart rationale, design state, accessibility/keyboard, RTL, demo/tests, evidence, remaining gaps and next action.

Keep three independent facts separate: (1) product delivery (child Issue Done and PR merged); (2) design decision (task-scoped Penpot status); and (3) parity evidence (implementation crosswalk plus runtime/accessibility proof). Issue closure or green CI alone is not Fluent parity.

### Upstream baseline

- [Fluent 2 Design](https://fluent2.microsoft.design/), [design tokens](https://fluent2.microsoft.design/design-tokens), [accessibility](https://fluent2.microsoft.design/accessibility).
- [Fluent Web Components Storybook](https://storybooks.fluentui.dev/web-components/), pinned to **@fluentui/web-components@3.1.3**; icons use **@fluentui/svg-icons@1.1.344**.
- Fluent React v9 is a secondary fallback only when a comparable Web Component does not exist. Mark it as React fallback; do not infer identical DOM/API/behavior.
- For Bluent-specific controls (OTP, dual-thumb RangeSlider, etc.), record intentional extension and reused Fluent patterns. Do not invent a Fluent counterpart.
- Browser AX/DOM, screenshots and CI are not native screen-reader speech. Native OS contrast, Narrator/NVDA/VoiceOver, render modes and visual comparison are separate evidence types.

## Executive disposition

| Disposition | Families | Count |
|---|---|---:|
| Verified within accepted scope | Button, SelectField, DateField, TimeField, FileSelect | 5 |
| Implemented; evidence/approval gap | Icon, Label, Link, TextField, NumericField, Checkbox, Switch, RadioGroup, MaskedField, OtpField, Slider, RangeSlider, Badge | 13 |
| Confirmed implementation gap | None found | 0 |

No new product Issue was created: this pass did not establish an untracked reproducible source defect that warrants a component task. Foundation checkpoint: #418 was completed through PR [#575](https://github.com/vrassouli/Bluent/pull/575), merged on 2026-11-29. It delivers D1–D5 contracts and the opt-in semantic token bridge under `[data-bui-v3-tokens]`; it does not automatically migrate every component. Issue [#424](https://github.com/vrassouli/Bluent/issues/424) owns the broader v2.x → v3 consumer migration path. The current component-level alias usage is recorded per family below.

## 18-family status matrix

| Family | Issue / merged PR | Fluent relationship | Penpot state | Disposition |
|---|---|---|---|---|
| Button | [#428](https://github.com/vrassouli/Bluent/issues/428) / #554 | fluent-button — direct semantic counterpart; Bluent API/composition is not DOM-identical. | Maintainer accepted scoped design; Penpot pages 9,19–25,38; page 46 keyboard contract. | **Verified within accepted scope** |
| Icon | [#429](https://github.com/vrassouli/Bluent/issues/429) / #558 | No generic fluent-icon element in pinned Web Components package; compare glyph asset catalogue, not component API. | Penpot page 47 three boards DESIGN APPROVED; Fluent asset comparison scoped. | **Implemented; evidence/approval gap** |
| Label | [#430](https://github.com/vrassouli/Bluent/issues/430) / #560 | Fluent 2 Field/Label pattern; no assumed one-to-one Blazor API. | Penpot pages 48–49 are AI REVIEWED · V3 PROPOSAL following source-backed review against PR #560 on 2026-12-21. #418 D1 primary/disabled text aliases are merged; the Label-only required-marker role remains outside the public bridge. Native OS/AT remains unverified. | **Implemented; evidence/approval gap** |
| Link | [#431](https://github.com/vrassouli/Bluent/issues/431) / #561 | Fluent 2 Link guidance/native-anchor pattern; API/DOM are Bluent-specific. | Penpot page 50 and its anatomy/state boards are AI REVIEWED · V3 PROPOSAL after review against PR #561. #418 D2 Link foreground aliases and D3 focus host contract are merged in the opt-in bridge; the Link stylesheet still consumes legacy Fluent variables pending any separate #424 consumer migration. Native OS/AT remains unverified. | **Implemented; evidence/approval gap** |
| TextField | [#432](https://github.com/vrassouli/Bluent/issues/432) / #562 | Direct fluent-text-field counterpart; Bluent adds InputBase/EditContext semantics. | The 28-state matrix and task-specific #432 design/API decisions were accepted by delegated review on 2026-11-14. Pages 17–20 and the auxiliary placeholder/contrast studies retain DRAFT visual-board labels; those labels are not a pending core #432 design decision. #418 now provides the opt-in placeholder alias; TextField still uses the pinned Fluent source variable directly, with consumer migration tracked separately by #424. | **Implemented; evidence/approval gap** |
| NumericField | [#433](https://github.com/vrassouli/Bluent/issues/433) / #563 | Related Fluent Number Field/WAI-ARIA spinbutton; Blazor InputBase contract differs. | Six engineering baseline boards accepted; the separate NumericField theme/contrast board remains DRAFT. #418 D1–D5 opt-in foundation contracts have since merged; this family-specific study is not an open #418 dependency. | **Implemented; evidence/approval gap** |
| Checkbox | [#434](https://github.com/vrassouli/Bluent/issues/434) / #564 | Direct fluent-checkbox semantic counterpart; Bluent retains native input/validation details. | Penpot pages 56–57 DESIGN DECIDED 2026-11-17 for #434 only. | **Implemented; evidence/approval gap** |
| Switch | [#435](https://github.com/vrassouli/Bluent/issues/435) / #565 | Direct fluent-switch pattern; API not identical. | Penpot page 58 and all three boards were AI REVIEWED on 2026-12-21 and are labelled AI REVIEWED · V3 PROPOSAL. #418 opt-in foundation contracts are merged; this does not claim Switch-specific alias adoption or human sign-off. | **Implemented; evidence/approval gap** |
| RadioGroup | [#436](https://github.com/vrassouli/Bluent/issues/436) / #566 | Related fluent-radio-group/fluent-radio group-option pattern. | Penpot page 59 and all three boards are AI REVIEWED following delegated review on 2026-11-19; this is task-scoped AI review, not human sign-off. | **Implemented; evidence/approval gap** |
| SelectField | [#437](https://github.com/vrassouli/Bluent/issues/437) / #568 | Direct fluent-select pattern; native browser popup/keyboard intentionally retained. | Penpot page 60 has three boards DESIGN APPROVED 2026-11-20. | **Verified within accepted scope** |
| DateField | [#438](https://github.com/vrassouli/Bluent/issues/438) / #569 | Pattern-level Fluent Field/Input/Calendar guidance; no one-to-one DateField custom element. | Penpot page 61 boards DESIGN APPROVED. | **Verified within accepted scope** |
| TimeField | [#439](https://github.com/vrassouli/Bluent/issues/439) / #570 | Pattern-level Field/TextField guidance; not a Fluent TimePicker clone. | Penpot page 62 boards AI REVIEWED and task accepted. | **Verified within accepted scope** |
| MaskedField | [#440](https://github.com/vrassouli/Bluent/issues/440) / #571 | TextField pattern-level extension; upstream Input is behavior/style reference only. | Penpot page 63 boards AI REVIEWED. | **Implemented; evidence/approval gap** |
| OtpField | [#441](https://github.com/vrassouli/Bluent/issues/441) / #572 | Deliberate Bluent extension; pinned Web Components has no OTP field; TextField primitives are the crosswalk. | Penpot page 64 boards AI REVIEWED. | **Implemented; evidence/approval gap** |
| Slider | [#442](https://github.com/vrassouli/Bluent/issues/442) / #577 | Direct fluent-slider / fluent-slider-label reference; no range-slider counterpart implied. | Penpot page 65 boards AI REVIEWED / TASK ACCEPTED; pinned Fluent 3.1.3 visual comparison. | **Implemented; evidence/approval gap** |
| RangeSlider | [#443](https://github.com/vrassouli/Bluent/issues/443) / #579, #580 | Deliberate Bluent two-thumb extension; pinned @fluentui/web-components@3.1.3 has no separate RangeSlider element. | Owner-delegated design/product acceptance recorded in RANGESLIDER-REVIEW-2026-11-30.md and editable boards. | **Implemented; evidence/approval gap** |
| FileSelect | [#444](https://github.com/vrassouli/Bluent/issues/444) / #581 | Native file input composition; no one-to-one FileSelect Web Component. Accept is browser chooser hint only. | Penpot page 66 has 3 editable boards; owner-delegated ACCEPT decision recorded. | **Verified within accepted scope** |
| Badge | [#445](https://github.com/vrassouli/Bluent/issues/445) / #582 | Direct fluent-badge pattern; keep Bluent appearance semantics/token dependency explicit. | Penpot page 67 and all three boards are AI REVIEWED · V3 PROPOSAL; the stale page title has been corrected on 2026-12-21. #418 merged its opt-in bridge but deliberately excludes a general Danger text foreground; Badge Danger remains a family-owned gap. | **Implemented; evidence/approval gap** |

## Family evidence and remaining work

### Button — Issue #428 / PR #554

- **Current source:** src/Bluent.UI/Components/ButtonComponent/Button.razor; src/Bluent.UI/Components/ButtonComponent/Button.razor.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/ButtonToggleSemanticsTests.cs; tests/RegexSampleGeneratorTest/ButtonGroupRenderSemanticsTests.cs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/Buttons.razor


- **Product implementation:** Merged; split/dropdown/toggle API and focus host-context behavior source-backed.
- **Fluent crosswalk:** fluent-button — direct semantic counterpart; Bluent API/composition is not DOM-identical.
- **Design / UX:** Maintainer accepted scoped design; Penpot pages 9,19–25,38; page 46 keyboard contract.
- **API:** API verified.
- **Accessibility / keyboard:** Browser keyboard/ARIA and native Windows Contrast Themes; Narrator UIA tree only, spoken output waived for task closure.
- **RTL:** Persian RTL and icon mirroring tested.
- **Demo:** Showcase, split/dropdown and host-context examples.
- **Tests / runtime:** 7/7 focus handoff; docs 22/22; Chromium 215/215 per browser; published Chrome/Edge Server/WASM 208/208.
- **Evidence:** [button.md](../components/button.md); [FLUENT2-BUTTON-COMPATIBILITY.md](FLUENT2-BUTTON-COMPATIBILITY.md)
- **Disposition:** **Verified within accepted scope**.
- **Remaining gaps:** No exhaustive pixel parity/global token approval; NVDA/VoiceOver/spoken Narrator not claimed.
- **Next action:** No duplicate implementation task; reopen only for a newly reproduced defect.

### Icon — Issue #429 / PR #558

- **Current source:** src/Bluent.UI/Components/IconComponent/Icon.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/IconRenderTests.cs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/Icons.razor


- **Product implementation:** Merged; typed IconDefinition, source/variant fallback and viewport styling verified.
- **Fluent crosswalk:** No generic fluent-icon element in pinned Web Components package; compare glyph asset catalogue, not component API.
- **Design / UX:** Penpot page 47 three boards DESIGN APPROVED; Fluent asset comparison scoped.
- **API:** API verified; only Regular/Filled; no generic Color or auto accessible name.
- **Accessibility / keyboard:** Consumer owns decorative/informative semantics; native OS/AT not certified.
- **RTL:** Contextual usage and mirroring browser-reviewed.
- **Demo:** Showcase and route evidence in PR.
- **Tests / runtime:** Catalogue/source regressions, Edge/WASM route JSON; 5,694 assets inventoried.
- **Evidence:** [icon.md](../components/icon.md); [BLUENT-ICON-EDGE-WASM.json](evidence/BLUENT-ICON-EDGE-WASM.json)
- **Disposition:** **Implemented; evidence/approval gap**.
- **Remaining gaps:** No exhaustive glyph pixel parity; native contrast/spoken AT not evidenced.
- **Next action:** Keep scoped decision; future asset diffs only; no new public variants without product decision.

### Label — Issue #430 / PR #560

- **Current source:** src/Bluent.UI/Components/LabelComponent/Label.razor; src/Bluent.UI/Components/LabelComponent/Label.razor.cs
- **Focused tests / probes / contract checks:** scripts/quality/check_v3_label_contract.py; scripts/quality/test_v3_label_contract.py; scripts/quality/probe_v3_label_runtime.mjs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/Labels.razor


- **Product implementation:** Merged; native label, required marker, localized Info action and shared Popover focus/ARIA lifecycle implemented.
- **Fluent crosswalk:** Fluent 2 Field/Label pattern; no assumed one-to-one Blazor API.
- **Design / UX:** Penpot pages 48–49 are AI REVIEWED · V3 PROPOSAL following source-backed review against PR #560 on 2026-12-21. #418 D1 primary/disabled text aliases are merged; the Label-only required-marker role remains outside the public bridge. Native OS/AT remains unverified.
- **API:** API verified.
- **Accessibility / keyboard:** Native label association and Popover Escape/focus restoration source-backed; native OS/spoken AT absent.
- **RTL:** RTL/logical spacing; fa-IR browser reports.
- **Demo:** Localized Info/help showcase.
- **Tests / runtime:** 10/10 Label contract; 38/38 Release tests; Chrome/Edge + fa-IR JSON retained.
- **Evidence:** [label.md](../components/label.md); [BLUENT-LABEL-CHROME.json](evidence/BLUENT-LABEL-CHROME.json); [BLUENT-LABEL-CHROME-FA-IR.json](evidence/BLUENT-LABEL-CHROME-FA-IR.json); [BLUENT-LABEL-EDGE.json](evidence/BLUENT-LABEL-EDGE.json); [BLUENT-LABEL-EDGE-FA-IR.json](evidence/BLUENT-LABEL-EDGE-FA-IR.json)
- **Disposition:** **Implemented; evidence/approval gap**.
- **Remaining gaps:** Label-only required-marker semantics are intentionally outside the #418 public token bridge; native Windows Contrast Themes and spoken screen-reader result are not claimed.
- **Next action:** Keep the AI-reviewed proposal record; add native contrast/spoken AT evidence or a scoped waiver. Do not reopen the completed #418 foundation for the Label-only marker role.

### Link — Issue #431 / PR #561

- **Current source:** src/Bluent.UI/Components/LinkComponent/Link.cs; src/Bluent.UI/Components/LinkComponent/LinkAppearance.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/LinkRenderSemanticsTests.cs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/Links.razor


- **Product implementation:** Merged; native anchor/action semantics, disabled navigation and attribute filtering source-backed.
- **Fluent crosswalk:** Fluent 2 Link guidance/native-anchor pattern; API/DOM are Bluent-specific.
- **Design / UX:** Penpot page 50 and its anatomy/state boards are AI REVIEWED · V3 PROPOSAL after review against PR #561. #418 D2 Link foreground aliases and D3 focus host contract are merged in the opt-in bridge; the Link stylesheet still consumes legacy Fluent variables pending any separate #424 consumer migration. Native OS/AT remains unverified.
- **API:** API verified; native anchor and attribute ownership.
- **Accessibility / keyboard:** Role/name/disabled plus pointer/Enter/Space browser-tested; native contrast/spoken AT not claimed.
- **RTL:** Persian RTL specimen.
- **Demo:** Enabled/disabled navigation/action demo.
- **Tests / runtime:** Four-cell browser report link-browser-matrix-20261109.json.
- **Evidence:** [link.md](../components/link.md); [link-browser-matrix-20261109.json](evidence/link-browser-matrix-20261109.json)
- **Disposition:** **Implemented; evidence/approval gap**.
- **Remaining gaps:** Link has not migrated its current legacy Fluent foreground variables to the #418 opt-in semantic Link aliases; #424 owns the broader migration path. Native Windows contrast and spoken AT are not evidenced.
- **Next action:** Retain the AI-reviewed proposal record; keep current runtime behavior stable unless a separate #424 consumer migration is undertaken, and add native contrast/spoken AT evidence or a scoped waiver. Do not report the already-merged #418 D2 aliases as unapproved.

### TextField — Issue #432 / PR #562

- **Current source:** src/Bluent.UI/Components/TextFieldComponent/TextField.razor; src/Bluent.UI/Components/TextFieldComponent/TextField.razor.cs; src/Bluent.UI/Components/TextFieldComponent/TextFieldValuePipeline.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/TextFieldValuePipelineTests.cs; scripts/quality/check_v3_textfield_contract.py; scripts/quality/test_v3_textfield_contract.py
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/TextFields.razor


- **Product implementation:** Merged; InputBase binding/validation, native input, shared field composition/attributes verified.
- **Fluent crosswalk:** Direct fluent-text-field counterpart; Bluent adds InputBase/EditContext semantics.
- **Design / UX:** The 28-state matrix and task-specific #432 design/API decisions were accepted by delegated review on 2026-11-14. Pages 17–20 and the auxiliary placeholder/contrast studies retain DRAFT visual-board labels; those labels are not a pending core #432 design decision. #418 now provides the opt-in placeholder alias; TextField still uses the pinned Fluent source variable directly, with consumer migration tracked separately by #424.
- **API:** API verified.
- **Accessibility / keyboard:** Browser keyboard/validation; native High Contrast and Persian keyboard evidence; no spoken AT.
- **RTL:** RTL host composition and native control direction checked.
- **Demo:** Outline/filled, validation, addon and RTL showcase.
- **Tests / runtime:** Chrome/Edge × WASM/Server JSONs and native Windows evidence retained.
- **Evidence:** [text-field.md](../components/text-field.md); [BLUENT-TEXTFIELD-CHROME-WASM.json](evidence/BLUENT-TEXTFIELD-CHROME-WASM.json); [BLUENT-TEXTFIELD-EDGE-INTERACTIVESERVER.json](evidence/BLUENT-TEXTFIELD-EDGE-INTERACTIVESERVER.json); [BLUENT-TEXTFIELD-WINDOWS-HIGH-CONTRAST.json](evidence/BLUENT-TEXTFIELD-WINDOWS-HIGH-CONTRAST.json); [BLUENT-TEXTFIELD-WINDOWS-PERSIAN-KEYBOARD.json](evidence/BLUENT-TEXTFIELD-WINDOWS-PERSIAN-KEYBOARD.json)
- **Disposition:** **Implemented; evidence/approval gap**.
- **Remaining gaps:** The accepted task design is not pixel-parity certification; auxiliary visual/contrast boards remain proposals. Filled consumer-host boundary contrast and spoken Narrator/NVDA/VoiceOver remain unverified. The #418 alias exists in the opt-in bridge but TextField has not migrated to it.
- **Next action:** Retain the delegated #432 design/API acceptance; keep auxiliary DRAFT contrast-study boards scoped as proposals. Verify Filled consumer-host boundary contrast and obtain spoken AT evidence or a scope waiver. Treat opt-in alias adoption as a separate #424 consumer migration, not an open #418 dependency.

### NumericField — Issue #433 / PR #563

- **Current source:** src/Bluent.UI/Components/NumericFieldComponent/NumericField.razor; src/Bluent.UI/Components/NumericFieldComponent/NumericField.razor.cs; src/Bluent.UI/Components/NumericFieldComponent/NumericFieldValuePipeline.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/NumericFieldValuePipelineTests.cs; scripts/quality/check_v3_numericfield_contract.py; scripts/quality/test_v3_numericfield_contract.py
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/NumericFields.razor


- **Product implementation:** Merged 2026-11-16; earlier edit/step/ARIA defects fixed; culture, bounds, caret and events source-backed.
- **Fluent crosswalk:** Related Fluent Number Field/WAI-ARIA spinbutton; Blazor InputBase contract differs.
- **Design / UX:** Six engineering baseline boards accepted; the separate NumericField theme/contrast board remains DRAFT. #418 D1–D5 opt-in foundation contracts have since merged; this family-specific study is not an open #418 dependency.
- **API:** API verified; Min/Max/Step, culture, raw edit preservation and spinbutton semantics.
- **Accessibility / keyboard:** Spinbutton ARIA; Windows High Contrast/UIA/Persian keyboard; Narrator UIA only, not speech; physical IME not claimed.
- **RTL:** RTL host with invariant LTR number; en-US/de-DE/fa-IR/ar-EG tested.
- **Demo:** NumericFields and published Server fixture.
- **Tests / runtime:** 27/27 focused pipeline; 160/160 four-cell browser; historical Release 97/97.
- **Evidence:** [numeric-field.md](../components/numeric-field.md); [BLUENT-NUMERICFIELD-POSTFIX-CHROME-SERVER.json](evidence/BLUENT-NUMERICFIELD-POSTFIX-CHROME-SERVER.json); [BLUENT-NUMERICFIELD-POSTFIX-EDGE-WEBASSEMBLY.json](evidence/BLUENT-NUMERICFIELD-POSTFIX-EDGE-WEBASSEMBLY.json); [BLUENT-NUMERICFIELD-WINDOWS-HIGH-CONTRAST.json](evidence/BLUENT-NUMERICFIELD-WINDOWS-HIGH-CONTRAST.json); [BLUENT-NUMERICFIELD-WINDOWS-NARRATOR-UIA.json](evidence/BLUENT-NUMERICFIELD-WINDOWS-NARRATOR-UIA.json); [BLUENT-NUMERICFIELD-WINDOWS-PERSIAN-KEYBOARD.json](evidence/BLUENT-NUMERICFIELD-WINDOWS-PERSIAN-KEYBOARD.json)
- **Disposition:** **Implemented; evidence/approval gap**.
- **Remaining gaps:** NumericField-specific theme/contrast review is still open; it is no longer an open #418 foundation dependency. Physical composition-based IME and spoken Narrator are not certified.
- **Next action:** Keep the corrected contract; resolve the family-owned theme/contrast study through evidence or explicit scoped disposition; add physical IME/spoken evidence only when exercised.

### Checkbox — Issue #434 / PR #564

- **Current source:** src/Bluent.UI/Components/CheckBoxComponent/Checkbox.razor; src/Bluent.UI/Components/CheckBoxComponent/Checkbox.razor.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/CheckboxRenderSemanticsTests.cs; scripts/quality/probe_v3_checkbox.mjs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/Checkboxes.razor


- **Product implementation:** Merged; native checkbox input, nullable indeterminate and InputBase validation implemented.
- **Fluent crosswalk:** Direct fluent-checkbox semantic counterpart; Bluent retains native input/validation details.
- **Design / UX:** Penpot pages 56–57 DESIGN DECIDED 2026-11-17 for #434 only.
- **API:** API verified.
- **Accessibility / keyboard:** Browser AX/keyboard and Windows UIA/indeterminate checked; no spoken AT transcript.
- **RTL:** RTL/logical layout tested.
- **Demo:** Showcase and Lab specimen.
- **Tests / runtime:** 113/113 focused/contract; browser 88/88; historical Release 124/124.
- **Evidence:** [checkbox.md](../components/checkbox.md); [BLUENT-CHECKBOX-CHROME-WASM.json](evidence/BLUENT-CHECKBOX-CHROME-WASM.json); [BLUENT-CHECKBOX-EDGE-INTERACTIVESERVER.json](evidence/BLUENT-CHECKBOX-EDGE-INTERACTIVESERVER.json)
- **Disposition:** **Implemented; evidence/approval gap**.
- **Remaining gaps:** Task-scoped design only; the #418 opt-in foundation is merged but Checkbox-wide alias adoption is not claimed; no native spoken AT transcript.
- **Next action:** Keep the native/indeterminate contract; add spoken evidence or a scoped waiver. Treat future alias adoption as a separate consumer-migration decision.

### Switch — Issue #435 / PR #565

- **Current source:** src/Bluent.UI/Components/SwitchComponent/Switch.razor; src/Bluent.UI/Components/SwitchComponent/Switch.razor.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/SwitchRenderSemanticsTests.cs; scripts/quality/check_v3_switch_contract.py; scripts/quality/test_v3_switch_contract.py; scripts/quality/probe_v3_switch.mjs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/Switches.razor


- **Product implementation:** Merged; binary toggle contract and Bluent Switch API verified.
- **Fluent crosswalk:** Direct fluent-switch pattern; API not identical.
- **Design / UX:** Penpot page 58 and all three boards were AI REVIEWED on 2026-12-21 and are labelled AI REVIEWED · V3 PROPOSAL. #418 opt-in foundation contracts are merged; this does not claim Switch-specific alias adoption or human sign-off.
- **API:** API verified.
- **Accessibility / keyboard:** Browser semantics; native OS contrast and spoken AT not tested.
- **RTL:** State/direction matrix and browser RTL.
- **Demo:** Switch showcase and Lab.
- **Tests / runtime:** 11/11 HtmlRenderer; 18/18 API contract; browser 108/108; historical Release 124/124.
- **Evidence:** [switch.md](../components/switch.md); [BLUENT-SWITCH-CHROME-WASM.json](evidence/BLUENT-SWITCH-CHROME-WASM.json); [BLUENT-SWITCH-EDGE-INTERACTIVESERVER.json](evidence/BLUENT-SWITCH-EDGE-INTERACTIVESERVER.json)
- **Disposition:** **Implemented; evidence/approval gap**.
- **Remaining gaps:** AI review is not human sign-off or pixel-diff certification. #418 is merged, but Switch-specific opt-in alias adoption is not evidenced; native Contrast Themes and spoken AT are not evidenced.
- **Next action:** Retain the task-scoped AI-reviewed proposal state; add native contrast/spoken AT evidence or a scoped waiver. Any future opt-in token adoption belongs to the consumer-migration path, not #418.

### RadioGroup — Issue #436 / PR #566

- **Current source:** src/Bluent.UI/Components/RadioGroupComponent/RadioGroup.razor; src/Bluent.UI/Components/RadioGroupComponent/RadioGroup.razor.cs; src/Bluent.UI/Components/RadioGroupComponent/Radio.razor; src/Bluent.UI/Components/RadioGroupComponent/Radio.razor.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/RadioGroupRenderSemanticsTests.cs; scripts/quality/check_v3_radiogroup_contract.py; scripts/quality/test_v3_radiogroup_contract.py; scripts/quality/probe_v3_radiogroup.mjs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/Radios.razor


- **Product implementation:** Merged; group selection and keyboard contract source-backed.
- **Fluent crosswalk:** Related fluent-radio-group/fluent-radio group-option pattern.
- **Design / UX:** Penpot page 59 and all three boards are AI REVIEWED following delegated review on 2026-11-19; this is task-scoped AI review, not human sign-off.
- **API:** API verified.
- **Accessibility / keyboard:** Native group/option semantics and keyboard; Windows HC/UIA; spoken AT not claimed.
- **RTL:** Responsive and RTL matrix plus browser coverage.
- **Demo:** RadioGroup showcase and Lab.
- **Tests / runtime:** Four-cell browser 104/104; focused renderer/source contract recorded in issue/PR.
- **Evidence:** [radio-group.md](../components/radio-group.md); [BLUENT-RADIOGROUP-WINDOWS-NATIVE.md](evidence/BLUENT-RADIOGROUP-WINDOWS-NATIVE.md); [BLUENT-RADIOGROUP-WINDOWS-HIGH-CONTRAST.png](evidence/BLUENT-RADIOGROUP-WINDOWS-HIGH-CONTRAST.png)
- **Disposition:** **Implemented; evidence/approval gap**.
- **Remaining gaps:** No actual Narrator/NVDA/VoiceOver spoken-output transcript; AI review is not human designer sign-off or WCAG certification.
- **Next action:** Retain the completed delegated AI design review; add actual spoken AT evidence or an explicit scoped waiver under #552. Any future token adoption is a consumer migration concern, not an open #418 foundation item.

### SelectField — Issue #437 / PR #568

- **Current source:** src/Bluent.UI/Components/SelectFieldComponent/SelectField.razor; src/Bluent.UI/Components/SelectFieldComponent/SelectField.razor.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/SelectFieldRenderSemanticsTests.cs; scripts/quality/check_v3_selectfield_contract.py; scripts/quality/test_v3_selectfield_contract.py; scripts/quality/probe_v3_selectfield.mjs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/SelectFields.razor


- **Product implementation:** Merged; native select, scalar/array InputBase binding, validation, events and culture verified.
- **Fluent crosswalk:** Direct fluent-select pattern; native browser popup/keyboard intentionally retained.
- **Design / UX:** Penpot page 60 has three boards DESIGN APPROVED 2026-11-20.
- **API:** API verified.
- **Accessibility / keyboard:** Native combobox/listbox; Windows HC/UIA and NVDA Speech Viewer transcript.
- **RTL:** RTL, fa-IR and de-DE scenarios.
- **Demo:** WASM showcase and published InteractiveServer fixture.
- **Tests / runtime:** 12/12 focused HtmlRenderer; 138/138 six-session browser; 32/32 fail-closed contract; docs 22/22.
- **Evidence:** [select-field.md](../components/select-field.md); [SELECTFIELD-DESIGN-AND-API-CONTRACT.md](../design/SELECTFIELD-DESIGN-AND-API-CONTRACT.md); [BLUENT-SELECTFIELD-NVDA-EDGE-SERVER.json](evidence/BLUENT-SELECTFIELD-NVDA-EDGE-SERVER.json); [BLUENT-SELECTFIELD-WINDOWS-HIGH-CONTRAST.json](evidence/BLUENT-SELECTFIELD-WINDOWS-HIGH-CONTRAST.json); [BLUENT-SELECTFIELD-CHROME-Server-fa-IR.json](evidence/BLUENT-SELECTFIELD-Chrome-Server-fa-IR.json)
- **Disposition:** **Verified within accepted scope**.
- **Remaining gaps:** VoiceOver/broad cross-reader and Fluent React popup/multi-select pixel identity not claimed.
- **Next action:** No duplicate implementation task; retain native-select boundary.

### DateField — Issue #438 / PR #569

- **Current source:** src/Bluent.UI/Components/DateFieldComponent/DateField.razor; src/Bluent.UI/Components/DateFieldComponent/DateField.razor.cs; src/Bluent.UI/Components/DateFieldComponent/DateFieldValueParser.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/DateFieldCalendarRenderSemanticsTests.cs; tests/RegexSampleGeneratorTest/DateFieldValueParserTests.cs; scripts/quality/probe_v3_datefield.mjs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/DateFields.razor


- **Product implementation:** Merged; DateTime/DateOnly modes, culture, bounds, calendar popup and native semantics verified.
- **Fluent crosswalk:** Pattern-level Fluent Field/Input/Calendar guidance; no one-to-one DateField custom element.
- **Design / UX:** Penpot page 61 boards DESIGN APPROVED.
- **API:** API verified.
- **Accessibility / keyboard:** Windows High Contrast and actual Narrator Speech Recap for calendar open/close, focus and ArrowRight; limited scope.
- **RTL:** Persian RTL, 320/390px Light/Dark evidence.
- **Demo:** Fields showcase and Lab.
- **Tests / runtime:** 219/219 Release; 82/82 browser; Lab 290/290; responsive/popup 33/33.
- **Evidence:** [date-field.md](../components/date-field.md); [BLUENT-DATEFIELD-NARRATOR-SPEECH-2026-11-28.md](evidence/BLUENT-DATEFIELD-NARRATOR-SPEECH-2026-11-28.md); [BLUENT-DATEFIELD-PARITY-MIGRATION-REVIEW-2026-11-26.md](evidence/BLUENT-DATEFIELD-PARITY-MIGRATION-REVIEW-2026-11-26.md); [BLUENT-DATEFIELD-VISUAL.json](evidence/BLUENT-DATEFIELD-VISUAL.json)
- **Disposition:** **Verified within accepted scope**.
- **Remaining gaps:** Narrator smoke targeted, not all modes/validation; NVDA/VoiceOver not tested.
- **Next action:** Keep approved scope; broader multi-reader coverage is a separate evidence extension.

### TimeField — Issue #439 / PR #570

- **Current source:** src/Bluent.UI/Components/TimeFieldComponent/TimeField.razor; src/Bluent.UI/Components/TimeFieldComponent/TimeField.razor.cs; src/Bluent.UI/Components/TimeFieldComponent/Internal/TimeFieldValueParser.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/TimeFieldRenderSemanticsTests.cs; tests/RegexSampleGeneratorTest/TimeFieldValueParserTests.cs; tests/RegexSampleGeneratorTest/TimeFieldValuePipelineTests.cs; scripts/quality/probe_v3_timefield.mjs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/TimeFields.razor


- **Product implementation:** Merged; typed native textbox for clock time, datetime and duration; no custom popup or JS.
- **Fluent crosswalk:** Pattern-level Field/TextField guidance; not a Fluent TimePicker clone.
- **Design / UX:** Penpot page 62 boards AI REVIEWED and task accepted.
- **API:** API verified.
- **Accessibility / keyboard:** Native Windows HC and Narrator Speech Recap for clock/time/DateTime/TimeSpan/fa-IR/required error.
- **RTL:** LTR time value inside RTL host verified.
- **Demo:** TimeField showcase and Lab.
- **Tests / runtime:** 56/56 dedicated; 275/275 Release; 80/80 browser; Lab 580/580.
- **Evidence:** [time-field.md](../components/time-field.md); [BLUENT-TIMEFIELD-DESIGN-REVIEW-AND-PARITY-2026-11-28.md](evidence/BLUENT-TIMEFIELD-DESIGN-REVIEW-AND-PARITY-2026-11-28.md); [README.md](evidence/BLUENT-TIMEFIELD-NATIVE-WINDOWS-HIGH-CONTRAST-2026-11-28/README.md); [BLUENT-TIMEFIELD-PUBLIC-API-COVERAGE-2026-11-28.md](evidence/BLUENT-TIMEFIELD-PUBLIC-API-COVERAGE-2026-11-28.md)
- **Disposition:** **Verified within accepted scope**.
- **Remaining gaps:** Qualitative comparison, not pixel identity; NVDA/VoiceOver and full physical keyboard certification absent.
- **Next action:** Retain accepted native textbox contract; don't add popup without product decision.

### MaskedField — Issue #440 / PR #571

- **Current source:** src/Bluent.UI/Components/MaskedFieldComponent/MaskedField.razor; src/Bluent.UI/Components/MaskedFieldComponent/MaskedField.razor.cs; src/Bluent.UI/Components/MaskedFieldComponent/MaskedFieldMask.cs; src/Bluent.UI/Components/MaskedFieldComponent/MaskedFieldValuePipeline.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/MaskedFieldRenderSemanticsTests.cs; tests/RegexSampleGeneratorTest/MaskedFieldValuePipelineTests.cs; scripts/quality/probe_v3_maskedfield.mjs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/MaskedFields.razor


- **Product implementation:** Merged; mask/edit/value lifecycle source-backed; no one-to-one upstream MaskedField.
- **Fluent crosswalk:** TextField pattern-level extension; upstream Input is behavior/style reference only.
- **Design / UX:** Penpot page 63 boards AI REVIEWED.
- **API:** API verified.
- **Accessibility / keyboard:** Browser semantics/keyboard/lifecycle; native OS contrast and spoken AT not tested.
- **RTL:** RTL and locale/field scenarios in four-cell probe.
- **Demo:** Showcase and dedicated probe.
- **Tests / runtime:** 32/32 focused; 306/306 Release; browser 88/88.
- **Evidence:** [masked-field.md](../components/masked-field.md); [maskedfield-probe.json](evidence/BLUENT-MASKEDFIELD-Chrome-WebAssembly-2026-11-28/maskedfield-probe.json); [maskedfield-probe.json](evidence/BLUENT-MASKEDFIELD-Edge-InteractiveServer-2026-11-28/maskedfield-probe.json)
- **Disposition:** **Implemented; evidence/approval gap**.
- **Remaining gaps:** No native Windows Contrast Themes or spoken AT; pattern-level counterpart only.
- **Next action:** Keep pattern-level mapping; add native accessibility evidence or scoped waiver.

### OtpField — Issue #441 / PR #572

- **Current source:** src/Bluent.UI/Components/OtpFieldComponent/OtpField.razor; src/Bluent.UI/Components/OtpFieldComponent/OtpField.razor.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/OtpFieldRenderSemanticsTests.cs; scripts/quality/probe_v3_otpfield.mjs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/OtpFields.razor


- **Product implementation:** Merged; fixed-length digit cells bind normalized string; paste/keyboard/lifecycle documented.
- **Fluent crosswalk:** Deliberate Bluent extension; pinned Web Components has no OTP field; TextField primitives are the crosswalk.
- **Design / UX:** Penpot page 64 boards AI REVIEWED.
- **API:** API verified.
- **Accessibility / keyboard:** Browser keyboard/ARIA and Windows UIA/HC spot checks; no Narrator speech.
- **RTL:** Four-cell current-source browser matrix.
- **Demo:** OTP showcase with synthetic paste/lifecycle.
- **Tests / runtime:** 317/317 Release; 84/84 browser; hosted CI 13/13.
- **Evidence:** [otp-field.md](../components/otp-field.md); [OTPFIELD-DESIGN-AND-API-CONTRACT.md](../design/OTPFIELD-DESIGN-AND-API-CONTRACT.md); [otpfield-probe.json](evidence/BLUENT-OTPFIELD-Chrome-InteractiveServer-2026-11-29/otpfield-probe.json)
- **Disposition:** **Implemented; evidence/approval gap**.
- **Remaining gaps:** Native clipboard/autofill and actual spoken AT not certified; synthetic clipboard != native.
- **Next action:** Keep extension rationale and explicit test boundary; no upstream clone.

### Slider — Issue #442 / PR #577

- **Current source:** src/Bluent.UI/Components/SliderComponent/Slider.razor; src/Bluent.UI/Components/SliderComponent/Slider.razor.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/SliderRenderSemanticsTests.cs; scripts/quality/probe_v3_slider.mjs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/Sliders.razor


- **Product implementation:** Merged; pointer geometry, two render modes, numeric mapping, keyboard and ARIA range tested.
- **Fluent crosswalk:** Direct fluent-slider / fluent-slider-label reference; no range-slider counterpart implied.
- **Design / UX:** Penpot page 65 boards AI REVIEWED / TASK ACCEPTED; pinned Fluent 3.1.3 visual comparison.
- **API:** API verified; single-thumb only, no InputBase form semantics.
- **Accessibility / keyboard:** Native HC Black/White; Narrator speech evidence covers name/value/state/keyboard. The browser AX tree exposes `aria-describedby`; the older Windows note checked HelpText, not UIA FullDescription (30159), so it does not establish a failed mapping. Automatic Narrator omission alone is inconclusive; see the dated UIA mapping reassessment.
- **RTL:** Horizontal RTL keyboard/pointer verified.
- **Demo:** Showcase and published InteractiveServer route.
- **Tests / runtime:** 9/9 focused; 326/326 Release; browser 104/104.
- **Evidence:** [slider.md](../components/slider.md); [BLUENT-SLIDER-NATIVE-AND-FLUENT-REVIEW-2026-11-30.md](evidence/BLUENT-SLIDER-NATIVE-AND-FLUENT-REVIEW-2026-11-30.md); [BLUENT-SLIDER-FLUENT-313-DIFF-2026-11-30.json](evidence/BLUENT-SLIDER-FLUENT-313-DIFF-2026-11-30.json); [BLUENT-SLIDER-Chrome-InteractiveServer-2026-11-30T06-47-31-781Z.json](evidence/BLUENT-SLIDER-Chrome-InteractiveServer-2026-11-30T06-47-31-781Z.json); [aria-describedby standards crosswalk](evidence/BLUENT-SLIDER-ARIA-DESCRIPTION-STANDARDS-CROSSWALK-2026-12-21.md)
- **Disposition:** **Implemented; evidence/approval gap**.
- **Remaining gaps:** The old Windows probe checked UIA HelpText rather than FullDescription (30159), and did not verify Narrator’s on-demand description interaction. The prior finding is unresolved / insufficiently measured, not a confirmed interoperability defect. NVDA/VoiceOver are not tested.
- **Next action:** On the Windows test host, capture UIA FullDescription (30159) and the IDREF target, then test automatic and on-demand Narrator description output. Do not change component source unless a component-owned defect is reproduced.

### RangeSlider — Issue #443 / PR #579, #580

- **Current source:** src/Bluent.UI/Components/RangeSliderComponent/RangeSlider.razor; src/Bluent.UI/Components/RangeSliderComponent/RangeSlider.razor.cs; src/Bluent.UI/Components/RangeSliderComponent/ValueRange.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/RangeSliderRenderSemanticsTests.cs; scripts/quality/probe_v3_rangeslider.mjs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/Sliders.razor


- **Product implementation:** Merged; stable lower/upper endpoints, non-crossing clamp and two-thumb keyboard/value semantics accepted.
- **Fluent crosswalk:** Deliberate Bluent two-thumb extension; pinned @fluentui/web-components@3.1.3 has no separate RangeSlider element.
- **Design / UX:** Owner-delegated design/product acceptance recorded in RANGESLIDER-REVIEW-2026-11-30.md and editable boards.
- **API:** ValueRange API verified; independent thumb names/bounds; no InputBase/native form serialization.
- **Accessibility / keyboard:** Keyboard and dependent ARIA bounds; native OS contrast/spoken AT not tested.
- **RTL:** LTR/RTL keyboard direction and pointer behavior.
- **Demo:** Five-specimen showcase and Component Lab mapping.
- **Tests / runtime:** 14/14 focused renderer; 340/340 Release; browser 84/84; contract 12/12.
- **Evidence:** [range-slider.md](../components/range-slider.md); [RANGESLIDER-REVIEW-2026-11-30.md](evidence/RANGESLIDER-REVIEW-2026-11-30.md); [BLUENT-RANGESLIDER-Chrome-InteractiveServer-2026-11-30T09-31-20-630Z.json](evidence/BLUENT-RANGESLIDER-Chrome-InteractiveServer-2026-11-30T09-31-20-630Z.json); [BLUENT-RANGESLIDER-Edge-WebAssembly-2026-11-30T09-30-24-617Z.json](evidence/BLUENT-RANGESLIDER-Edge-WebAssembly-2026-11-30T09-30-24-617Z.json)
- **Disposition:** **Implemented; evidence/approval gap**.
- **Remaining gaps:** No native Windows Contrast Themes or spoken Narrator/NVDA/VoiceOver/touch AT.
- **Next action:** Keep extension decision; complete native accessibility evidence or explicitly waive dimension.

### FileSelect — Issue #444 / PR #581

- **Current source:** src/Bluent.UI/Components/FileSelectComponent/FileSelect.razor; src/Bluent.UI/Components/FileSelectComponent/FileSelect.razor.cs; src/Bluent.UI/Components/FileSelectComponent/SelectedFile.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/FileSelectContractTests.cs; scripts/quality/check_v3_fileselect_static_assets.py
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/FileSelects.razor


- **Product implementation:** Merged; native InputFile chooser, batch rejection, callback order, focus restoration and consumer upload boundary accepted.
- **Fluent crosswalk:** Native file input composition; no one-to-one FileSelect Web Component. Accept is browser chooser hint only.
- **Design / UX:** Penpot page 66 has 3 editable boards; owner-delegated ACCEPT decision recorded.
- **API:** API verified; MaxFiles owns multiplicity, callbacks, removal/clear and snapshot.
- **Accessibility / keyboard:** Windows 11/Edge actual OS picker and UIA keyboard traversal; native HC Black; NVDA Speech Viewer selection/removal/error/focus transcript.
- **RTL:** RTL and narrow layout in browser matrix.
- **Demo:** Dedicated showcase and Component Lab specimen.
- **Tests / runtime:** 22/22 focused; 363/363 Release; 4/4 browser matrix; hosted 11/11 workflows.
- **Evidence:** [file-select.md](../components/file-select.md); [FILESELECT-DESIGN-AND-API-CONTRACT.md](../design/FILESELECT-DESIGN-AND-API-CONTRACT.md); [BLUENT-FILESELECT-REVIEW-2026-12-01.md](evidence/BLUENT-FILESELECT-REVIEW-2026-12-01.md); [BLUENT-FILESELECT-NVDA-EDGE-2026-12-01.json](evidence/BLUENT-FILESELECT-NVDA-EDGE-2026-12-01.json)
- **Disposition:** **Verified within accepted scope**.
- **Remaining gaps:** Native picker beyond Windows 11/Edge and other OS multi-file dialog excluded; no WCAG/pixel-diff certification.
- **Next action:** No duplicate issue; preserve upload/security responsibility boundary.

### Badge — Issue #445 / PR #582

- **Current source:** src/Bluent.UI/Components/BadgeComponent/Badge.razor; src/Bluent.UI/Components/BadgeComponent/Badge.razor.cs
- **Focused tests / probes / contract checks:** tests/RegexSampleGeneratorTest/BadgeRenderSemanticsTests.cs; scripts/quality/probe_v3_badge.mjs
- **Interactive demo source:** src/Bluent.UI.Demo.Pages/Pages/Components/Badges.razor


- **Product implementation:** Merged; variants, API, semantic status and showcase delivered.
- **Fluent crosswalk:** Direct fluent-badge pattern; keep Bluent appearance semantics/token dependency explicit.
- **Design / UX:** Penpot page 67 and all three boards are AI REVIEWED · V3 PROPOSAL; the stale page title has been corrected on 2026-12-21. #418 merged its opt-in bridge but deliberately excludes a general Danger text foreground; Badge Danger remains a family-owned gap.
- **API:** API verified.
- **Accessibility / keyboard:** Browser semantics/state checks; native Contrast Themes and spoken NVDA/Narrator/VoiceOver not run.
- **RTL:** Responsive/direction evidence available through showcase.
- **Demo:** Badge showcase and Component Lab sample.
- **Tests / runtime:** 9/9 focused; 372/372 Release; 60/60 browser; hosted CI 13/13.
- **Evidence:** [badge.md](../components/badge.md)
- **Disposition:** **Implemented; evidence/approval gap**.
- **Remaining gaps:** AI review is not independent human sign-off; #418 deliberately excludes a general Danger text foreground, so Badge Danger remains a family-owned token/contrast gap; native Windows Contrast Themes and spoken NVDA/Narrator/VoiceOver output were not run.
- **Next action:** Keep the AI-reviewed proposal status; resolve Badge Danger foreground within its own component/design/contrast scope (do not assume #418 supplies a general Danger token) and add native contrast/spoken AT evidence or a scoped waiver.

## Cross-family findings

- **Penpot AI-review state:** Label (#430, pages 48–49) and Link (#431, page 50) were updated to AI REVIEWED · V3 PROPOSAL on 2026-12-21 after comparison with merged source/evidence. Switch (#435, page 58), RadioGroup (#436, page 59) and Badge (#445, page 67) also have AI REVIEWED proposal boards. These are delegated AI reviews, not independent human sign-off or pixel-diff certification. TextField (#432) core 28-state design/API decisions were accepted by delegated review on 2026-11-14; pages 17–20 and auxiliary contrast studies retain DRAFT visual labels, which do not mean the core task design decision is pending.
- **Design status distinctions:** Checkbox (#434) is DESIGN DECIDED; TimeField/MaskedField/OTP/Slider are AI REVIEWED; DateField/SelectField/Icon carry DESIGN APPROVED; RangeSlider/FileSelect have owner-delegated decisions. These statuses are not interchangeable and none means universal Fluent parity.
- **Native accessibility evidence varies:** SelectField/FileSelect have NVDA Speech Viewer evidence; DateField/TimeField have scoped Narrator speech; Button has native contrast/UIA but no speech; NumericField has Narrator UIA but not speech; Slider has Narrator name/value/state speech; the old automatic Speech Recap omitted the helper, but UIA FullDescription (30159) was not captured, so helper availability remains unverified; RangeSlider/MaskedField and several primitives lack native spoken AT evidence.
- **Slider native description finding:** Audio balance helper is connected through aria-describedby in DOM; the 104/104 browser matrix exposes its description in Chrome and Edge Chromium AX trees. WAI-ARIA defines the IDREF pattern; the current Core-AAM 1.2 Candidate Recommendation Draft maps aria-describedby to UIA FullDescription (30159), not HelpText (30013). The earlier native probe checked HelpText only and did not capture FullDescription. APG also notes that some screen readers do not announce descriptions automatically. The old native result is therefore unresolved / insufficiently measured, not a confirmed Edge/UIA/AT defect. NVDA/VoiceOver were not run; see [the dated standards and UIA mapping crosswalk](evidence/BLUENT-SLIDER-ARIA-DESCRIPTION-STANDARDS-CROSSWALK-2026-12-21.md).
- **Foundation checkpoint:** #418 is complete and PR #575 is merged. Its D1–D5 opt-in foundation bridge is available under `[data-bui-v3-tokens]`; this does not migrate every component automatically. Label consumes primary/disabled aliases with fallback; TextField and Link still use legacy Fluent variables; Badge Danger is deliberately outside the public Danger text allow-list; NumericField theme review remains family-specific. #424 remains the broader consumer migration issue. A child Issue being Done does not mean every control has adopted every opt-in alias.
- **No-counterpart cases:** Icon is an asset renderer; MaskedField and TimeField are typed field patterns; OTP and RangeSlider are deliberate Bluent extensions; FileSelect is native InputFile composition. These are not missing component implementations.

### Not defects / do not reopen as duplicate work

- NumericField's earlier text preservation, Step, inputmode and spinbutton defects were remediated by PR #563. Use current source, 27 focused pipeline tests and 160/160 browser matrix; do not repeat the pre-merge grooming list.
- FileSelect Accept is only a browser/OS chooser hint. Authorization, content inspection, size policy, malware scanning and storage belong to the consuming application/server.
- RangeSlider intentionally preserves lower/upper endpoint identity and clamps rather than swapping or pushing the other thumb. It is an accepted Bluent-specific extension.
- Unrun native OS/AT scenarios are **unverified**, not automatic failures. They remain evidence gaps unless a reproducible behavior defect is demonstrated.

## Penpot audit artifact

- File: **Bluent v3 Design System** (b64f6665-c9ab-80b5-8008-c4ac99d9d000).
- Page 139: **a48a01d2-f644-807b-8009-212694f6843c** — editable audit flow, not per-family approval.
- Board: **#552 · 18-family parity audit and evidence decision map · AI authored** (a48a01d2-f644-807b-8009-2126953df1c5).
- The board records the source/API → Fluent crosswalk → UX/accessibility validation → evidence-disposition workflow and three outcome categories. It is an audit process map, not a component mockup or approval.

## Update protocol

Update this report and JSON together whenever source, public API, pinned Fluent reference, Penpot decision, demo, test or native accessibility evidence changes. Validate the matrix with `python3 scripts/quality/check_v3_fluent_parity_audit.py`; it checks all 18 Issue IDs, schema fields, dispositions, summary counts, and the existence of source, test, demo and local evidence paths. Re-read current source and exact evidence; inspect the owned design page; update disposition and next action. Keep evidence paths repository-relative and identify commit/version for new runtime bundles. Never mark a family verified because an Issue was closed or CI passed.

Minimum evidence for changed families: source/API crosswalk; pinned Fluent Web Component or explicit pattern/no-counterpart rationale; editable design comparison and status; pointer/keyboard/focus/semantics/responsive/RTL/theme/forced-colors/reduced-motion; native OS/AT or scoped waiver; interactive demo; focused and Chrome/Edge × WASM/production InteractiveServer tests with exact SHA and retained JSON/screenshots.

## Exact remaining work before closing Issue #552

1. Preserve the current delegated design records. TextField’s core #432 28-state design decisions are accepted; auxiliary visual/contrast boards remain DRAFT. Do not conflate DRAFT artifact stamps with absence of the core task decision. #418 is merged; distinguish integrated opt-in aliases from individual consumer migration under #424 and the Badge Danger exclusion.
2. Complete or explicitly disposition missing native OS/spoken-AT dimensions. Slider’s standards crosswalk and Chrome/Edge AX-tree path are recorded; the Windows probe must be repeated against UIA FullDescription (30159), not only HelpText, and verify Narrator’s on-demand description interaction. NVDA/VoiceOver remain untested. Change component source only if a component-owned defect is reproduced.
3. Finish per-family Fluent state/visual comparison and explicitly mark no-counterpart/intentional-extension cases. Do not present screenshots/browser tests as pixel-diff or full Fluent parity certification.
4. Re-run the audit checker and quality gates on the final task commit; link report, JSON, Penpot page/board and exact evidence to Issue #552.
5. Move #552 through actual Project #5 workflow only after every family is reviewed and every gap is fixed or explicitly accepted with evidence/rationale. Then create/merge the audit PR to bluent-v3; keep the Issue open until that review/merge gate is satisfied.

Current result: the stale 2026-10-19 planning snapshot is replaced by a current evidence inventory. The audit is materially progressed, but **Issue #552 is not ready to close**.
