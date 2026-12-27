# BreadcrumbItem — design and API contract (#511 / #765)

> Unreleased v3 child component, accepted into bluent-v3 through PR #617, and extended by Issue #765 with optional `OnClick` callback support. The existing public API and root ownership boundary are preserved.

## Decision summary

1. An ancestor item with a non-empty `Href` renders a native anchor and forwards optional `Target` (and invokes `OnClick` if also supplied).
2. An ancestor item with a null/empty `Href` and a supplied `OnClick` delegate renders a native `<button type="button">` for in-app/state-driven navigation; `Target` is not forwarded and `aria-current` is omitted.
3. A current item with a null/empty `Href` and no `OnClick` delegate renders non-interactive text inside its owning `li`; the `li` carries `aria-current="page"`. Never render an anchor without an `href` for the current page.
4. An ancestor’s following separator is a separate decorative sibling list item with `aria-hidden="true"` and class `separator`. The current item has no following separator.
5. Visible title text supplies the item’s accessible name. Optional icons and separators are decorative and hidden from assistive technology.
6. Native Tab/Shift+Tab, Enter (and Space for buttons) semantics remain. No arrow-key, roving-tabindex, custom activation or keyboard-scroll logic is added.
7. Item attributes remain on the owning list item. Direct parameters are `Title`, `Href`, `Target`, `Icon` and `OnClick`; common base and Tooltip members remain inherited.
8. Shared size, direction, root landmark, root scrollport and root focus-ring clearance are owned by #467. Do not duplicate root-level styles or APIs.

## Owned Penpot source

File: Bluent v3 Design System (b64f6665-c9ab-80b5-8008-c4ac99d9d000)

Page 84: 68e15949-3fec-800f-8009-13148e3b2284

- Anatomy / public API: 68e15949-3fec-800f-8009-13148e653e1f
- States / separators / interaction: 68e15949-3fec-800f-8009-13148ff593c5
- Accessibility / themes / RTL / integration: 68e15949-3fec-800f-8009-13149210bcc0

The boards are native editable Penpot objects. They were exported, visually inspected and compared with source DOM/API. All three are labelled AI REVIEWED · ACCEPTED after delegated source/design/API parity review. This is not an independent human design signature or pixel-diff certification. Native Windows 11 + Edge + production InteractiveServer High Contrast passed 17/17 assertions on the combined preview; native spoken screen-reader output remains untested. Issue #765 reuses the exact same visual states, geometry and tokens for `<button type="button">` as for `<a>`.

## Fluent 2 crosswalk

Reference: https://fluent2.microsoft.design/components/web/react/core/breadcrumb/usage

| Topic | Fluent 2 guidance | Bluent #511 / #765 decision |
|---|---|---|
| Ancestor link | Native link | Native anchor using `Href` and `Target`. |
| Ancestor action | `BreadcrumbButton` | Native `<button type="button">` when `OnClick.HasDelegate` and `Href` is empty (#765). |
| Current | Visible non-link current location | `span.current` within `li[aria-current="page"]`; never an href-less anchor. |
| Separator | Decorative divider | Sibling `li.separator[aria-hidden="true"]`; inner glyph also hidden. |
| Icon | Optional leading visual | Existing `IconDefinition?`; decorative when `Title` supplies the name. |
| Overflow | Collapsed menu can be used for constrained trails | Not implemented: #467 public API has no approved Items or disclosure contract. |
| Disabled focus | Fluent discusses disabledFocusable patterns | Not implemented: existing item API has no Disabled parameter. |
| Truncation | Fluent may use constrained title/tooltip treatment | Not implemented: Title remains visible and no character limit is added. |

These omitted Fluent 2 patterns are deliberate product/API boundaries, not claims of feature parity.

## Ownership and markup contract

The intended semantic structure is:

`nav aria-label="Breadcrumb" > ol > ancestor li/(a|button) > decorative separator li > current li aria-current="page"/span`.

The parent Breadcrumb component owns nav, ol, accessible-name forwarding, size, one-line layout, scrollport and focus-safe inset. BreadcrumbItem owns the child item, current state, optional item icon, and separator after ancestors.

Current state is computed from `string.IsNullOrEmpty(Href) && !OnClick.HasDelegate`. Whitespace-only strings are not normalized by this implementation; they remain a supplied `Href` value. No route service or path matching is used.

## Accessibility contract

- Exactly one current list item in a valid trail.
- The current node is not a link or button and is not focusable.
- `aria-current="page"` exists on the current `li`.
- Previous locations are native links (`<a>`) or native buttons (`<button type="button">`); `Target` is forwarded only on links.
- Each separator is outside the accessibility tree and is never tabbable.
- Item icons are hidden from assistive technology when visible Title provides the name.
- No extra Tab stop, arrow-key behavior, focus trap or JS lifecycle.
- The current item's Chromium AX representation was inspected. The browser maps the item to a list item and exposes its title as static text, but did not expose a distinct current property in the captured AX API response. DOM semantics are tested; spoken announcement remains an explicit AT acceptance gate.

## Styling and layout

- Reuse parent-provided `--bui-breadcrumb-*` size variables.
- Current content is semibold non-interactive text with the same item dimensions as ancestor links/buttons.
- Ancestor `<button type="button">` shares the exact hover, active, icon-swap, `:focus-visible`, `forced-colors` and `prefers-reduced-motion` rules as `<a>`, with `appearance: none` and `cursor: pointer`.
- Keep icon spacing logical and inherit document direction.
- Root separator chevron mirroring and the root 5px scroll-safe focus inset remain #467 responsibilities.
- Change the old seperator style selector to the correctly spelled separator class used by the semantic node.
- Do not add a new theme token, Tooltip service, JS file, size parameter or disabled/overflow styling API.

## Required verification

- HtmlRenderer: current non-link, current ARIA, target rules, `OnClick`-only native button, `Href` + `OnClick` anchor, callback invocation, decorative separator/icons, inherited attributes, exact direct API.
- Browser: Chrome/Edge × WebAssembly/production InteractiveServer; native Tab traversal, accessibility tree mapping, item sizes, RTL, 320px layout, reduced-motion and browser-emulated forced-colors.
- Combined integration: run the same checks against the #467 root implementation, including its 5px focus-safe scrollport at both horizontal edges.
- Native Windows High Contrast was validated separately (17/17); spoken NVDA/Narrator/VoiceOver remains an outstanding validation boundary.
- Full Release solution build/test, docs/Skill/link/public-inventory guards and exact-head hosted CI.
