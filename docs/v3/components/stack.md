# Stack — Bluent v3 implementation record (#455)

> **Integrated into the unreleased v3 line.** Issue [#455](https://github.com/vrassouli/Bluent/issues/455) is closed. Implementation PR [#595](https://github.com/vrassouli/Bluent/pull/595) merged 2026-12-05 as 7c5c9af3e0f8509ff9df7fe2dd7308fd29620cd7; documentation handoff PR [#596](https://github.com/vrassouli/Bluent/pull/596) merged the same day as 9145040ade0a29193238de93532103efbf298e98. Stack remains unreleased until the separate Bluent v3 release decision. The existing [2.x Stack reference](../../components/stack.md) remains authoritative for released packages.

## Identity and maturity

| Field | Value |
|---|---|
| Family / issue | Stack / [#455](https://github.com/vrassouli/Bluent/issues/455) |
| Integration | PR #595 merged into bluent-v3 as 7c5c9af3e0f8509ff9df7fe2dd7308fd29620cd7; PR #596 docs handoff merged as 9145040ade0a29193238de93532103efbf298e98 (2026-12-05) |
| Package / namespace | `Bluent.UI` / `Bluent.UI.Components` |
| Source | `src/Bluent.UI/Components/StackComponent/` |
| Styles | `src/Bluent.UI/Styles/Components/_stack.scss` |
| Showcase | `/components/stacks` — `src/Bluent.UI.Demo.Pages/Pages/Components/Stacks.razor` |
| Design | Owned Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page `f0396373-e533-80a1-8009-0cd3592b9655` |
| Design boards | Anatomy/API `f0396373-e533-80a1-8009-0cd3685ee271`; spacing/themes/RTL `f0396373-e533-80a1-8009-0cd36a55499b`; API/acceptance `f0396373-e533-80a1-8009-0cd48a155ef4` |
| Public API maturity | Merged into `bluent-v3` via [PR #595](https://github.com/vrassouli/Bluent/pull/595) at `7c5c9af3e0f8509ff9df7fe2dd7308fd29620cd7`; still unreleased and not in stable NuGet packages |

The three editable Penpot boards display **DESIGN APPROVED · AI REVIEW** following the user-delegated task-level design/technical review on 2026-12-05. The review accepted the layout anatomy, full source API, token gaps, RTL/reverse distinction, host-owned themes/forced-colors, responsive/wrap/overflow and conditional Tooltip focus behavior against the implemented component and browser evidence. This is delegated AI acceptance, not an independent human signature, third-party review or pixel-diff certification.

## Fluent 2 mapping and deliberate Bluent scope

Stack is a Bluent one-dimensional layout helper built on native CSS flexbox, not a user-facing Fluent Web Component or a one-to-one wrapper around a Fluent 2 interactive control. The alignment is with Fluent 2 layout principles: predictable flex composition, semantic spacing tokens, logical writing direction, theme-neutral structure and host-owned semantics.

The component deliberately has no visual appearance, surface, elevation, size/density, selection, loading, error or disabled state. Those concepts belong to child controls or the host layout. No roving focus or arrow-key navigation is introduced: Stack is not a Toolbar, Menu, List or other composite widget.

## Complete source-derived public API

`Stack` inherits `BluentUiComponentBase`, which in turn inherits `BluentComponentBase`.

| Parameter / member | CLR type | Default | Contract |
|---|---|---|---|
| `ChildContent` | `RenderFragment?` | `null` | Ordered child content rendered inside the root `div` |
| `Orientation` | `Orientation` | `Horizontal` | Selects row or column flex direction |
| `HorizontalAlignment` | `StackAlignment` | `Stretch` | Physical horizontal-axis alignment; maps to main or cross axis according to orientation |
| `VerticalAlignment` | `StackAlignment` | `Stretch` | Physical vertical-axis alignment; maps to main or cross axis according to orientation |
| `Fill` | `bool` | `false` | Adds `flex-fill` (`flex: 1 1 auto`) |
| `Wrap` | `bool` | `false` | Adds `flex-wrap`; wrapping is not implicit |
| `Reverse` | `bool` | `false` | Explicitly selects row-reverse or column-reverse; it is not an RTL switch |
| `Overflow` | `StackOverflow` | `Default` | `Default` adds no overflow utility; `Auto` and `Hidden` map to corresponding overflow classes |
| `HorizontalGap` | `string?` | `null` | Optional CSS `column-gap`, accepting a CSS length or theme variable such as `var(--spacingHorizontalM)` |
| `VerticalGap` | `string?` | `null` | Optional CSS `row-gap`, accepting a CSS length or theme variable such as `var(--spacingVerticalM)` |
| `Id` | `string` | generated unless supplied | Inherited root identifier |
| `Class` | `string?` | `null` | Inherited consumer classes appended to component classes |
| `Style` | `string?` | `null` | Inherited inline styles; component gap styles are merged without discarding consumer declarations |
| `AdditionalAttributes` | `Dictionary<string, object>?` | `null` | Unmatched HTML attributes forwarded to the root |
| `Tooltip` | `string?` | `null` | Inherited optional tooltip content |
| `TooltipContent` | `RenderFragment?` | `null` | Inherited rich tooltip content; takes precedence over plain Tooltip |
| `TooltipPlacement` | `Placement` | `Top` | Inherited tooltip placement |
| `TooltipAppearance` | `PopoverAppearance` | `Default` | Inherited tooltip appearance |
| `DisplayTooltipArrow` | `bool` | `false` | Inherited tooltip arrow option |

There are no Stack-owned `EventCallback` parameters or bindable state parameters. The public method surface is the inherited component contract plus the `GetClasses()` override. `Orientation` has `Horizontal` and `Vertical`. `StackAlignment` has `Start`, `Center`, `End` and `Stretch`. `StackOverflow` has `Default`, `Auto` and `Hidden`.

### Alignment mapping

For a horizontal Stack, `HorizontalAlignment` maps to `justify-content-*` and `VerticalAlignment` maps to `align-items-*`. For a vertical Stack, the mappings swap. `Stretch` omits the corresponding explicit utility class. On the cross axis, the flex default is stretch; on the main axis, Flexbox has no stretch distribution mode, so the default start distribution applies. This preserves the existing enum/default contract rather than inventing child growth behavior. This is a physical-axis API; it does not rename axes based on locale.

### Gap contract

`HorizontalGap` maps to CSS `column-gap`; `VerticalGap` maps to `row-gap`. These physical axes remain stable for both orientations: a horizontal wrapped Stack uses horizontal gap between siblings and vertical gap between rows; a vertical wrapped Stack uses vertical gap between siblings and horizontal gap between columns. Values can use Bluent spacing variables or a custom CSS length. A null/blank value emits no gap declaration, preserving existing consumer utility classes such as `gap-3` and custom CSS.

## Source references

- [Direct parameters, Tooltip-aware root attributes, class mapping and gap style merge](../../../src/Bluent.UI/Components/StackComponent/Stack.razor.cs#L10-L111).
- [Root DOM and child slot](../../../src/Bluent.UI/Components/StackComponent/Stack.razor#L1-L6).
- [Orientation enum](../../../src/Bluent.UI/Components/Orientation.cs#L3-L7), [alignment enum](../../../src/Bluent.UI/Components/StackComponent/StackAlignment.cs#L3-L9) and [overflow enum](../../../src/Bluent.UI/Components/StackComponent/StackOverflow.cs#L3-L8).
- [Inherited Tooltip parameters and lifecycle](../../../src/Bluent.UI/Components/BluentUiComponentBase.cs#L7-L61).
- [Inherited Id/Class/Style/AdditionalAttributes and style merge](../../../src/Bluent.Core/BluentComponentBase.cs#L6-L69).
- [Component SCSS import](../../../src/Bluent.UI/Styles/Components/components.scss) and [Stack root styles](../../../src/Bluent.UI/Styles/Components/_stack.scss).

## DOM, lifecycle and accessibility

- Root: one generic `div.bui-stack.d-flex` with orientation/alignment/overflow utility classes and the supplied child fragment.
- No generated `role`, `aria-label`, live region, selection state or keyboard event handling. No `tabindex` is emitted by default; when inherited Tooltip/TooltipContent is configured, Stack adds `tabindex="0"` so the focus-triggered tooltip is keyboard reachable, unless the consumer explicitly supplies a `tabindex` value.
- Child DOM order is preserved. Child controls keep their own native semantics and sequential Tab order; Stack does not implement roving focus or arrow-key navigation.
- `dir="rtl"` is inherited from the host/document. `Reverse` remains an explicit flex order change and is not inferred from RTL.
- `BluentUiComponentBase` provides inherited Tooltip support. When configured, the shared tooltip service owns trigger registration and cleanup, and the root receives a sequential tab stop for its focus trigger (unless overridden by the consumer). With no tooltip configured, Stack adds no component-owned tab stop or JS behavior.
- The root uses `display:flex`, `box-sizing:border-box` and `min-width:0` to allow nested layout containers to shrink within constrained flex parents.
- Light/dark/brand/forced-colors appearance is inherited from the host and children. Stack paints no surface or color of its own and adds no global token family.

Use a semantic component when the child collection represents navigation, a list, toolbar actions, menu items or a selection group. A generic Stack should not be assigned a semantic role merely because it visually contains related items.

## Showcase coverage

The interactive `/components/stacks` page exposes orientation, both physical alignment parameters, overflow, reverse, wrap, fill and independent gap token selectors. It demonstrates horizontal and vertical composition, token gaps, existing class-driven gap compatibility, wrap at constrained width, Auto/Hidden overflow, RTL, explicit reverse, child keyboard order and inherited Tooltip. Unsupported component-owned states (loading, error, selected, disabled and focus) are explicitly excluded because Stack is a layout primitive.

## Migration and compatibility

The new `HorizontalGap` and `VerticalGap` parameters are additive. Existing markup, enum values, defaults, `ChildContent`, `Fill`, `Wrap`, `Reverse`, `Overflow`, `Class`, `Style`, Tooltip and unmatched attributes remain available. With both gap parameters unset, prior consumer `gap-*` classes continue to apply. The root gains `bui-stack`, an explicit `flex-row` class for the normal horizontal direction, and the `min-width:0` shrink behavior. Consumers that query the exact generated class string or rely on the old automatic min-content minimum should recheck their selectors/layout constraints. Released 2.x source, documentation, CSS assets and NuGet packages are unchanged.

See [Stack design/API contract](../design/STACK-DESIGN-AND-API-CONTRACT.md), [migration impact M41](../design/MIGRATION-IMPACT-LEDGER.md), and the [Stack task Skill](../../../.agents/skills/bluent-v3-stack/SKILL.md).

## Verification record

See the [delegated design/engineering review and browser evidence](../quality/evidence/issue-455/STACK-REVIEW-2026-12-05.md).

- Focused HtmlRenderer tests: `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --filter FullyQualifiedName~StackRenderSemanticsTests` — **11/11 passed**, including culture-invariant CSS values, configured Tooltip tab-stop and consumer override.
- Full Release solution build: **0 warnings / 0 errors**. Full solution tests: **453/453 passed**.
- Sass compiled with the repository's pinned npm dependencies. `Bluent.UI.Demo.SSR` and `Bluent.UI.Demo` Release publish completed; the published CSS bundle contains `.bui-stack`.
- Chrome production-published InteractiveServer full showcase and InteractiveWebAssembly Stack probe both hydrated and accepted live Orientation, Reverse, Wrap and Overflow changes. At a 320px viewport, the full showcase had **0 visible elements outside the viewport**. Browser console/network diagnostics were empty after the final successful reload.
- The dedicated Edge browser channel was unavailable on this MacBook3 session; Edge was not tested. Dark theme and browser forced-colors emulation were not exercised. Native OS contrast and spoken screen-reader sessions were not run.
- No blanket WCAG certification, native OS contrast acceptance, spoken screen-reader acceptance, pixel-diff certification or independent human design sign-off is claimed. The Penpot page and boards are accepted under delegated AI review; no independent human signature or pixel-diff certification is claimed.
