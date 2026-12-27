# BreadcrumbItem — v3 component record

> Unreleased Bluent v3 implementation for Issue #511 (accepted and merged into bluent-v3 by PR #617, merge commit 2335279a427cf53b3d8d1edd6f84873ef159b494), extended by Issue #765 with optional `OnClick` callback support. Existing 2.x consumers remain on the 2.x reference.

## Identity and provenance

| Field | Record |
|---|---|
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Source | src/Bluent.UI/Components/BreadcrumbComponent/BreadcrumbItem.razor(.cs) |
| Styles | src/Bluent.UI/Styles/Components/_breadcrumb.scss |
| Demo | /components/breadcrumbs — src/Bluent.UI.Demo.Pages/Pages/Components/Breadcrumbs.razor |
| Production SSR fixture | /compatibility/breadcrumbs-server |
| Renderer tests | tests/RegexSampleGeneratorTest/BreadcrumbItemRenderSemanticsTests.cs |
| Browser probe | scripts/quality/probe_v3_breadcrumbitem.mjs and scripts/quality/run_v3_breadcrumbitem.ps1 |
| Issue / branch | #511 (PR #617) and #765 (`v3/issue-765-breadcrumb-onclick`) |
| Integration target | bluent-v3 only |
| Root dependency | #467 owns root nav/ol, size, layout, scrolling and focus-safe inset |
| Design source | Bluent v3 Design System, Page 84 |
| Design boards | Anatomy/API 68e15949-3fec-800f-8009-13148e653e1f; states/interaction 68e15949-3fec-800f-8009-13148ff593c5; accessibility/themes/RTL 68e15949-3fec-800f-8009-13149210bcc0 |
| Design maturity | Three editable boards are AI REVIEWED · ACCEPTED after delegated source/design/API parity review. This is not an independent human sign-off or pixel-diff certification. |

See the [design/API contract](../design/BREADCRUMBITEM-DESIGN-AND-API-CONTRACT.md) for the decision record and Fluent 2 crosswalk.

## Purpose and ownership

BreadcrumbItem is one child in a root Breadcrumb navigation trail. It owns the semantics and output of that item; it does not own the containing navigation landmark, ordered list, trail sizing, direction context, overflow/scrolling, or root focus-safe scrollport.

- #467 / Breadcrumb owns the named nav, one ordered list, accessible-name forwarding, shared size, single-line layout, scrollport, logical direction context and root focus-ring clearance.
- #511 / #765 / BreadcrumbItem owns the ancestor destination link or callback button, current-page output and state, per-item icon treatment, decorative separator output, and preservation of the child’s inherited attributes.

The complete pattern must be validated on the combined root + child implementation. A passing child-only test does not certify the unmerged root scroll behavior.

## Source-backed public API

| Parameter | CLR type | Default | Contract |
|---|---|---|---|
| Title | string | Required | Visible item label; EditorRequired. |
| Href | string? | null | Non-empty destination renders a native ancestor anchor. |
| Target | string? | null | Forwarded to the native anchor only. It has no effect on a callback-only button or current item. |
| Icon | IconDefinition? | null | Optional leading icon. Decorative when the visible Title names the item. |
| OnClick | EventCallback | default | Optional click callback for in-app/state-driven navigation. When set without `Href`, renders a native `<button type="button">`. When set alongside `Href`, attaches `@onclick` to the native anchor. |

BreadcrumbItem inherits Id, Class, Style, AdditionalAttributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, and DisplayTooltipArrow from the shared Bluent base. The component adds no direct Disabled, Items, AriaLabel, Overflow, route-matching, density, item-size or keyboard callback API.

Unmatched attributes, id, class and style are applied to the owning li. The component-owned current-state attribute is emitted after unmatched attributes so that the semantic state cannot be replaced by a conflicting caller value.

## Native output contract

### Ancestor link (Href is non-empty)

- The item contains one native anchor with href and forwards the optional Target. If `OnClick` has a delegate, `@onclick` is also wired to invoke `OnClick`.
- The visible Title remains the link’s readable name.
- Optional item icons and the separator icon are decorative (aria-hidden="true").
- One following sibling separator li is emitted. It has aria-hidden="true" and class separator.
- The ancestor link retains native Tab/Shift+Tab and Enter behavior. No custom key handler or roving tabindex is added.

### Ancestor callback button (Href is null or empty, OnClick has a delegate)

- The item is not treated as the current page (`aria-current` is omitted, and class `current` is not added).
- The item contains one native `<button type="button">` wired to `OnClick`; `Target` is not forwarded.
- The visible Title supplies the button's accessible name; optional item icons and the separator icon remain decorative (`aria-hidden="true"`).
- One following sibling separator `li.separator[aria-hidden="true"]` is emitted.
- The button retains native Tab/Shift+Tab, Enter and Space activation with the same hover, active, focus-visible, forced-colors and reduced-motion styling as ancestor links.

### Current page (Href is null or empty and OnClick has no delegate)

- The item remains an li and carries aria-current="page".
- The visible title is a non-interactive span.current; it is not an anchor with a missing href or a button.
- The current item is not a keyboard tab stop and does not receive Target.
- No trailing separator is emitted after the current item.
- An optional icon remains decorative. The visible title is retained as the human-readable item content.

The current state is intentionally attached to the list item that owns the location in the ordered trail. Chromium’s browser AX inspection maps it as a list item with its visible static text; Chromium did not expose a distinct current property in the tested AX response. The DOM attribute is verified. This is not a spoken screen-reader announcement test.

## Separator and icon semantics

A separator is hierarchy decoration, not a destination, item label, or focus target. Its sibling li.separator with aria-hidden="true" is excluded from the accessibility tree, and its icon is also hidden. The correct class is separator (not the legacy misspelling seperator).

The optional item icon is hidden from assistive technology because the visible Title provides the name. If an application needs an informative icon that is not redundant with the title, that is a separate API/design decision rather than inferred behavior in this component.

## Styling, size and direction

- Item height and typography inherit the root’s Small / Medium / Large variables: 24px / 32px / 40px.
- The current text is visually semibold but remains selectable, non-interactive text.
- Ancestor links (`> .item > a`) and callback buttons (`> .item > button`) share identical hover, active, icon-swap, focus-visible, forced-colors and reduced-motion styles.
- Icon sizing follows the inherited root variables and logical inline spacing.
- Document direction is inherited. The separator chevron is mirrored for RTL by the root stylesheet.
- Root focus-visible rendering and its 5px scroll-safe inset belong to #467. This child does not add a competing focus ring or keyboard-scroll script.
- Existing theme variables are reused. No new design token or JavaScript module is introduced.
- Reduced-motion behavior is part of the link/button stylesheet. Native Windows 11 + Edge + production InteractiveServer High Contrast passed 17/17 assertions on the combined root+child preview; native spoken NVDA/Narrator/VoiceOver remains untested.

## Fluent 2 crosswalk and deliberate gaps

Reference: https://fluent2.microsoft.design/components/web/react/core/breadcrumb/usage.

Fluent 2 describes a non-wrapping hierarchy, native links or buttons (`BreadcrumbButton`) for previous levels, a non-link current location, decorative dividers, and additional treatments for constrained trails. Its broader model also discusses collapsed overflow menus, disabledFocusable entries and title truncation with tooltip support.

Bluent #511 / #765 implements native anchor and callback button semantics supported by the source API. It does not invent an overflow/ellipsis menu, Disabled/disabledFocusable state, title truncation, an item collection or a keyboard API. Those remain explicit product/API gaps requiring their own decision and coordination with #467.

## Validation ledger

Exact results and limitations are tracked in docs/v3/quality/evidence/issue-511/README.md. HtmlRenderer proves markup, not browser geometry or spoken AT output. Browser-emulated forced-colors/reduced-motion remain distinct from the separate native Windows High Contrast run (17/17) recorded in the evidence README. Chromium AX tree results are diagnostic and do not replace NVDA, Narrator or VoiceOver spoken testing.
