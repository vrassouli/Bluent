# TimeField — native Windows High Contrast and Narrator evidence

Date: 2026-11-28
Task: Bluent v3 TimeField #439
Environment: Windows 11 Pro build 28000, Microsoft Edge 158.0.4370.45, WebAssembly TimeFields showcase

## Native High Contrast

Windows High Contrast Black was enabled through the native Win32 SystemParametersInfoW API before the dedicated Edge profile loaded the TimeFields route. The browser reported native forced-colors active at page load; this run did not use CDP forced-colors emulation.

- Browser assertions: **20/20**; no failures, JS errors or application network errors.
- Text contrast: **16.29:1**.
- Field bottom-edge contrast: **16.29:1**.
- Original OS flags: **126** (High Contrast disabled).
- Test flags: **127** (High Contrast enabled).
- Restored OS flags: **126**; scheme restored to **High Contrast Black**.
- Exact restoration: **true**.

The native browser report and full showcase capture are timefield-probe.json and timefield-showcase.png. native-high-contrast-environment.json contains the OS/browser details and SHA-256 digests.

## Windows Narrator Speech Recap

Narrator's native Speech Recap UI was read through Windows UI Automation. Five focused controls were recorded:

- Start time — 09:30; Narrator identifies it as 24-hour time with no date or time zone.
- Appointment time with seconds — 09:30:00.
- Scheduled at — 09:30:15.
- Service duration — 1.03:05:09.
- زمان شروع — 10:30:15, with the time content kept LTR.

A required-field submission also verified the error association. Narrator spoke:

> Required start time, edit, Leave empty to see required-field validation. Choose a start time., Invalid,

This exposed and led to correction of a real consumer-side issue: the TimeField native input had been associated with helper text but not the rendered ValidationMessage. The public showcase and shared browser fixture now include both IDs in aria-describedby. The four standard Chrome/Edge × WebAssembly/InteractiveServer reports also assert the combined help/error description through the Chromium Accessibility Tree.

The raw five-control capture is native-narrator-speech-recap.json; the required-error utterance and Windows restoration details are summarized in native-required-validation-speech.json and native-high-contrast-environment.json.

## Scope limits

This is one Windows build, one Edge release and one built-in High Contrast Black scheme. It is not physical-keyboard certification, full manual screen-reader navigation, NVDA/VoiceOver testing, an exhaustive contrast-theme matrix or a general WCAG conformance claim. The three Penpot page-62 boards remain DRAFT / DESIGN IN PROGRESS and require maintainer design approval plus screenshot-to-board parity review.