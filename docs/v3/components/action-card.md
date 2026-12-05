# ActionCard — Bluent v3 implementation record

> **Merged v3 component · unreleased.** This page documents Issue [#453](https://github.com/vrassouli/Bluent/issues/453), closed after PR [#594](https://github.com/vrassouli/Bluent/pull/594) was squash-merged into `bluent-v3` on 2026-12-05. It is not yet a released NuGet API. Existing 2.x consumers must use the [current ActionCard reference](../../components/action-card.md).

## Identity and maturity

| Field | Verified value |
|---|---|
| Family | ActionCard / ActionCardGroup |
| Issue | [#453](https://github.com/vrassouli/Bluent/issues/453) |
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Source | src/Bluent.UI/Components/ActionCardComponent/ |
| Styles | _action-card.scss and _action-card-group.scss |
| Task branch | v3/issue-453-actioncard → bluent-v3 |
| Demo | /components/action-cards |
| Tests | tests/RegexSampleGeneratorTest/ActionCardRenderSemanticsTests.cs |
| Design | Owned Penpot file Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 74 f0396373-e533-80a1-8009-0ccab6d983b8 |
| Design status | Four editable boards marked AI REVIEWED · DESIGN ACCEPTED under maintainer-delegated task review for #453 (2026-12-05); board 4 records the single-size / no-density-variant contract; no independent human signature or pixel-diff certification is claimed |
| Maturity | Merged into `bluent-v3` via PR #594; Issue #453 Closed / Project #5 Done. Local Release build/tests, 64/64 browser assertions, 8/8 native Windows Contrast Themes checks and 13/13 exact-head hosted workflows passed. Spoken screen-reader acceptance and approved pixel-diff parity are not claimed. |

## Source and public API inventory

ActionCard retains its existing direct parameter names and types. No new public parameter or enum is introduced.

| Parameter | Type | Default | Contract |
|---|---|---|---|
| Title | string | editor-required | Visible and default group/primary-control name. |
| Description | string? | null | Plain-text description. |
| DescriptionContent | RenderFragment? | null | Descriptive rich content; not an interactive-control slot. |
| Icon | IconDefinition? | null | Typed decorative Bluent icon. |
| IconContent | RenderFragment? | null | Custom decorative leading visual. |
| HeaderAction | RenderFragment? | null | Independent header region, sibling to primary and disclosure controls. |
| ChildContent | RenderFragment? | null | Presence enables disclosure and supplies the panel body. |
| IsExpanded | bool | false | Expansion state; supports @bind-IsExpanded. |
| IsExpandedChanged | EventCallback<bool> | empty | Receives the proposed next state. |
| OnClick | EventCallback | empty | Native primary action when Href is absent. |
| Href | string? | null | Non-whitespace value selects native link navigation and takes precedence over OnClick. |
| DeferredLoading | bool | false | Defers panel creation until first expansion; then retains it while collapsed. |

ActionCardGroup exposes ChildContent (RenderFragment?, default null) and a semantic role=group wrapper. It does not own selection, roving focus, arrow-key navigation, radio behavior, or exclusive expansion.

### Inherited component members

Both components inherit from BluentUiComponentBase / BluentComponentBase.

| Member | Type / behavior |
|---|---|
| Id | Computed string property; caller supplies id through unmatched HTML attributes. |
| Class | string?; appended to the component class. |
| Style | string?; applied to the root element. |
| AdditionalAttributes | Dictionary<string, object>?; unmatched HTML attributes except component-owned semantics. |
| Tooltip | string?; text tooltip. |
| TooltipContent | RenderFragment?; custom tooltip content. |
| TooltipPlacement | Placement; default Placement.Top. |
| TooltipAppearance | PopoverAppearance; default PopoverAppearance.Default. |
| DisplayTooltipArrow | bool; default false. |

There is no direct Disabled parameter. Supply the HTML boolean disabled attribute through unmatched attributes. The shared base treats the component as disabled only when the lowercase disabled key is present with Boolean true. This disables primary/disclosure controls, removes link navigation, and suppresses active styling. The component owns its root role, generated label association and tooltip-supporting tabindex; caller aria-label / aria-labelledby and tabindex values are preserved.

## Anatomy and interaction contract

The root is a structural div[role=group], not one giant click target. Header controls are separate siblings:

1. OnClick without Href renders a native button[type=button].
2. A non-empty Href renders a native a[href]; it wins over OnClick.
3. ChildContent alone makes the primary header button a disclosure control.
4. ChildContent combined with OnClick or Href renders a separate disclosure button.
5. HeaderAction stays outside the primary button/link and disclosure button.
6. Expanded ChildContent is outside the header controls.

This avoids nested interactive elements and preserves browser-owned Tab, Enter, Space and native link behavior.

| Composition | Primary header | Disclosure |
|---|---|---|
| Static | Non-interactive content | None |
| OnClick only | Native button | None |
| Href only | Native anchor | None |
| ChildContent only | Native disclosure button | Same button |
| OnClick + ChildContent | Native action button | Separate native button |
| Href + ChildContent | Native anchor | Separate native button |
| Disabled action/link | Native disabled button or unavailable non-focusable link | Disabled button where applicable |

IsExpandedChanged is invoked once with the next Boolean state when disclosure is activated. The component updates its local state before invoking the callback. A parent using @bind-IsExpanded remains the source of truth on subsequent renders. DeferredLoading does not repeatedly destroy and recreate the panel after the first expansion, protecting nested form controls and their state.

Tooltip/TooltipContent attaches to the root through the shared base class. The root receives tabindex=0 when a tooltip is present unless the caller supplies tabindex. Root naming uses the card title unless caller-provided aria-label or aria-labelledby is present.

## Visual states and responsive behavior

| State / context | Source behavior |
|---|---|
| Rest | Theme-neutral surface, typography and existing elevation token. |
| Hover / pressed | Separate feedback on native action, link and disclosure controls. |
| Focus-visible | 2px visible outline with 2px offset on the tooltip root and native interactive controls. |
| Expanded | Panel border/elevation; disclosure chevron rotates. |
| Disabled | Native disabled button semantics, unavailable link semantics, no active class. |
| Dark theme | Existing semantic neutral/background/foreground/stroke tokens. |
| Forced colors | System Canvas/CanvasText/Highlight mapping and visible boundaries/focus. Browser emulation is not native OS certification. |
| RTL | Logical text alignment and inline spacing; DOM and keyboard order are not manually reversed. |
| Narrow view | Header may wrap at 480px; title/action regions can shrink, and panel width is safe. |
| Reduced motion | Chevron/control transitions are reduced. |

No new public global design token, size/appearance enum, selection model or custom keyboard manager is introduced.

### Size and density decision

ActionCard has one supported content size. The audited public API has no `Size` / `Density` parameter or variant enum, and the design intentionally does not invent Compact, Regular or Comfortable component modes. Title and description use the existing `fontSizeBase300` / `fontSizeBase200` tokens. Source CSS measurements are header inset 8px, primary padding 12px and min-height 64px, leading icon 32px, disclosure target 40px, and expanded panel inset 20px. At `max-width: 480px`, the header reflows (4px outer gap, 8px primary padding, 12px internal gap, HeaderAction can wrap below); this is responsive behavior, not a density variant. These are current source measurements, not public customization parameters. The editable Penpot sizing/density decision is board `f0396373-e533-80a1-8009-0cdac40c0890`.
## Verified consumer usage

The source-backed showcase is /components/action-cards in Bluent.UI.Demo.Pages. It covers static information, @bind-IsExpanded, deferred content, HeaderAction, action-plus-disclosure, link-plus-disclosure, disabled action/link and ActionCardGroup.

The core action example is an ActionCard with Title="Monthly reports", Description="Open reporting", OnClick="OpenReports", and ChildContent containing non-interactive report details. For a native link with an independent disclosure, supply both Href and ChildContent. Put additional buttons or inputs in HeaderAction, not inside the primary DescriptionContent.

## Validation ledger

| Claim | Command / evidence | Result |
|---|---|---|
| Library Release build | dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror | Pass; 0 warnings / 0 errors at local checkpoint. |
| Demo Pages Release build | dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror | Pass; 0 warnings / 0 errors at local checkpoint. |
| Focused renderer semantics | dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ActionCardRenderSemanticsTests | Pass; 8/8. |
| Full solution Release build | dotnet build Bluent.sln --configuration Release --no-restore -warnaserror | Pass; 0 warnings / 0 errors. |
| Full solution tests | dotnet test Bluent.sln --configuration Release --no-build | Pass; 462/462. |
| Real browser matrix | scripts/quality/run_v3_actioncard.ps1 | Pass; Chrome/Edge × WebAssembly/Production InteractiveServer = 16/16 per cell, 64/64 total; no runtime, console or network errors. |
| Screenshot artifact integrity | node scripts/quality/inspect_v3_actioncard_evidence.mjs | Pass; 20/20 nonblank PNGs, viewport coverage and unique per-scenario SHA-256 digests. Integrity only; not approved visual parity. |
| Sass source | npm run build:scss --prefix src/Bluent.UI | Pass; existing repository/dependency deprecation notices remain. |
| Penpot | File/page/board IDs above | Four editable boards; AI REVIEWED · DESIGN ACCEPTED under maintainer-delegated task review for #453 (2026-12-05); not an independent human signature or pixel-diff certification. |
| Native Windows Contrast Themes | scripts/quality/probe_v3_actioncard_native_windows.mjs | Pass; 8/8 on Windows 11 Pro build 28000, Chrome, production InteractiveServer; native system colors/focus, Chromium AX tree and 320px LTR/RTL. See retained JSON/PNG. |

Renderer tests cover root attributes, button/link precedence, independent disclosure, aria-expanded/aria-controls, deferred-load persistence and the Boolean change callback, disabled controls/links, tooltip keyboard reachability and caller tabindex/name passthrough, and group semantics. Refresh results and exact branch head before Review.

## 2.x → v3 migration impact

The direct parameter names/types are retained, but interaction and DOM semantics deliberately change. The earlier implementation used a div-based header click handler that could toggle expansion and invoke OnClick together; callback invocation did not reliably pass the next Boolean value. The v3 task implementation uses native buttons/anchors and independent disclosure when action/navigation coexists with expanded content. It adds a semantic group root and retains deferred panel content after first mount.

Consumers relying on the previous whole-header click target, simultaneous action-plus-toggle behavior, root element snapshots, or interactive descendants nested in the primary description must review their usage. Use HeaderAction for independent header controls and ChildContent for expanded controls. Consumers relying on IsExpandedChanged must accept the corrected EventCallback<bool> next-state value. These are behavior/DOM changes even though the parameter types remain unchanged.

The existing 2.x ActionCard reference remains authoritative for released packages. No stable branch, 2.x asset, NuGet package, deployment or release is changed by this task branch.

## Acceptance boundary

The four owned Penpot boards are AI REVIEWED · DESIGN ACCEPTED under the maintainer-delegated task-level review for #453 on 2026-12-05. This is not an independent human signature or pixel-diff certification. The local Chrome/Edge × WebAssembly/Production InteractiveServer matrix is 64/64, with 20 integrity-checked PNG captures. Native Windows Contrast Themes passed 8/8 on Windows 11 Pro build 28000 / Chrome / production InteractiveServer. All 13 exact-head hosted GitHub Actions workflows and all reported jobs passed on task head `c7310e0728870470a4a342a7d4760c7eebf02f1c`; PR #594 was squash-merged into `bluent-v3` at `1e52484e67b6b9f9ba03d0f5850c81d20dd86726` on 2026-12-05. Issue #453 is Closed and Project #5 is Done. Spoken Narrator/NVDA/VoiceOver acceptance and pixel-diff parity against an approved baseline are not claimed; the PNGs are environment-specific diagnostics captured while native High Contrast Black was active.
