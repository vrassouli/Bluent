# Radio — design and API contract (#519)

## Authority and provenance

- Issue #519; parent RadioGroup #436 is complete via PR #566.
- Canonical record: docs/v3/components/radio.md.
- Parent contract: docs/v3/design/RADIOGROUP-DESIGN-AND-API-CONTRACT.md.
- Owned design: Bluent v3 Design System, Penpot file b64f6665-c9ab-80b5-8008-c4ac99d9d000, Page 59 (0125a79e-69b2-807f-8008-f726bd56fcc7).
- Editable issue boards:
  - Anatomy, states, API: 9496bca2-43d8-8054-8009-1aaa63bfd4fa.
  - Keyboard, semantics, attribute ownership: 9496bca2-43d8-8054-8009-1aaad6508926.
  - RTL, responsive, visual-state matrix: 9496bca2-43d8-8054-8009-1aaaf4d35bba.

The three boards are marked AI REVIEWED · SOURCE-ALIGNED under the maintainer's explicit delegation. This is a recorded AI technical review, not independent human designer sign-off, pixel-diff certification or proof of runtime parity.

## API decision

Direct parameters: required typed Value and optional Label. Inherited: computed Id, Class, Style, AdditionalAttributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance and DisplayTooltipArrow. No Radio Size or Appearance exists. The single source-defined geometry is a 24px native hit target and a 16px indicator. TooltipAppearance only changes the Tooltip surface.

No new direct parameter, enum, event, service, JS interop or standalone group API is required.

## Ownership crosswalk

| Concern | Radio | RadioGroup |
|---|---|---|
| Option value | typed Value, invariant serialization, checked comparison | current group value and change dispatch |
| Accessible option name | optional Label, native label association, option ARIA | group accessible name via legend or consumer ARIA |
| Native grouping | native input[type=radio] | shared native name, fieldset, legend |
| Keyboard/focus | native input and visible focus style | no custom keyboard layer; browser owns same-name behavior |
| Layout | one option row, indicator, caption, inherited Class/Style | orientation and Before/After label position |
| Validation | reflects parent aria-invalid | InputBase, EditContext, validation lifecycle |
| Tooltip | inherited BluentUiComponentBase registration | no duplicate owner |

## Visual decisions

1. Keep the decorative indicator and readable caption as separate native labels associated with the same input; decorative indicator remains aria-hidden.
2. Preserve 24px input/hit target and 16px indicator. Do not invent size/density tiers.
3. Apply hover/pressed feedback at the whole option wrapper, including the caption hit area.
4. Disabled indicator and caption use the default cursor.
5. Preserve existing focus-visible and forced-colors system-color mapping. Selection has no required animation.
6. Use only shipped theme roles. Global #418 token names and preview aliases remain separately owned.

## Attribute and Tooltip contract

- Class and Style apply to the wrapper.
- Consumer id is resolved through the computed Id and shared by input/labels.
- type, name, value, checked and tabindex are component-owned.
- Other non-conflicting aria-*, data-*, title, disabled and native attributes reach the input; parent validation may override aria-invalid.
- Tooltip uses the component id and shared service lifecycle; Radio adds no tooltip runtime.

## Review boundaries

Native same-name behavior remains browser-owned. HtmlRenderer verifies markup/API only. Real-browser probes are required for pointer hit testing, Tooltip lifecycle, keyboard interaction, responsive layout and computed CSS. Browser forced-colors emulation is not native Windows Contrast Themes; AX inspection is not spoken AT acceptance.
