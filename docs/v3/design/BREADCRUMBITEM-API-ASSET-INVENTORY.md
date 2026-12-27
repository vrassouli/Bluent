# BreadcrumbItem — source API and asset inventory (#511 / #765)

## Source snapshot

| Item | Source-backed contract |
|---|---|
| Component | Bluent.UI.Components.BreadcrumbItem |
| Root partial | src/Bluent.UI/Components/BreadcrumbComponent/BreadcrumbItem.razor(.cs) |
| Direct parameters | Title, Href, Target, Icon, OnClick |
| Title | string, required / EditorRequired |
| Href | string?, defaults to null |
| Target | string?, defaults to null |
| Icon | IconDefinition?, defaults to null |
| OnClick | EventCallback, defaults to default (no delegate) |
| Current state | string.IsNullOrEmpty(Href) && !OnClick.HasDelegate |
| Root composition | Bluent.UI.Components.Breadcrumb owns nav / ordered list / size / scrolling |
| Parent stylesheet | src/Bluent.UI/Styles/Components/_breadcrumb.scss |

## Inherited component base

BreadcrumbItem derives from BluentUiComponentBase / BluentComponentBase and retains:

- Id (computed when the consumer has not supplied one)
- Class, Style, AdditionalAttributes
- Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow
- Shared state refresh and asynchronous disposal inherited from the common base.

No new base parameter, injected service, JavaScript module, resource file, global design token, package or external dependency is added.

## Rendered asset / DOM map

| Source | Runtime output | Accessibility treatment |
|---|---|---|
| Title | span.title | Visible accessible text |
| Href non-empty | Native a href (with optional @onclick if OnClick.HasDelegate) | Native link semantics |
| OnClick without Href | Native button type="button" with @onclick | Native button semantics |
| Target | Native anchor target | Not rendered on button or current item |
| Icon | Existing Bluent Icon component; optional regular/filled pair | aria-hidden="true" |
| Ancestor divider | li.separator[aria-hidden="true"] and FluentIcons.ChevronRight | Excluded from AX tree |
| Current location | li[aria-current="page"] > span.current | Non-link list item; DOM current-state token |
| Item CSS | _breadcrumb.scss | Reuses existing root size/theme variables for both `a` and `button` |
| Compiled CSS | Styles/Components/components.css, wwwroot/bluent.ui.components.min.css | Existing bundle, no new static asset family |

## Deliberate non-assets / non-API

No owned JavaScript, localization resources, overflow menu, ellipsis item, item collection, Disabled, custom keyboard navigation, item size, density or global token is introduced. Fluent 2 disabledFocusable, overflow collapse and truncation remain documented gaps requiring separate approval.

## Verification sources

- Renderer contract: tests/RegexSampleGeneratorTest/BreadcrumbItemRenderSemanticsTests.cs
- Runnable demo: /components/breadcrumbs
- Production SSR fixture: /compatibility/breadcrumbs-server
- Browser probe / runner: scripts/quality/probe_v3_breadcrumbitem.mjs, scripts/quality/run_v3_breadcrumbitem.ps1
- Evidence: docs/v3/quality/evidence/issue-511/README.md
