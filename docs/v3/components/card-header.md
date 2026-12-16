# CardHeader — Bluent v3 (#512)

> **Unreleased v3 task-branch work.** This reference describes the `bluent-v3` implementation track, not a shipped package. Existing 2.x documentation remains authoritative for released consumers.

## Purpose and ownership

`CardHeader` is a presentational composition slot used inside `Card`. It arranges optional leading content, title content, supporting description and a trailing action. It does not own the outer card surface or turn the header into an interactive control.

- Source: `src/Bluent.UI/Components/CardComponent/CardHeader.razor` and `CardHeader.razor.cs`
- Package / namespace: `Bluent.UI` / `Bluent.UI.Components`
- Parent: [Card (#452)](card.md)
- Demo: /components/card-headers; InteractiveAuto route: src/Bluent.UI.Demo.Pages/Pages/Components/CardHeaders.razor; shared showcase content: src/Bluent.UI.Demo.Pages/Pages/Components/CardHeaderShowcase.razor with CardHeaderShowcase.razor.css.
- Focused tests: `tests/RegexSampleGeneratorTest/CardHeaderRenderTests.cs`
- Design/API contract: [CardHeader contract](../design/CARDHEADER-DESIGN-AND-API-CONTRACT.md)
- API/asset inventory: [CardHeader inventory](../design/CARDHEADER-API-ASSET-INVENTORY.md)
- Evidence: [Issue #512 evidence](../quality/evidence/issue-512/README.md)
- Task Skill: [Bluent v3 CardHeader Skill](../../../.agents/skills/bluent-v3-cardheader/SKILL.md)

## Direct public parameters

| Parameter | Type | Default | Contract |
| --- | --- | --- | --- |
| `Image` | `RenderFragment?` | `null` | Optional leading visual/content slot |
| `Header` | `RenderFragment?` | `null` | Caller-owned title/content slot |
| `Description` | `RenderFragment?` | `null` | Caller-owned supporting content |
| `Action` | `RenderFragment?` | `null` | Optional trailing content/action slot |
| `ContextualAction` | `bool` | `false` | Adds the existing contextual-action CSS class |

There are no direct `Size`, `Appearance`, `OnClick`, selection, link or keyboard-navigation parameters. The public CLR surface is intentionally unchanged.

The component inherits common `Id`, `Class`, `Style`, `AdditionalAttributes` and Tooltip behavior from `BluentUiComponentBase` / `BluentComponentBase`. In this component, `Id` is computed from the unmatched root `id` attribute; it is not a separately declared CardHeader parameter.

## Composition and semantics

The rendered order is Image, then a text wrapper containing Header and Description, then Action. Omitted fragments do not render their slot wrappers.

Header and Description are opaque caller-provided fragments. Choose appropriate heading levels and text semantics in the consuming context. Supply meaningful alternative text or mark decorative imagery as hidden from assistive technology.

Action is not automatically a button. When interactive, provide an independently named native control (for example, Bluent Button or an anchor). If the header contains a child action, compose it inside a static/composite Card. The parent Card owns the root interaction model and group/action/link semantics. Do not nest child controls inside a whole-card action, selectable card or link.

CardHeader itself does not add a role, tab stop, keyboard handler, event listener or focus manager. Keyboard operation and focus remain with the native controls supplied in its fragments and the parent Card.

## Layout, direction and states

The current Card stylesheet provides a 12px header gap, a non-shrinking Image at inline-start, a flexible text region with `min-inline-size: 0`, and a non-shrinking Action at inline-end. Header text is single-line and ellipsized; Description may wrap. Logical margins and start-aligned text support LTR and RTL without DOM reordering.

`ContextualAction` is a parent-CSS behavior, not a new event:
- On fine hover pointers, the Action is hidden at rest and revealed when the parent Card is hovered or has focus within.
- On coarse/touch pointers, the fine-pointer rule does not apply, so the Action remains available.
- The parent Card provides the shared theme, focus-visible, reduced-motion and forced-colors rules. CardHeader adds no independent theme or motion API.

Card size and appearance are selected on the parent `Card` using the existing `CardSize` and `CardAppearance` values. Do not pass these to CardHeader.

## Runnable demo

Open `/components/card-headers` for complete and partial slot compositions, contextual action behavior, inherited parent sizes/appearances, a Persian RTL example and semantic ownership notes. The page links from the existing `/components/cards` gallery.

## Migration

There is no public API or package dependency migration. Existing CardHeader markup remains source-compatible. The new v3 page is an additional discovery route. Keep 2.x docs and shipped assets unchanged; this task branch is not a stable NuGet release.
