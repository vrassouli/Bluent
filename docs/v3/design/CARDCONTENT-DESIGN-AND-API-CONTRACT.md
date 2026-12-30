# CardContent — design and API contract (#513)

## Decision summary

CardContent is the body slot within the existing Card composition. It is not a separately styled surface or independent interactive widget. Preserve the one-parameter public contract and keep spacing, surface appearance, theme, state and root interaction with the parent Card.

## Owned design source

- Penpot file: **Bluent v3 Design System**, ID b64f6665-c9ab-80b5-8008-c4ac99d9d000.
- Page 107: **107 · CardContent anatomy, behavior & responsive · #513**, ID 9496bca2-43d8-8054-8009-1a8fb6fb95b2.
- Editable board — anatomy and public API: 9496bca2-43d8-8054-8009-1a8fb71d2453.
- Editable board — parent size and appearance: 9496bca2-43d8-8054-8009-1a8fb90e44ce.
- Editable board — content flow, direction and accessibility: 9496bca2-43d8-8054-8009-1a8fbd235cc1.
- Editable board — theme inheritance and interaction boundaries: 9496bca2-43d8-8054-8009-1a915218c175.
- Native editable component Variant Container — parent size, Small / Medium / Large: 9496bca2-43d8-8054-8009-1a912faaa717.
- Native editable component Variant Container — parent appearance, Filled / FilledAlternative / Outline / Subtle: 9496bca2-43d8-8054-8009-1a913b7bbe0e.

These are editable engineering proposals and delegated AI review artifacts, not independent human designer sign-off, typography approval or pixel-diff certification. Roboto is a temporary preview font. Variant containers explicitly model the parent Card context; they do not represent CardContent properties.

## Anatomy and public API

| Element | Source-backed contract |
|---|---|
| Root | One div with card-content class |
| Content | ChildContent: RenderFragment?, default null |
| Identity | Inherited/computed base Id |
| Common attributes | Inherited Class, Style, AdditionalAttributes |
| Tooltip | Inherited Bluent UI base properties; no slot-owned focusability |
| Own ARIA role | None |
| Own tab stop / keyboard behavior | None |
| Own interaction / state | None |
| Own size / appearance / theme API | None |

Markup is a direct fragment projection. An omitted or empty fragment leaves an empty wrapper and never synthesizes placeholder copy.

## Parent ownership contract

- Parent Card Size remains Small (8px), Medium (12px, default) or Large (16px).
- Parent Card Appearance remains Filled (default), FilledAlternative, Outline or Subtle.
- Parent Card Orientation, flex composition, surface tokens, focus-visible state, active/selected/disabled state, hover/pressed states, Dark mode, forced-colors and reduced-motion behavior remain parent-owned.
- CardContent has no CSS file, JavaScript module, localization resource, public enum, token family or dependency.
- Existing .bui-card > .card-content CSS owns shrinkability, zero margin and overflow wrapping: min-inline-size: 0; margin: 0; overflow-wrap: anywhere.

## Interaction and accessibility contract

The parent Card has four existing semantic modes: static/composite group, whole-card button, selectable checkbox and native link. Disabled action/link states are also parent-owned; a disabled action is excluded from keyboard focus and a disabled link retains link identity without a navigable href. CardContent always remains a plain child wrapper. In a static group, caller-provided Buttons and Links remain independently interactive and follow DOM order. In button/checkbox/link modes, do not nest interactive descendants in the Card root. CardContent never duplicates the parent role, tabindex, checked state or keyboard handler.

Caller content is responsible for correct heading hierarchy, accessible names, control labels, link destinations and any validation/status announcements. The slot forwards dir, lang, ARIA and data attributes without interpreting them. RTL changes inline presentation, not DOM or keyboard order.

The inherited Tooltip parameters do not make a plain CardContent wrapper focusable. Tooltip reachability belongs to the parent Card's own focus contract or to an explicitly focusable caller-owned descendant.

## Fluent 2 principles

Use a neutral content region within a Card-owned surface; keep hierarchy and readable spacing with the parent. Avoid adding an arbitrary private content panel, shadow, focus ring, role or animation to a slot which is semantically only a wrapper. Respect logical direction and reflow long strings instead of forcing horizontal scrolling.

## Implementation parity checklist

- [x] Direct parameter surface matches the existing source: ChildContent only.
- [x] Root wrapper, class composition and forwarded base attributes are documented.
- [x] Parent Card owns sizes and appearances.
- [x] Parent Card owns the semantic interaction model and keyboard behavior.
- [x] RTL, DOM order, long-content wrapping and child-native semantics are specified.
- [x] Demo and focused renderer coverage represent the composition contract.
- [ ] Browser runtime matrix and exact-head hosted checks must be recorded before merge.
- [ ] Native OS contrast themes, physical touch hardware and spoken screen-reader acceptance remain separate tests; do not claim them from browser emulation or AX tree checks.

## Release boundary

The work remains isolated to v3/issue-513-cardcontent targeting bluent-v3. No stable Dev / main, 2.x source, NuGet package, tag or deployment is changed. The existing 2.x consumer API remains authoritative until a separate v3 release.
