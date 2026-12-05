# ActionCard — Bluent v3 implementation record

> **Unreleased v3 task-branch work.** This page documents Issue [#453](https://github.com/vrassouli/Bluent/issues/453) on branch v3/issue-453-actioncard targeting bluent-v3. It is not a released v3 or NuGet API. Existing 2.x consumers must use the [current ActionCard reference](../../components/action-card.md).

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
| Design status | Three editable boards marked AI REVIEWED · V3 PROPOSAL; not independent human sign-off or pixel-diff acceptance |
| Maturity | Local source/build/renderer checkpoint; browser parity and final product acceptance remain open |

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

## Verified consumer usage

The source-backed showcase is /components/action-cards in Bluent.UI.Demo.Pages. It covers static information, @bind-IsExpanded, deferred content, HeaderAction, action-plus-disclosure, link-plus-disclosure, disabled action/link and ActionCardGroup.

The core action example is an ActionCard with Title="Monthly reports", Description="Open reporting", OnClick="OpenReports", and ChildContent containing non-interactive report details. For a native link with an independent disclosure, supply both Href and ChildContent. Put additional buttons or inputs in HeaderAction, not inside the primary DescriptionContent.

## Validation ledger

| Claim | Command / evidence | Result |
|---|---|---|
| Library Release build | dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror | Pass; 0 warnings / 0 errors at local checkpoint. |
| Demo Pages Release build | dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror | Pass; 0 warnings / 0 errors at local checkpoint. |
| Focused renderer semantics | dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ActionCardRenderSemanticsTests | Pass; 8/8. |
| Sass source | npm run build:scss --prefix src/Bluent.UI | Pass; existing repository/dependency deprecation notices remain. |
| Penpot | File/page/board IDs above | Three editable boards exist; AI-reviewed proposal only. |
| Native Windows Contrast Themes and spoken AT | Not yet run for this issue | Open; Chromium emulation/AX is not native OS or screen-reader certification. |

Renderer tests cover root attributes, button/link precedence, independent disclosure, aria-expanded/aria-controls, deferred-load persistence and the Boolean change callback, disabled controls/links, tooltip keyboard reachability and caller tabindex/name passthrough, and group semantics. Refresh results and exact branch head before Review.

## 2.x → v3 migration impact

The direct parameter names/types are retained, but interaction and DOM semantics deliberately change. The earlier implementation used a div-based header click handler that could toggle expansion and invoke OnClick together; callback invocation did not reliably pass the next Boolean value. The v3 task implementation uses native buttons/anchors and independent disclosure when action/navigation coexists with expanded content. It adds a semantic group root and retains deferred panel content after first mount.

Consumers relying on the previous whole-header click target, simultaneous action-plus-toggle behavior, root element snapshots, or interactive descendants nested in the primary description must review their usage. Use HeaderAction for independent header controls and ChildContent for expanded controls. Consumers relying on IsExpandedChanged must accept the corrected EventCallback<bool> next-state value. These are behavior/DOM changes even though the parameter types remain unchanged.

The existing 2.x ActionCard reference remains authoritative for released packages. No stable branch, 2.x asset, NuGet package, deployment or release is changed by this task branch.

## Acceptance boundary

The three owned Penpot boards are AI-reviewed proposals. Human design sign-off, pixel-diff parity, real browser matrix, native Windows contrast themes, spoken Narrator/NVDA/VoiceOver acceptance and exact-head hosted CI are not claimed. Keep the issue In progress until these gates, maintainer review and PR merge into bluent-v3 are complete.
