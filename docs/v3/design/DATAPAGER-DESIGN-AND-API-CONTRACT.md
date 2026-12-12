# DataPager design and API contract — Issue #476

## Design provenance

- Working file: [Bluent v3 Design System — Figma fallback](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc)
- Page: `0:1` — `00 · Foundation research (#417)`
- Anatomy/API board: `491:204` — [open board](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=491-204)
- States/responsive board: `491:312` — [open board](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=491-312)
- Accessibility/ownership board: `491:447` — [open board](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=491-447)
- Penpot was unavailable in the active session: the supplied URL opened the login page on Dev01. Figma is the repository-authorized fallback. These boards are AI-authored proposals and AI-reviewed; they are not an independent human designer signature or pixel-diff certification.

## Design decisions

1. Compose existing Bluent Buttons and ButtonGroups. Preserve the 18 direct public parameters; do not add a page-size, total-item, fetch, loading, empty, error, or virtualization API.
2. Keep two navigation modes distinct. Callback mode uses native buttons and awaits `PageChanged`; URL mode uses native anchors and the exact `PageQueryParameter` query key.
3. The host owns the bound page and data lifecycle. An unbound callback-mode pager may keep local page state, but never writes to the `Page` parameter.
4. Keep one `aria-current="page"`, a named navigation landmark, and localized names for icon-only boundary controls. A consumer-provided `aria-label` / `aria-labelledby` wins.
5. Normalize page input into the available page range. Render no nav for `PageCount <= 0`. Bound the effective page-number window to 1–100 to prevent pathological caller input from creating a huge DOM.
6. Keep first/previous controls disabled at the beginning and next/last disabled at the end. Native anchors remain anchors for URL navigation when available.
7. Use a centered page window where possible; shift/backfill at both ends and render every page for short ranges.
8. Use existing Button semantic styles and focus contract. The current page uses Primary appearance; directional icons mirror in RTL; page numbers retain ascending order.
9. Responsive containment belongs to the pager root and its groups: wrap instead of clipping or hiding configured numbers.
10. Loading, empty, error, results count, page size, fetching, cancellation and virtualization remain host/DataGrid responsibilities.

## Source/API crosswalk

The direct parameters are the 18 entries in [the canonical DataPager v3 reference](../components/data-pager.md). The implementation adds no new public parameter or enum value. Inherited members include the normal Bluent component base and Tooltip contract.

| Concern | Bluent implementation contract | Fluent/WAI-ARIA rationale |
|---|---|---|
| Navigation root | Native named `nav` landmark | Exposes navigation as a landmark, with consumer naming override. |
| Current page | `aria-current="page"` on exactly one page control | Communicates current position independently of focus. |
| Callback controls | Native Button semantics | Native keyboard activation and shared Bluent focus/disabled behavior. |
| URL controls | Native anchors with `href` | Keeps browser history, deep links, and open-in-new-tab behavior. |
| Page window | Bounded numeric buttons, full at both edges | Predictable number of focusable controls and stable visual position. |
| RTL | Logical wrapping plus mirrored directional icons | Maintains ascending numeric order while arrows follow visual direction. |
| Data lifecycle | Consuming view/DataGrid | Navigation is not a data source or async provider. |

## Acceptance parity checklist

- [ ] Rendered markup matches the anatomy/API board.
- [ ] Beginning, middle, end, and short page ranges match the state board.
- [ ] Light, dark, forced-colors, LTR/RTL, and narrow viewport behavior match the corresponding design decisions.
- [ ] Keyboard/focus, current-page semantics, icon-only naming, custom accessible naming, and URL behavior match the accessibility board.
- [ ] Chrome/Edge × WebAssembly/production InteractiveServer runtime evidence is retained on the exact PR head.

An AI design review pass is not a substitute for implementation parity evidence or native spoken assistive-technology testing.
