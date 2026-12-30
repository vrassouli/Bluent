# Radio — v3 implementation record (#519)

> Unreleased v3 task-branch work. Existing 2.x consumer documentation remains authoritative for released packages.

## Identity

- Issue #519; child option of completed RadioGroup #436 / PR #566.
- Branch v3/issue-519-radio; PR base bluent-v3.
- Package / namespace: Bluent.UI / Bluent.UI.Components.
- Source: src/Bluent.UI/Components/RadioGroupComponent/Radio.razor and Radio.razor.cs.
- Styles: src/Bluent.UI/Styles/Components/_radio.scss.
- Demo: /components/radios.
- Design: owned Bluent v3 Design System Penpot, Page 59; see the design/API contract.

## Public API

Direct Radio parameters remain exactly required typed Value (TValue) and optional Label (string?). Inherited capabilities include computed Id, Class, Style, AdditionalAttributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance and DisplayTooltipArrow.

Radio has no Size or Appearance parameter/variant. TooltipAppearance styles the inherited Tooltip surface only. The only source-defined geometry is a 24px native input/hit target and a 16px visual indicator. Do not add ReadOnly, Required, standalone Name, group Role, helper-text or keyboard-mode parameters.

## Ownership and semantics

Radio is one option inside a matching RadioGroup<TValue>. The parent owns fieldset/legend, group name, group accessible name, orientation, ItemsLabelPosition, typed InputBase binding, EditContext and validation. The browser owns native same-name radio navigation and focus; no custom keyboard JavaScript is added.

The child renders one native input[type=radio], a decorative 16px indicator label (aria-hidden) and an optional separate readable label. Both labels target the same input id so the visible circle and caption activate the native input. If Label is omitted, the caller must provide an accessible option name with aria-label or aria-labelledby.

The child owns the typed option Value, invariant serialization, checked comparison, input id and input type. Conflicting unmatched type/name/value/checked/tabindex attributes cannot override native input semantics. Id is resolved by the shared base. Class and Style apply to the wrapper; safe non-conflicting aria-*, data-*, title, disabled and other native attributes are forwarded to the input. Parent validation may set aria-invalid.

Inherited Tooltip registration is owned by BluentUiComponentBase; it targets the component id, reacts to mouse-enter/focus and unregisters on async disposal. Radio adds no independent Tooltip or JS implementation.

## Visual states

Rest, selected, hover, pressed, focus-visible, disabled, disabled-selected and parent-driven invalid states are covered by the implementation/design matrix. Hover and pressed feedback are applied to the complete option wrapper so hovering the readable caption also updates the indicator. The disabled indicator uses a default cursor. Existing focus-visible and forced-colors system-color behavior is preserved. The stylesheet uses logical inline positioning for Before/After label placement, inherits LTR/RTL direction and uses only shipped theme roles. There is no essential motion; selection changes immediately, so prefers-reduced-motion requires no additional transition override.

## Demo and evidence

The /components/radios showcase demonstrates independent groups, horizontal/vertical orientation, Before/After labels, enum values, disabled and disabled-selected options, groups without visible legends, an initially unselected group, Persian RTL, EditForm validation/submission, plus inherited Class/Style/Tooltip, safe native attributes and a long wrapping option label.

See quality/evidence/issue-519/README.md for exact SHA, commands, renderer/build/browser results and limits. HtmlRenderer is not browser acceptance; forced-colors emulation is not native Windows Contrast Themes; AX-tree inspection is not spoken AT certification.

## Migration

No public CLR parameter, enum, callback, event, service, dependency or JS module is added. This is v3 documentation/demo/test coverage and a pointer-state correction. Existing 2.x source, styles, docs and packages remain unchanged. See migration impact M87.
