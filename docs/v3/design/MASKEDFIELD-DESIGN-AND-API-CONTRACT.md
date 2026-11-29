# MaskedField — Fluent 2 design and API contract (#440)

> **Task design record, not a stable public API.** Page 63 of the owned Bluent v3 Penpot file is an editable, AI-reviewed proposal. It is not represented as formal maintainer sign-off or approval of #418's global token vocabulary.

## Design source and review scope

- File: **Bluent v3 Design System**, Penpot file ID b64f6665-c9ab-80b5-8008-c4ac99d9d000.
- Page: **63 · MaskedField · Fluent Input behavior & design contract · #440**.
- Board nodes:
  - Anatomy and visual states: 72d836a2-c8f7-8026-8009-03f9f05794e5
  - Editing and value contract: 72d836a2-c8f7-8026-8009-03f9f414a05e
  - Accessibility, locale, themes and responsive: 72d836a2-c8f7-8026-8009-03f9f41c454a
- All three boards are editable native shapes and labelled **AI REVIEWED · V3 PROPOSAL**.

The review covers field anatomy, state matrix, density, adornments, formatting/caret behavior, supported grammar boundaries, accessible naming/help/invalid semantics, RTL/LTR mixed content, themes, forced-colors intent and narrow layouts. Actual native OS high-contrast and spoken screen-reader acceptance are separate gates.

## Fluent 2 crosswalk

The Microsoft Fluent 2 Input guidance treats masking as an Input behavior, not a separate visual component requiring a new appearance. This aligns with the Bluent proposal: MaskedField stays a native textbox using the shared Bluent Field shell and TextField interaction infrastructure.

| Fluent 2 principle | Bluent v3 decision | Deliberate boundary |
|---|---|---|
| Masking is an input behavior | Preserve native input[type=text] and add a mask/editing pipeline | No custom popup or replacement editing surface. |
| Field labels name controls | Consumers compose a visible Label associated with native input ID | No placeholder-as-label or implicit accessible name. |
| Helper and validation content are separate field content | Consumers own helper/error text and use aria-describedby; EditContext/cascade owns invalid state | No new HelperText/ErrorMessage/Required API. |
| Native keyboard and input behavior | Keep native selection/clipboard and map UTF-16 selection through formatting | Do not claim IME/AT parity without those tests. |
| Density and state consistency | Reuse shared Field sizing, addons and state styles | Do not consume draft global #418 aliases or add a MaskedField-only appearance system. |

References used during design research: Fluent 2 Input usage and Field usage documentation. No claim is made that the Fluent Web Components custom element API or pixel output is identical to Bluent's Blazor control.

## API and value decision

The v3 component retains InputBase<string?> binding. The bound value remains the formatted display string; no raw-value API is introduced. The direct parameters are Mask (required), AsciiDigits (false) and ArabicToPersianConversion (false). The inherited field surface supplies StartAddon, EndAddon, Size, BindValueEvent, Class, Style, and standard EditContext/attribute semantics.

The inherited event selector becomes effective. v3 defaults to onchange; explicit oninput is available for live formatting. The old standalone 2.x control effectively used oninput regardless of the inherited parameter, so the v3 default is a behavior/timing migration and is documented in M27.

## Editing model

The mask parser intentionally implements a bounded grammar rather than pretending to be a complete .NET regex engine. Format literals are immutable anchors; an expected literal typed by the user is consumed once. The formatter preserves selection offsets through insertion, paste, replacement, Backspace and Delete; invalid input rolls back to the last accepted string. Complexity limits are part of the contract.

DateField and TimeField forward their inherited BindValueEvent to the nested MaskedField so wrappers preserve event selection semantics. The shared JS selection helper retains TextField's original four-argument call contract while offering a value-synchronizing overload used by MaskedField.

## Implementation parity checkpoints

- Primary visual shell: shared Field/TextField styles; design board 1 documents label, native input, format literals and help/error anatomy.
- State parity: rest, focus, invalid and disabled are shown in the design and the runnable showcase.
- Size/addon parity: Small/Medium/Large plus StartAddon/EndAddon appear in the demo.
- Editing parity: board 2 specifies typed literal de-duplication, caret mapping, selection replacement, paste, Backspace/Delete and formatted Value behavior. Browser probe verifies the implemented cases.
- Accessibility/direction parity: board 3 and browser fixtures verify associated labels, helper/error IDs, one aria-invalid, Chromium textbox naming, and RTL host/LTR identifier.
- Theme and responsive boards are design intent; browser screenshot captures are available, but native OS High Contrast and broad 320px/zoom visual parity are not claimed by the current smoke fixture.

## Open decisions and non-claims

- #418 remains the owner of the global token schema; MaskedField consumes existing shared style primitives only.
- Formal independent maintainer design sign-off and final visual parity acceptance remain pending.
- Native Windows High Contrast, physical keyboard layout, composition-based IME and spoken screen-reader output are not certified.
- The task remains In progress until exact-head CI, final full test/build and independent review are complete.
