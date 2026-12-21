# Slider `aria-describedby` standards and UI Automation crosswalk

Date: 2026-12-21
Component: Bluent v3 Slider, Issue [#442](https://github.com/vrassouli/Bluent/issues/442)
Source: `src/Bluent.UI/Components/SliderComponent/Slider.razor(.cs)`
Probe: `scripts/quality/probe_v3_slider.mjs`

## Source and browser evidence

The rendered focusable `[role="slider"]` thumb receives `aria-describedby` from the caller through `AccessibleDescribedBy`, which forwards the `aria-describedby` IDREF without rewriting it. The Slider showcase includes an Audio balance description paragraph (`balance-help`). The current probe verifies the DOM relationship and the computed Chromium accessibility-tree description.

The retained Slider matrix is 104/104 across Chrome/Edge × WebAssembly/production-published InteractiveServer (26 assertions per cell). Its AX-tree check verifies that the Audio balance slider node has a description containing “Negative values move audio left”. This is browser accessibility-tree evidence, not native UIA or spoken-AT acceptance.

## Standards and platform mapping

- [WAI-ARIA 1.2 Recommendation](https://www.w3.org/TR/wai-aria-1.2/) defines `aria-describedby` as identifying the element(s) that describe an object; its value is an ID reference list.
- The current [Accessible Name and Description Computation 1.2 Working Draft (16 December 2026)](https://www.w3.org/TR/2026/WD-accname-1.2-20261216/) puts `aria-describedby` first in accessible-description computation precedence. This is a W3C Working Draft, not a Recommendation; cite it only as current work in progress.
- The [Core Accessibility API Mappings 1.2 Candidate Recommendation Draft (16 December 2026)](https://www.w3.org/TR/2026/CRD-core-aam-1.2-20261216/) maps `aria-describedby` to the UI Automation `FullDescription` property. The same document's mapping table distinguishes this from the `DescribedBy` UIA relationship used for `aria-details`. This is a Candidate Recommendation Draft and is not the latest W3C Recommendation.
- Microsoft's [Automation Element Property Identifiers](https://learn.microsoft.com/en-us/windows/win32/winauto/uiauto-automation-element-propids) defines `UIA_FullDescriptionPropertyId` as **30159**, a localized extended description string. It defines `UIA_HelpTextPropertyId` as a separate property (**30013**) for help text such as placeholder instructions. An empty HelpText value is therefore not a valid test for whether `aria-describedby` reached UIA FullDescription.
- The [WAI-ARIA Authoring Practices Guide: Providing Accessible Names and Descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/) documents `aria-describedby` for supplementary text. It also notes that some screen readers do not announce descriptions automatically and instead notify users that a description is available.
- [WCAG technique ARIA1](https://www.w3.org/WAI/WCAG21/Techniques/aria/ARIA1) describes `aria-describedby` as a method for programmatically associating descriptive information with a control. Techniques are examples, not mandatory WCAG requirements.

## Reassessment of the retained native evidence

The earlier native Windows note reports that UIA `HelpText` was empty and that the helper was absent from the recorded automatic Narrator Speech Recap. The retained evidence did **not** capture UIA `FullDescription` (property 30159), the UIA property that the current Core-AAM draft maps from `aria-describedby`. Nor did it establish whether Narrator's description-read interaction was invoked. APG explicitly cautions that some screen readers do not announce accessible descriptions automatically.

**Outcome:** the current DOM and Chromium AX tree are consistent with the WAI-ARIA accessible-description pattern. The prior HelpText observation is not proof of a UIA mapping failure, and the automatic Narrator omission alone is not proof that the description is unavailable. The native finding is therefore **unresolved / insufficiently measured**, not a confirmed Edge/UIA/AT interoperability defect. No product source workaround is justified by the current record.

## Required next native check

On the approved Windows test environment, focus the Slider thumb in Edge and capture at least: `Name`, `Value`, `FullDescription` (`UIA_FullDescriptionPropertyId` 30159), `HelpText` (30013, for diagnostic distinction), and the actual `aria-describedby` IDREF/target. Then test the Narrator interaction used to read an accessible description, recording whether the helper is available on request as well as automatically. Record Windows build, Edge version, Narrator version, language and exact interaction. NVDA and VoiceOver remain untested. Do not alter Slider source unless this check reproduces a component-owned defect despite correct DOM and browser AX evidence.
