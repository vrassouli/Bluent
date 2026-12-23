# CardPreview — design and API contract (#515)

> **Integrated into `bluent-v3` via PR #690 · delegated AI review complete.** The Penpot board remains an editable engineering proposal, not independent human designer sign-off or pixel-diff certification.

## Provenance

- Owned file: Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000.
- Page 114: 9496bca2-43d8-8054-8009-1b383265fd75.
- Design board: 9496bca2-43d8-8054-8009-1b38566a3f86 — CardPreview — Design & Acceptance.
- Entry: [open the Bluent v3 Penpot workspace](https://penpot.matemcp.com/?screen=workspace&team-id=b64f6665-c9ab-80b5-8008-c3c17dfc1705&file-id=b64f6665-c9ab-80b5-8008-c4ac99d9d000).

The page contains editable anatomy, variant, media/Logo overlay, theme, responsive, RTL and accessibility matrices. These are engineering design proposals; no independent designer signature or pixel-diff certification is claimed.

## Decision summary

| Concern | Decision | Owner |
|---|---|---|
| Direct API | Keep exactly ChildContent and Logo, both nullable RenderFragments | CardPreview |
| Root semantics | One plain div.card-preview; no role, tab stop or events | CardPreview |
| Preview media | Preserve caller source order, dimensions and alternative text | Consumer |
| Fit | Constrain common direct media to preview inline size; use block layout | CardPreview CSS |
| Clip | Clip overflow within preview bounds; do not force crop or aspect ratio | CardPreview CSS |
| Vertical extent | Intrinsic/caller-defined content height; no private ratio | Consumer |
| Horizontal extent | Existing parent Card slot remains 64 × 64px | Card |
| Logo | Optional nested overlay, 32 × 32px at 12px logical inline-start/block-end | CardPreview CSS |
| Surface / border / shadow | Preserve parent Card appearance, radius and elevation | Card |
| Size / orientation | Preserve parent Card's existing size and orientation axes | Card |
| Focus / keyboard / ARIA | Parent Card remains the only owner | Card |
| Theme / forced colors / reduced motion | Reuse parent Card and host token policies | Card / host |

## Anatomy

The preview is a media container with two independent optional fragments. ChildContent is emitted first. If Logo is present, it is emitted as a positioned child after the content. The Logo's own accessible name is consumer-owned.

Clipping is constrained to the preview viewport. The component must not silently crop to a chosen focal point, set a new aspect ratio, add a placeholder, or rewrite the supplied media.

## Parent contexts

| Parent context | Preview behavior | Interactive owner |
|---|---|---|
| Static/composite Card | Media region and optional Logo; sibling buttons/links may remain independently operable | Native child controls |
| Whole-card action | Preview stays presentational inside the Card action surface | Card root |
| Selectable Card | Preview does not expose checkbox state | Card root |
| Link Card | Preview does not create a second link | Card anchor |
| Disabled Card | Preview does not create a disabled state or focus stop | Card root |

Interactive descendants must not be nested inside a whole-card action, selectable Card or Card link. Use a static/composite Card when the card includes separate actions.

## Layout and direction

- Vertical Preview can bleed to the parent's inline edges using the existing negative logical margins. When it is the first Card child, its leading corners track the parent's radius.
- Horizontal Preview uses the existing 64 × 64px parent slot and rounds its inline-start corners.
- overflow: hidden clips the media and Logo to the preview viewport.
- max-inline-size: 100% prevents common media elements from expanding the preview beyond the available inline size.
- No object-fit, image height, crop location or ratio is prescribed; the caller controls those choices.
- Logical radii and offsets mirror in RTL without changing fragment, DOM or keyboard order.

## State, theme and accessibility matrix

There are no CardPreview-owned hover, pressed, selected, disabled, focus-visible, busy or error states. Any parent Card interaction state remains visible through the Card root. Media accessibility is supplied by the caller: meaningful images require useful alternative text; decorative visuals should be hidden from the accessibility tree.

Dark/brand colors come from existing tokens. The component adds no private theme variables, shadow, border, focus ring, transition, JavaScript or localized text.

## Fluent 2 mapping

Fluent 2's React Card family treats CardPreview as a media slot with an optional Logo slot. Bluent retains this composition boundary but keeps the current RenderFragment API and Bluent's existing parent-owned Card semantics. No React-only focusMode is introduced.

## Source findings and open verification

- Existing source declares two nullable RenderFragment parameters and a plain wrapper.
- The old parent CSS already supplies the 64 × 64 horizontal geometry, 32 × 32 logo size and 12px logical logo offsets.
- The historical #411 reference concerns the parent Card / ActionCard clickable/selectable non-link semantics; it does not identify a separate CardPreview bug. Parent Card semantics are verified in #452 and are covered again by #515 parent-context tests.
- The clipping/fit enhancement is a CSS-only implementation decision. Browser geometry must confirm that logo overlay, horizontal sizing, vertical full-bleed corners, parent surface and 320px RTL reflow remain correct.

Review limits remain explicit: Chromium AX inspection is not spoken screen-reader acceptance; browser forced-colors emulation is not native Windows Contrast Themes; screenshots alone are not a pixel-diff baseline or independent designer approval.
