# MenuDivider — design and API contract (#526)

## Ownership and provenance

- Issue: [Bluent #526](https://github.com/vrassouli/Bluent/issues/526)
- Implementation PR: [#694](https://github.com/vrassouli/Bluent/pull/694), final head `
- Canonical reference: [MenuDivider v3](../components/menu-divider.md)
- Evidence: [issue #526 evidence ledger](../quality/evidence/issue-526/README.md)
- Migration: [M96](MIGRATION-IMPACT-LEDGER.md)
- Source: `src/Bluent.UI/Components/MenuListComponent/MenuDivider.cs`
- Styles: `src/Bluent.UI/Styles/Components/_menu-list.scss`
- Demo: `src/Bluent.UI.Demo.Pages/Pages/Components/Menus.razor`
- Tests: `tests/RegexSampleGeneratorTest/MenuDividerRenderSemanticsTests.cs`

## Owned Penpot design

Editable design lives in the connected **Bluent v3 Design System** Penpot file, not in the read-only Fluent community reference.

- File: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page 118 — `MenuDivider anatomy, states & accessibility · #526`: `a65f3fc3-f6d0-80b7-8009-1c90c4205c11`
- Board 1 — `Anatomy & public API`: `a65f3fc3-f6d0-80b7-8009-1c90d431dd08`
- Board 2 — `Visual states & composition`: `a65f3fc3-f6d0-80b7-8009-1c90eebf6cc1`
- Board 3 — `Accessibility, keyboard & RTL`: `a65f3fc3-f6d0-80b7-8009-1c90f190aee4`

The three boards are editable engineering design artifacts created for this issue. The design is reviewed against source and implementation in this task; it is not an independent human designer signature or pixel-diff certification.

## Design decision

**MenuDivider is a decorative visual separator, not a semantic separator or group.** It renders one `div.menu-divider[aria-hidden="true"]` and intentionally does not expose `role="separator"`, `role="menuitem"`, accessible-name, `tabindex`, events, or orientation/size/inset variants. This follows the visual-only MenuDivider approach in Fluent 2 while keeping meaningful group headings with `MenuItemGroup` (#527). The upstream guidance states that separators used only for visual rhythm should be hidden from screen readers, and recommends MenuDivider for visual distinction between menu groups: [Fluent 2 Divider accessibility guidance](https://fluent2.microsoft.design/components/web/react/core/divider/usage) and [Fluent 2 Menu grouping guidance](https://fluent2.microsoft.design/components/web/react/core/menu/usage).

The caller cannot override the decorative contract through unmatched attributes. Filter `role`, `tabindex`, `aria-hidden`, `contenteditable`, `accesskey`, and `on*` event attributes. Preserve the inherited identity/style contract (`Id`, `Class`, `Style`) and safe attributes such as `data-*` and `title`.

`MenuList` (#462) owns all menu navigation. Its direct-child navigation logic considers visible `role="menuitem"` elements; MenuDivider is deliberately not a navigable item and contributes no keyboard handler or focus stop. #527 owns logical grouping and group headers. `ToolbarDivider` retains its independent primary-toolbar separator behavior; only the Toolbar Overflow composition uses MenuDivider.

## API and source contract

- Public type: `Bluent.UI.Components.MenuDivider` in package `Bluent.UI`.
- No component-specific public parameters are declared. The implementation preserves this source-backed shape.
- Inherited common parameters remain available: `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, and `DisplayTooltipArrow`; `Id` is generated/consumer-resolved by the common base.
- No new enum, token, package, dependency, JavaScript module, or localization resource is introduced.

## Visual and layout mapping

- Full available inline size within the vertical MenuList.
- Block-axis spacing is `4px` on each side through `margin-block`.
- Use existing `strokeWidthThin` and `colorNeutralStroke2` semantic tokens; no new design token is created.
- `border-block-end` replaces physical bottom-border declarations and remains flow-safe for RTL.
- Forced-colors fallback uses system `CanvasText`; focus styling remains owned by MenuItem/MenuList and unchanged.
- No transition or animation exists, so reduced-motion support requires no conditional styling.
- Narrow layouts inherit the MenuList inline size; the divider introduces no independent fixed width or horizontal scrolling.

## Source-to-demo parity checklist

- [x] Existing Menu sample continues to show MenuItemGroup followed by MenuDivider and a command.
- [x] Divider preserves inherited `Class`/`Style`, `id`, `title`, and safe `data-*` attributes.
- [x] New Persian `dir="rtl"` MenuList composition demonstrates the flow-safe separator.
- [x] Component is hidden from the accessibility tree and does not join keyboard item order.
- [x] Light/Dark use the existing semantic stroke token; forced-colors uses a system color.
- [ ] Browser-rendered screenshot/parity comparison on the final source head.

## Validation and review limits

Focused HtmlRenderer tests cover decorative semantics, structural-attribute filtering, inherited attributes, and the no-direct-parameter public contract. Full Release builds/tests, Sass generation, docs/Skill/Markdown/inventory checks, and the 144/144 browser matrix are recorded in the evidence ledger. PR #694 is merged; Issue #526 is closed / Project #5 Done.

AI-performed technical/design/accessibility review is recorded separately from human sign-off. Chromium forced-colors emulation is not native Windows Contrast Themes; browser accessibility-tree inspection is not spoken Narrator/NVDA/VoiceOver verification. Do not claim WCAG certification, native AT acceptance, independent designer sign-off, or pixel-diff certification without the corresponding test.
