# Tag — Fluent 2 design and API contract (#447)

> Unreleased task-specific design/API proposal. Owned source: src/Bluent.UI/Components/TagComponent/. Public v3 status remains experimental until the normal issue and PR gates complete.

## Decision summary

A Tag represents a selected value, not a system-generated status. Adopt the Fluent 2 distinction:

1. **Static Tag:** informational text; no implied selection, button role, or tab stop.
2. **Dismissible Tag:** the entire Tag is one native dismiss button. The X glyph is visual/decorative, not a second nested button.
3. **Primary-action Tag (Bluent compatibility extension):** when OnClick exists without Dismissable, the whole Tag is a native primary-action button.
4. **InteractionTag:** when both OnClick and Dismissable exist, expose independent primary and dismiss native sibling buttons. Never nest controls.

This preserves the existing API while removing the prior unlabeled icon-only dismissal affordance. OnDismiss continues to signal intent; the consumer owns collection state and removal.

## Owned Penpot source

File: **Bluent v3 Design System** (b64f6665-c9ab-80b5-8008-c4ac99d9d000)

Page 69: 2d867da4-b22b-803b-8009-07cc76a3daf6

- Anatomy/API board: 2d867da4-b22b-803b-8009-07cc76cc35e0
- Visual states, density and themes: 2d867da4-b22b-803b-8009-07cc7a6aa29e
- Accessibility, RTL and responsive: 2d867da4-b22b-803b-8009-07cc81141161

The page and boards are editable native Penpot shapes. Exports were inspected. They carry AI REVIEWED · V3 PROPOSAL; this is not a claim of independent human approval, exact pixel parity, or native OS/AT acceptance.

## Fluent 2 crosswalk

Reference: https://fluent2.microsoft.design/components/web/react/core/tag/usage

Fluent 2 guidance positions Tag for user-selected values, distinguishes static/dismissible Tag from InteractionTag, says the primary InteractionTag action should relate directly to its object, and treats dismissal as its secondary action. It recommends wrapping/reflow and avoiding truncation. Bluent's implementation follows those semantic distinctions but retains its source-compatible OnClick/Dismissable parameters and one existing density tier.

| Topic | Design decision | Implementation |
|---|---|---|
| Meaning | User-selected value | Title stays required |
| Static | Not actionable | div/text; no role, tabindex or live region by default |
| Dismissible | One action for the selected value | One native button root with localized name Dismiss {Title} |
| InteractionTag | Primary action + secondary dismissal | Root wrapper with two sibling native buttons |
| Primary-action-only | Existing Bluent extension | Native button root |
| Dismiss callback | Consumer-owned state | OnDismiss callback only; no component-side deletion |
| Text | Must remain understandable | dir=auto; wrap, do not truncate |
| Icon | Supporting visual | Typed IconDefinition?, hidden from AT |
| Density | Current Bluent baseline | One Medium / 32px treatment; no new enum |
| Overflow / picker | Separate composition | No TagGroup/TagPicker/overflow or input APIs |

## Source API inventory

Direct parameters from Tag.razor.cs:
- Title: string (required)
- Dismissable: bool (false)
- Icon: IconDefinition? (null)
- OnClick: EventCallback (unassigned)
- OnDismiss: EventCallback (unassigned)
- DismissButtonAriaLabel: string? (null; additive)

Inherited from BluentUiComponentBase and BluentComponentBase:
Id, Class, Style, AdditionalAttributes, IsDisabled derived from native disabled attributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow, state refresh and tooltip disposal lifecycle.

Dependencies:
- IStringLocalizer<TagResources> with default and fa-IR resource files.
- Existing FluentIcons.Dismiss glyph.
- Shared Bluent tooltip service only when Tooltip/TooltipContent is supplied.
- No new JS, storage, state container or external package.

## Accessibility contract

- Static Tag: no focus stop unless a tooltip needs the inherited focus trigger.
- Single-action Tag: native button is the focus target; never add a second wrapper tab stop.
- InteractionTag: exactly two sibling buttons in DOM order (primary, dismiss).
- Native Enter/Space behavior; no synthetic role=button or custom key listeners.
- Accessible dismissal name: caller override, else localized Dismiss {Title}; the visible dismiss glyph is aria-hidden.
- Leading icon is decorative and the text label is retained.
- Native disabled is propagated to all action buttons and event handlers guard disabled state.
- Caller tabindex wins over automatic tooltip focusability.
- dir=auto isolates mixed-script labels; CSS logical properties position the dismissal affordance for LTR and RTL.
- Focus indicators use :focus-visible and the shared focus bridge; avoid new token names before #418 approval.
- Reduced-motion and forced-colors CSS fallbacks are implemented, but browser emulation is not native Windows contrast testing.

## Theme/layout

- Uses current approved theme variables; does not consume draft #418 semantic aliases.
- Light and dark use the same semantic token slots.
- One 32px density only; 16px optional icon; 32px dismiss affordance.
- Intrinsic width, max-inline-size:100%, and wrapping support narrow hosts.
- Avoid text-overflow, ellipsis and clipping.
- Neutral surfaces only; no status palette or new Danger/Success semantics.
- RTL uses logical inline-start/inline-end; text uses dir=auto.

## Migration decision

No existing direct parameter is removed or renamed. DismissButtonAriaLabel is additive. The interaction DOM is deliberately corrected: a dismissible Tag has one native button for its full surface, and InteractionTag has two sibling buttons. Consumers depending on private descendant selectors or prior unlabeled X markup should re-check markup; no public parameter migration is needed. Existing 2.x references/assets/packages remain unchanged.

## Acceptance boundaries

Required before Review/Done:
- Exhaustive source/API inventory and negative tests.
- Full runnable showcase, keyboard + callback semantics.
- Actual Chrome/Edge × WebAssembly/production InteractiveServer browser matrix, including 320px, RTL, themes, disabled, long text, accessible names and tooltip.
- Docs, task Skill, migration row, changelog and issue/PR links.
- Full Release build/test, docs/Skill/link guards, exact-head CI.
- Qualitative Penpot parity review with recorded limitations.

Do not claim spoken NVDA/Narrator/VoiceOver, native Windows Contrast Themes, blanket WCAG 2.2 AA, pixel-diff certification, or full #421 family acceptance unless those specific checks run.
