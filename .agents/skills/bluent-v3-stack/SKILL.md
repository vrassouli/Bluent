# Stack — Bluent v3 task Skill (unreleased)

> This Skill describes the merged Bluent v3 development implementation from [PR #595](https://github.com/vrassouli/Bluent/pull/595) (`7c5c9af3e0f8509ff9df7fe2dd7308fd29620cd7`). It is not a released API or an installable NuGet feature. For released 2.x consumers, use the existing [Stack reference](../../../docs/components/stack.md).

## Provenance

- Issue: [#455](https://github.com/vrassouli/Bluent/issues/455) — Stack Fluent redesign and coverage.
- Merged branch: `v3/issue-455-stack` → `bluent-v3` (PR #595; branch deleted after merge).
- Package / namespace: `Bluent.UI` / `Bluent.UI.Components`.
- Source: `src/Bluent.UI/Components/StackComponent/Stack.razor` and `.razor.cs`.
- Styles: `src/Bluent.UI/Styles/Components/_stack.scss`.
- Showcase: `/components/stacks`.
- Canonical contract: [Stack v3 component record](../../../docs/v3/components/stack.md) and [design/API contract](../../../docs/v3/design/STACK-DESIGN-AND-API-CONTRACT.md).
- Owned Penpot design: file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page `f0396373-e533-80a1-8009-0cd3592b9655`; three boards are DESIGN APPROVED · AI REVIEW under delegated task-level review; no independent human sign-off or pixel-diff certification is claimed.

## Verified usage

```razor
@using Bluent.UI.Components

<Stack Orientation="Orientation.Horizontal"
       HorizontalAlignment="StackAlignment.End"
       VerticalAlignment="StackAlignment.Center"
       HorizontalGap="var(--spacingHorizontalM)"
       VerticalGap="var(--spacingVerticalS)"
       Wrap>
    <Button Text="Cancel" />
    <Button Text="Save" Appearance="ButtonAppearance.Primary" />
</Stack>
```

The gap values accept CSS lengths or CSS variables. `HorizontalGap` is `column-gap`; `VerticalGap` is `row-gap`. Keep either value null to let existing consumer CSS utility classes such as `gap-3` control spacing.

## API and behavior routing

- Direct parameters: `ChildContent`, `Orientation`, `HorizontalAlignment`, `VerticalAlignment`, `Fill`, `Wrap`, `Reverse`, `Overflow`, `HorizontalGap`, `VerticalGap`.
- Inherited common parameters: `Id`, `Class`, `Style`, `AdditionalAttributes`.
- Inherited Tooltip parameters: `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`.
- `Orientation` is Horizontal or Vertical. `StackAlignment` is Start, Center, End or Stretch. `StackOverflow` is Default, Auto or Hidden.
- Alignment parameters describe physical axes; their flex main/cross mapping swaps with Orientation.
- `Reverse` is an explicit flex order reversal, not an RTL setting. RTL comes from the host `dir`.
- `Wrap` is opt-in. Overflow is a separate explicit container setting.
- Stack is a generic layout div. It adds no role, accessible name, roving focus or arrow-key behavior. No tab stop is added by default; a configured inherited Tooltip adds `tabindex="0"` unless the consumer supplies its own tabindex. Children retain DOM order and native keyboard behavior.
- Tooltip is inherited from `BluentUiComponentBase`; its shared service/lifecycle applies only when Tooltip or TooltipContent is configured.

## Evidence and limits

The delegated design/engineering decision and published browser evidence are recorded in [Stack #455 review evidence](../../../docs/v3/quality/evidence/issue-455/STACK-REVIEW-2026-12-05.md).

Focused renderer tests:

```bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --filter FullyQualifiedName~StackRenderSemanticsTests
```

Verified on this task branch: full Release solution build 0 warnings / 0 errors; full solution tests 454/454; focused renderer tests 11/11; Chrome production-published InteractiveServer full showcase and WebAssembly probe hydrate and accept live layout changes at 320px with zero visible viewport overflow. Edge was unavailable. Dark/forced-colors, native OS contrast and spoken AT are not verified. Do not describe the browser matrix or accessibility evidence as complete. Separate browser-emulated forced-colors from native OS contrast; separate DOM/accessibility-tree inspection from spoken Narrator/NVDA/VoiceOver evidence. Do not claim a blanket WCAG certification from renderer tests or CSS review.

## Version routing

- Released 2.x consumers: use the [existing 2.x Stack reference](../../../docs/components/stack.md) and [legacy consumer Skill](../bluent/SKILL.md).
- v3 development: use the [canonical component router](../bluent-v3/COMPONENT-ROUTER.md), [v3 Stack record](../../../docs/v3/components/stack.md) and [migration impact M41](../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md).
- PR #595 is already merged into `bluent-v3`; that integration does not make Stack a stable NuGet release. Do not recommend a stable package version or claim the Bluent v3 release before the separate release decision.


## Issue #424 source/API audit update — 2026-12-23

Implementation PR #595 and documentation handoff PR #596 are both merged into bluent-v3 (2026-12-05). This completes the task integration; it does not mean Stack is available in a stable NuGet release. Aggregate API review confirms the only two new direct consumer parameters are nullable HorizontalGap and VerticalGap; inherited DisposeAsync/Tooltip/base contracts are not new Stack API. Current Release Stack renderer tests are 11/11 and Stack source guards are 6/6 on the Issue #424 review baseline. Edge, Dark, browser forced-colors, native OS contrast, spoken AT and pixel-diff remain unverified in the retained issue-specific runtime evidence.
