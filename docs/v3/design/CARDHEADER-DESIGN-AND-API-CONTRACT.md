# CardHeader design and API contract — Issue #512

> **Status: AI-reviewed engineering proposal; not an independent designer sign-off or pixel-diff baseline.** This work is isolated to `v3/issue-512-cardheader` and targets `bluent-v3`. The v3 component is not released.

## Design provenance

Owned design source: **Bluent v3 Design System**, Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.

- Page 105: **CardHeader anatomy, states & accessibility**, page ID `98b14eb3-7de9-80c9-8009-1a153519a1c1`
- Anatomy and public API board: `98b14eb3-7de9-80c9-8009-1a1587defcde`
- Composition, contextual actions and theme board: `98b14eb3-7de9-80c9-8009-1a158a8b0781`
- RTL, focus, responsive and accessibility board: `98b14eb3-7de9-80c9-8009-1a158d90f61e`

The boards are native editable Penpot shapes and text. They are engineering proposals and were reviewed against the current source/API. Roboto is used as a temporary canvas font because Segoe UI was not available in the connected font set. Exact typography, screenshot pixel-diff and independent human visual sign-off remain open.

## Product intent and Fluent 2 mapping

CardHeader is a composition primitive, not a standalone surface or control. Its visual hierarchy maps to Fluent 2 card composition: leading visual, strong primary content, lower-emphasis supporting content and an optional trailing action. The parent Card remains the surface, spacing/appearance owner and (when interactive) the only root interaction owner.

The design deliberately avoids inventing a direct size, appearance, selection, click or focus API on CardHeader. It preserves the five existing direct parameters and uses the shared Card stylesheet. The parent Card chooses Small/Medium/Large and Filled/FilledAlternative/Outline/Subtle.

## Source-backed API

| Parameter | Type | Default | Notes |
| --- | --- | --- | --- |
| Image | RenderFragment? | null | Optional leading slot |
| Header | RenderFragment? | null | Consumer-provided title/content |
| Description | RenderFragment? | null | Consumer-provided supporting content |
| Action | RenderFragment? | null | Optional trailing fragment |
| ContextualAction | bool | false | Adds contextual-action class; CSS controls visibility |

Inherited common members: Id (computed from unmatched id attribute), Class, Style, AdditionalAttributes and Tooltip members/lifecycle. The compiled API inventory remains the authority for exact inherited CLR declarations.

## Layout and ownership contract

- DOM order is Image, text wrapper (Header then Description), Action.
- Empty fragments omit their wrapper.
- Image and Action are non-shrinking; text content may shrink. The title ellipsizes; description wraps.
- CSS uses logical inline margins and start alignment. RTL changes inline placement through direction, not source order or keyboard order.
- ContextualAction hides Action only inside `(@media (hover: hover) and (pointer: fine))`, then reveals on parent Card hover or focus-within. Coarse/touch pointers do not match that hide rule.
- Header and Description remain caller-owned semantics. Interactive Action content needs its own accessible name and native keyboard contract.
- A Card containing an independent Action is static/composite (parent role=group), never a whole-card button, link or selectable root. CardHeader itself adds no interactive semantics.
- Card parent stylesheet owns dark theme focus ring, reduced-motion and forced-colors system color rules; no new CardHeader token or JavaScript is required.

## Implementation parity scope

Implementation: src/Bluent.UI/Components/CardComponent/CardHeader.razor; CSS: src/Bluent.UI/Styles/Components/_card.scss; demo route: src/Bluent.UI.Demo.Pages/Pages/Components/CardHeaders.razor (InteractiveAuto); shared showcase: CardHeaderShowcase.razor, reused by the production InteractiveServer probe.

Delegated review compares slot order, optional rendering, parent-controlled size/appearance, fine-pointer contextual visibility, focus-within reveal, touch availability, logical RTL flow and role ownership. Browser screenshots and AX-tree checks are still required before this can move to Review. Native Windows Contrast Themes, spoken screen-reader sessions and pixel-diff are not claimed by the Penpot boards.

## Decisions and exclusions

1. Preserve existing parameters and defaults; no API additions.
2. Preserve parent Card behavior and Card #452 ownership. #411 clickability findings are not duplicated in this child task.
3. Do not add header-level keyboard handling, focus trap, JS listeners, roving tabindex, automatic heading level or action button.
4. Do not claim the editable proposal represents independent designer approval. The parent Card retains responsibility for parent-surface theme/focus behavior.
