# Avatar — Fluent compatibility, design and API contract (#446)

> **Design accepted for implementation through the delegated product/maintainer decision.** This records an engineering decision, not a claim of separate human sign-off. The v3 implementation and its local Release/browser verification are complete on the isolated task branch; the review PR remains pending.

## Provenance

- Issue: [#446](https://github.com/vrassouli/Bluent/issues/446)
- Task branch: `v3/issue-446-avatar`, based on `bluent-v3`
- Source-owned design file: **Bluent v3 Design System**, Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Accepted design page: **68 · Avatar anatomy, variants & accessibility · #446 ACCEPTED** — `a83e5da0-ea5e-8019-8009-07add3ecfeae`
- Board 1 — anatomy and public API: `a83e5da0-ea5e-8019-8009-07ae059b8903`
- Board 2 — size, shape, content and color matrix: `a83e5da0-ea5e-8019-8009-07ae4894cab3`
- Board 3 — accessibility, interaction, theme and direction: `a83e5da0-ea5e-8019-8009-07ae50084a3f`
- Upstream reference: [Fluent 2 Avatar usage](https://fluent2.microsoft.design/components/web/react/core/avatar/usage)
- Related implementation reference: [Fluent Web Components Avatar](https://learn.microsoft.com/en-us/fluent-ui/web-components/components/avatar)
- All three native Penpot boards were exported and visually inspected. They are source-owned editable artifacts; export inspection is not a pixel-diff or independent human review.

## Verified legacy source surface

The current Avatar source is in `src/Bluent.UI/Components/AvatarComponent/`. Its public parameters are:

| Member | Type | Legacy behavior |
|---|---|---|
| `Initials` | `string?` | Explicit initials take precedence over name-derived initials |
| `Name` | `string?` | Split on spaces; first character from each non-empty token is concatenated |
| `ImageSource` | `string?` | Optional image source |
| `Icon` | `IconDefinition?` | Optional typed icon |
| `InitialsSeperator` | `string?` | Publicly misspelled separator property |
| `AutoColor` | `bool` | Deterministic palette selection based on initials |
| `OnClick` | `EventCallback` | Click callback |
| `Size` | `AvatarSize` | Defaults to `Size32`; values: 16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 96, 120, 128 |
| `Shape` | `AvatarShape` | Defaults to `Circle`; `Square` is available |
| `Color` | `ColorPalette?` | Explicit color takes precedence over `AutoColor` |
| `Popover` | cascading `Popover?` | On first render, registers this component as the Popover trigger |

Inherited surface: `Id`, `Class`, `Style`, `AdditionalAttributes`, and the base component lifecycle. There is no current `Value`/binding contract, no `ChildContent`, no `Presence` or `Activity` parameter, and no Avatar-owned service or JS API.

## Accepted product and API decisions

1. **Single content source and fallback.** Show one identity representation at a time: successfully loaded image; otherwise explicit initials, then name-derived initials; otherwise the typed icon; otherwise a neutral empty marker. An image error changes component state and reveals the next available representation. It must never hide the root or leave an empty target. This replaces the current simultaneous image/initials/icon layering and inline `onerror` style mutation.
2. **Accessible name.** The root owns the accessible name. Precedence is caller-provided `aria-label`, then `Name`, then displayed `Initials`. The inner image uses empty alt and is hidden from the accessibility tree; the inner typed icon is decorative. Do not introduce a second `Alt` parameter: `Name` identifies the person/entity while callers can override the accessible label with the standard `aria-label` attribute. When there is no meaningful accessible name, a static avatar is decorative rather than an unnamed image; an interactive icon-only avatar requires a caller-provided `aria-label`.
3. **Static vs interactive root.** A static Avatar stays non-focusable and uses image semantics only when it has an accessible name. When `OnClick` is supplied or a cascading Popover owns the trigger, render a native `button type="button"`. Use the native Enter/Space activation model and a visible keyboard focus indicator. Do not emulate a button using a clickable `div` or a synthetic `role=button`.
4. **Separator compatibility.** Add correctly spelled `InitialsSeparator`. Retain `InitialsSeperator` as a compatibility alias, mark it obsolete for new usage, and give `InitialsSeparator` precedence when both are supplied. Existing v2 consumers remain unchanged; migration guidance points to the corrected spelling.
5. **Name/initials behavior.** Keep explicit `Initials` ahead of initials derived from `Name`. Keep the deterministic legacy AutoColor algorithm unless an explicit source compatibility defect requires a separately documented correction. `Color` wins over `AutoColor`.
6. **Shape and size.** Keep all 14 existing sizes and the Circle/Square options. Circle is the person presentation; Square is the group/team presentation. Preserve the legacy default of Size32 and Circle.
7. **Presence and activity.** Do not add `Presence`, `Activity`, live-region, or badge-slot API in this issue. Status is separate from identity and can be composed by the host around Avatar; small presence indicators need a text alternative elsewhere. Activity ring remains deferred until there is an owned token and component contract.
8. **Theme and color ownership.** Use the existing theme source roles and #418-owned tokens. Do not hardcode a new global palette or add tokens in #446. Verify light/dark and forced-colors behavior without assuming the illustrative Penpot swatches are production token values.
9. **Compatibility.** Preserve inherited attributes, caller IDs/classes/styles, Color/AutoColor precedence, and the Popover relationship. Do not add a new JS dependency, service, or disposal path unless source analysis proves one is required.
10. **No arbitrary child markup.** Keep Avatar's content model explicit; no ChildContent is introduced. Hosts compose any status/label/group UI around the Avatar.

## Fluent 2 crosswalk

| Topic | Fluent 2 direction | Bluent v3 decision |
|---|---|---|
| Person/group shape | Circular people; square group avatars | Circle/Square retained and documented with those roles |
| Identity representation | Image, initials, or icon | One active content representation with a deterministic fallback chain |
| Presence | Separate status indicator | Host composition; no Avatar-specific Presence property |
| Activity ring | Separate visual status | Deferred from base Avatar |
| Accessibility | Meaningful name for informative Avatar; decorative internals | Root accessible name; hidden inner image/icon; static and interactive semantics differ |
| Interaction | Static avatar is not inherently a control | Native button only for OnClick/Popover |
| Image failure | Preserve a meaningful visual fallback | State-driven Blazor fallback, not direct inline DOM mutation |
| Web Components | Includes its own alt/link/badge API surface | Reference only; do not copy framework-specific properties verbatim |

Fluent 2 and Fluent Web Components are related but not identical APIs. The Bluent extension boundary is explicit: existing palette/AutoColor and Popover integration remain Bluent-owned; no Presence/Activity or ChildContent expansion is introduced here.

## Design contents

Page 68 contains three editable boards:
- **Anatomy and public API:** root anatomy, content fallback order, person/group shape distinction, verified API surface and interaction boundary.
- **Variant matrix:** all 14 size values, both shapes, image/initials/icon/empty fallback examples, and representative explicit/automatic color behavior.
- **Accessibility and responsive contract:** static vs native-button semantics, image loading/error/empty states, light/dark, forced-colors intent, LTR and Persian RTL specimens, and keyboard expectations.

The boards are labeled `DESIGN ACCEPTED · #446`. Their color swatches are explanatory examples, not new #418 tokens. Visual export inspection confirmed all boards fit their bounds and the corrected fallbacks and RTL specimen render.

## Known source gaps addressed by implementation

- The current Razor renders initials, icon, and image concurrently and relies on absolute CSS stacking.
- Failed image handling is an inline `onerror` style write that only hides the image; it does not transition to an explicit fallback state.
- The inner image has no `alt` handling and the root does not provide an accessible name from `Name`.
- The root is currently a clickable `div` with no native button semantics, tab stop, or keyboard activation.
- The public `InitialsSeperator` property is misspelled.
- The existing demo does not verify image error/fallback, caller keyboard interaction, and accessible-name precedence.

## Implementation acceptance checklist

- [x] Inventory of legacy public parameters, types, enums, defaults, inherited attributes, markup, styles, demo and documentation.
- [x] Fluent 2 / Web Components crosswalk and deliberate Bluent extension boundary.
- [x] Editable source-owned Penpot page 68 with three boards, full sizes, shape/fallback states, accessibility, theme, forced-colors intent and RTL.
- [x] Implement deterministic content selection and Blazor-owned image failure fallback.
- [x] Emit an accessible root name when informative; keep inner media decorative and avoid duplicate announcements.
- [x] Use native button semantics only for OnClick/Popover; verify keyboard activation, focus and actual Popover opening.
- [x] Add `InitialsSeparator` while preserving the obsolete legacy alias and precedence.
- [x] Cover all 14 sizes, both shapes, AutoColor/Color precedence and image/initials/icon/empty states in the demo and tests.
- [x] Update canonical v3 component docs, targeted component Skill/router, migration row M33, release notes, and Epic #416 ledger.
- [x] Exact-head Release build/tests, real browser matrix, visual snapshots and browser keyboard/accessibility/RTL checks pass with retained evidence.
- [ ] Create PR targeting `bluent-v3`; move the Project #5 item to Review only when PR and evidence are ready. Move to Done only after integration.

## Evidence boundary

Design is accepted for this issue through a delegated product/maintainer decision; no separate human approval gate is required. Penpot exports were visually inspected. Focused renderer tests passed 15/15; full Release solution build passed with 0 warnings/errors; full solution tests passed 387/387; Chrome/Edge × WebAssembly/production-published InteractiveServer passed 80/80 (20 per cell), including actual Popover opening, image failure fallback, pointer/Enter/Space activation, AX names, RTL, forced-colors emulation and 320px reflow. Eight browser screenshots and four JSON reports are retained under docs/v3/quality/evidence/issue-446/. Native OS high-contrast and spoken screen-reader output were not run; no native OS/AT or pixel-diff certification is claimed.
