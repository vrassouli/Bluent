# Spacer — Bluent v3 Skill (merged; unreleased)

> Issue [#454](https://github.com/vrassouli/Bluent/issues/454) is closed; PR [#592](https://github.com/vrassouli/Bluent/pull/592) was squash-merged into bluent-v3 on 2026-12-05 as ead497bf2cd15968b3014550d03ae4dea656c923. Spacer remains part of the unreleased v3 line and is not an installable stable NuGet feature. For existing 2.x consumers, use the canonical [Spacer reference](../../../docs/components/spacer.md).

## Verified contract

- Package: `Bluent.UI`; namespace: `Bluent.UI.Components`.
- Source: `src/Bluent.UI/Components/SpacerComponent/Spacer.razor`.
- `Spacer` renders one empty `div`; `GetClasses()` contributes `flex-fill`.
- There are no component-specific parameters, events, child-content slots, JavaScript, focus behavior, or interactive states.
- Inherited common attributes such as `Id`, `Class`, `Style`, and unmatched HTML attributes are forwarded to the root.
- `flex-fill` is the existing layout utility (`flex: 1 1 auto`). It is structural flex behavior, not a color/spacing token or a component-owned theme surface.

## Use

Place `<Spacer />` between siblings in a flex parent such as `Stack`. It consumes available free space along the parent's main axis. Use `Stack.Orientation` to choose horizontal or vertical layout; Spacer itself has no orientation API.

```razor
<Stack Orientation="Orientation.Horizontal">
    <span>Title</span>
    <Spacer />
    <Button Text="Save" Appearance="ButtonAppearance.Primary" />
</Stack>
```

The snippet is source-contract documentation. The runnable showcase is `/components/spacers` in `src/Bluent.UI.Demo.Pages/Pages/Components/Spacers.razor`.

## Accessibility and layout limits

Spacer is empty presentational layout infrastructure, not a Fluent interactive control. It is not a landmark, separator, accessible name carrier, or focus stop. Do not put content inside it or rely on it to create a gap when its parent has no free space. The parent owns flex direction, alignment, wrapping, gap, and available dimensions. For RTL, rely on the parent/document direction and flex layout; do not add a Spacer-specific RTL rule.

There are no error, loading, disabled, selected, keyboard, or focus states to demonstrate. These are explicit non-interactive exclusions, not missing feature variants.

## Design and parity provenance

- Editable Bluent v3 Figma working file: `JfxkDgSbNr8W0ppUZPQPHc`.
- Page `26:2`; Spacer proposal frame `165:2`.
- [Open the Spacer design frame](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=165-2).
- The frame records the existing source contract, horizontal/vertical parent-axis examples, toolbar push-end and non-goals. It was visually reviewed and accepted under delegated technical review; the frame is marked SOURCE-ALIGNED · AI REVIEWED · DESIGN ACCEPTED (DELEGATED). This is not independent third-party/human sign-off or pixel-diff certification.

## Migration

No public API or rendered behavior change is intended. Existing `<Spacer />` usage remains valid. The implementation retains `flex-fill` and adds no token, CSS variable, parameter, event, JS module, or package dependency. See [migration impact M40](../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md).

## Evidence boundary

Issue #454 is closed and PR #592 is merged into bluent-v3. The component remains unreleased until the separate Bluent v3 release decision. Distinguish source review, renderer tests, browser runtime, visual parity, native OS contrast and spoken assistive-technology evidence. Do not infer runtime or accessibility certification from a successful build.


## Issue #424 renderer audit update — 2026-12-23

The aggregate migration review found no compiled public API delta for Spacer. Current-source Release renderer tests now cover the empty/flex-fill/presentational contract and inherited attribute forwarding (2/2); this test file is tests/RegexSampleGeneratorTest/SpacerRenderSemanticsTests.cs. Retained browser screenshots/runtime remain issue-level historical evidence and are not represented as a fresh four-browser matrix on the Issue #424 head.
