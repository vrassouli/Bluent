# Spacer — Bluent v3 task record (unreleased)

**Issue:** [#454](https://github.com/vrassouli/Bluent/issues/454) (closed) · **Package:** Bluent.UI · **Namespace:** Bluent.UI.Components · **Status:** integrated into the unreleased v3 line via [PR #592](https://github.com/vrassouli/Bluent/pull/592), squash-merged 2026-12-05 as ead497bf2cd15968b3014550d03ae4dea656c923. Not a stable NuGet release.

## Purpose and Fluent mapping

Spacer is a minimal flex-layout primitive. It consumes remaining free space on the main axis of a flex parent. This is layout infrastructure rather than a user-facing Fluent control: the Fluent 2 mapping is the native flex-grow pattern, not a separate visual component. There is deliberately no color, density, size, focus, keyboard, or interactive state matrix. Parent layout controls direction, alignment, wrapping, gap, and available dimensions.

## Public contract

Current source: `src/Bluent.UI/Components/SpacerComponent/Spacer.razor`.

| Surface | Contract |
| --- | --- |
| Component parameters | None specific to Spacer |
| Events / binding | None |
| Child content | None; root is empty |
| Root element | `div` |
| Component class | `flex-fill` (`flex: 1 1 auto`) |
| Inherited attributes | Common Bluent base attributes and unmatched HTML attributes |
| JavaScript / lifecycle | None |
| Focus / keyboard | No focus stop or keyboard behavior |

## Usage

```razor
@using Bluent.UI.Components

<Stack Orientation="Orientation.Horizontal">
    <span>Page title</span>
    <Spacer />
    <Button Text="Save" Appearance="ButtonAppearance.Primary" />
</Stack>
```

Spacer follows the parent Stack's main axis. Use `Stack.Orientation` for vertical distribution; do not expect an orientation parameter on Spacer. It only consumes free space when the parent establishes a flex formatting context and has available space.

## Showcase coverage

The runnable `/components/spacers` page demonstrates horizontal toolbar push-end, vertical parent-axis behavior, multiple spacers, inherited attributes, and RTL parent composition. The production-published InteractiveServer probe at `/compatibility/spacers-server` renders this exact same page rather than a duplicate fixture. Non-interactive exclusions are explicit: there are no error/loading/disabled/selected/focus/keyboard states, no child content, and no Spacer-owned accessibility semantics.

Source-level details and migration routing are in the [Spacer task Skill](../../../.agents/skills/bluent-v3-spacer/SKILL.md) and [migration impact M40](../design/MIGRATION-IMPACT-LEDGER.md).

## Design provenance and acceptance boundary

The editable proposal is in the project-owned Bluent v3 Figma working file, page `26:2`, frame `165:2`: [Spacer — flexible space](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=165-2). The frame received delegated technical/design-parity review, a text-overflow correction and final visual inspection. It is marked SOURCE-ALIGNED · AI REVIEWED · DESIGN ACCEPTED (DELEGATED). This records the delegated review outcome, not independent third-party/human sign-off or pixel-diff certification. Its decisions are intentionally limited to existing parent flex behavior; no new public API or tokenized visual surface is proposed.

## Migration and compatibility

No source API, DOM contract, CSS token, or dependency change is intended. Existing `<Spacer />` markup and inherited attributes remain valid. No migration step is required. Released 2.x source, documentation, packages, and assets remain unchanged.

## Verification status

- Source contract: verified by direct source inspection.
- Demo compilation: Release solution build passed.
- Browser runtime: WebAssembly page loaded in Chrome; desktop and 390px mobile layouts inspected in light/LTR and dark/RTL. The exact same showcase is mounted in a production-published InteractiveServer probe at `/compatibility/spacers-server`; Chrome confirmed the `InteractiveServer ready` hydration status, all eight section headings, and zero browser diagnostics.
- Visual parity: design accepted under delegated technical review after visual inspection; no independent third-party/human sign-off or pixel-diff certification claimed.
- Native OS contrast and spoken screen-reader output: not run; Spacer has no interactive/focus surface.
- Retained hosted CI: 47/47 check runs passed on implementation head c4ea757192326f2a2d0906a62b628da75e0332a8; PR #592 subsequently merged into bluent-v3 as ead497bf2cd15968b3014550d03ae4dea656c923 (2026-12-05). This historical CI result is not a fresh run on the aggregate Issue #424 head. The Figma frame remains a proposal and no independent maintainer/designer signature or pixel-diff certification is inferred.


## Issue #424 source/render audit update — 2026-12-23

The pinned five-assembly compiled API comparison has zero Spacer-specific component-parameter, member, enum or base-type delta records. The current Issue #424 branch adds a dedicated Release HtmlRenderer suite (2/2) verifying the empty div.flex-fill root, absence of role/ARIA/tabindex/child content, and forwarding of inherited Id/Class/Style/unmatched dir and data-* attributes. This is a new current-source renderer result; it is separate from the retained issue-level browser smoke above. Issue #454 is closed and PR #592 is merged into bluent-v3; Spacer remains part of the unreleased v3 line.
