# Badge — design and API contract (#445)

> **AI-reviewed implementation direction, not human design sign-off.** This contract records the delegated engineering/product decisions made from the existing Badge source, prior Fluent-parity audit, #418 token boundary and owned Penpot page 67.

## Provenance

- Issue: [#445](https://github.com/vrassouli/Bluent/issues/445)
- Task branch: v3/issue-445-badge, targeting bluent-v3
- Penpot file: **Bluent v3 Design System** (b64f6665-c9ab-80b5-8008-c4ac99d9d000)
- Page 67: a442c1f7-df34-80df-8009-075e82cc7deb
- Anatomy/API board: a442c1f7-df34-80df-8009-075f257d8efc
- Appearance/theme board: a442c1f7-df34-80df-8009-075f28707445
- Accessibility/RTL/validation board: a442c1f7-df34-80df-8009-075f3c9d42e3

## Product decisions

1. **Preserve the existing Badge family.** Keep Filled/Ghost/Outlined/Tint, six sizes, three shapes, eight legacy color names, Icon, Text, DropShadow and AnimateShadow. Do not turn the family into a number/counter component.
2. **Do not invent ChildContent.** The actual API composes IconDefinition? before Text; nested arbitrary markup is unsupported. A parent Button may consume a Badge via its existing render-fragment slot.
3. **Keep icon and text responsibilities separate.** Badge's optional icon is decorative and hidden from the accessibility tree. Text uses dir=auto to handle mixed Persian/English strings.
4. **Keep the default Badge non-interactive.** Do not add role, click handlers, live regions, or keyboard activation. When the inherited tooltip exists, add tabindex=0 so the existing focus-triggered tooltip can open from keyboard; an explicitly supplied tabindex wins.
5. **Preserve the Sever enum spelling.** Add Severe at the end of the enum to avoid renumbering existing values. Keep both .sever and .severe CSS selectors.
6. **Honor reduced motion.** AnimateShadow requires DropShadow; suppress only the animation for prefers-reduced-motion: reduce, not the static shadow.
7. **Do not bypass #418.** Danger foreground contrast is not approved for Badge text. No new token, guessed color, or accessibility/contrast claim is introduced. The demo preview/gallery show Danger only as an aria-hidden dot-only swatch, without text or icon.
8. **Keep upstream mapping conceptual.** Fluent React and Fluent Web Components are different implementations. CounterBadge remains a distinct upstream concept and is not implemented by static Text=+9.

## Implemented source map

| Responsibility | Source |
|---|---|
| Markup, optional icon, text direction and Tooltip tab stop | src/Bluent.UI/Components/BadgeComponent/Badge.razor, .razor.cs |
| Existing enum vocabulary and additive Severe | src/Bluent.UI/Components/BadgeComponent/BadgeColor.cs |
| Theme-backed appearances, sizes, shapes, colors, shadow and reduced motion | src/Bluent.UI/Styles/Components/_badge.scss |
| Live playground and variants | src/Bluent.UI.Demo.Pages/Pages/Components/Badges.razor |
| Render semantics regression suite | tests/RegexSampleGeneratorTest/BadgeRenderSemanticsTests.cs |

## Acceptance checklist

- [x] Actual editable design page and three boards created; status remains AI REVIEWED / proposal.
- [x] Current source API inspected; IconDefinition? mismatch in older prose identified.
- [x] No ChildContent or CounterBadge API invented.
- [x] Tooltip keyboard reachability added without making every Badge focusable.
- [x] Caller-supplied tabindex precedence preserved.
- [x] Icon marked decorative; text direction made content-aware.
- [x] Legacy Sever ordinal and class retained; Severe added.
- [x] Reduced-motion fallback implemented.
- [x] Danger foreground approval boundary retained.
- [x] Final exact-head local .NET Release build (0 warnings/errors) and solution tests (372/372); focused Badge tests 9/9.
- [x] Dedicated Chrome/Edge × WebAssembly/production InteractiveServer probe (15/15 per cell; 60/60) with eight retained desktop/mobile PNGs and four JSON reports.
- [ ] Native OS contrast and spoken NVDA/Narrator/VoiceOver evidence (not run; not claimed).
- [x] Exact-head hosted CI: 13/13 workflows and 56/56 checks passed on `80b8ba1970b13618d9fe6ca8bd1b7ab6f6068ccb`; PR #582 is the integration path into `bluent-v3`.

## Evidence boundary

On 2026-12-01, the final local source tree passed the warning-as-error Release solution build (0 warnings / 0 errors), full solution tests (372/372), focused Badge renderer tests (9/9), documentation contract (0 findings), Skill contract (0 errors), and local Markdown link check (280 files / 0 broken links). The real browser matrix passed Chrome and Edge × WebAssembly and production-published InteractiveServer at 15/15 assertions per cell (60/60 total), retaining two PNG snapshots and one JSON report per cell under `docs/v3/quality/evidence/issue-445/`.

Browser checks cover actual interactive rendering, variant galleries, live Appearance binding, Tooltip keyboard focus, icon/text semantics, Persian RTL, Button/AX composition, responsive width, and reduced-motion computed styles. They do not certify native Windows/macOS contrast themes, NVDA/Narrator/VoiceOver speech, or visual pixel parity with the AI-reviewed Penpot proposal. Those limitations remain explicit; no false native-AT or human design-approval claim is made.
