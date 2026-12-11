# Breadcrumb — source API and asset inventory (#467)

This inventory is source-checked against the current Bluent v3 task branch. It records existing API, not proposed Fluent features.

## Public types and members

| Type | Member | Type / value | Source |
|---|---|---|---|
| Breadcrumb | ChildContent | RenderFragment? | Breadcrumb.razor.cs |
| Breadcrumb | Size | BreadcrumbSize, default Medium | Breadcrumb.razor.cs |
| BreadcrumbSize | enum values | Small, Medium, Large | BreadcrumbSize.cs |
| BreadcrumbItem | Title | string, EditorRequired | BreadcrumbItem.razor.cs |
| BreadcrumbItem | Href | string? | BreadcrumbItem.razor.cs |
| BreadcrumbItem | Target | string? | BreadcrumbItem.razor.cs |
| BreadcrumbItem | Icon | IconDefinition? | BreadcrumbItem.razor.cs |

### Inherited parameter and member surface

- Bluent.Core.BluentComponentBase: capture-unmatched AdditionalAttributes, Class, Style, computed Id, GetClasses(), SetStateHasChanged().
- Bluent.UI.Components.BluentUiComponentBase: Tooltip, TooltipContent, TooltipPlacement (default Placement.Top), TooltipAppearance (default PopoverAppearance.Default), DisplayTooltipArrow (default false), and DisposeAsync().
- Neither Breadcrumb nor BreadcrumbItem declares a breadcrumb-specific event/callback or public method in the current source.
- No direct Items, AriaLabel, OnClick, Overflow, NavigationManager, or keyboard handler is present.

## Markup and composition

- Breadcrumb: <nav id class style><ol class="list">ChildContent</ol></nav>.
- BreadcrumbItem: child item and optional icon/target link; current detection is based on an empty Href. Current source emits an anchor without an href attribute and without aria-current, so current-page non-link semantics remain a #511 acceptance requirement, not an already-verified fact.
- The item currently renders a separate li.seperator containing FluentIcons.ChevronRight; decorative accessibility treatment is tracked by #511.
- Current source class names include bui-breadcrumb, small, large, list, item, current, seperator, icon, and active-icon.

## Style assets and tokens

File: src/Bluent.UI/Styles/Components/_breadcrumb.scss (imported from components.scss).

| Scope | Existing or private custom property | Baseline |
|---|---|---|
| Medium | --bui-breadcrumb-item-height | 32px |
| Medium | --bui-breadcrumb-text-line-height | --lineHeightBase300 |
| Medium | --bui-breadcrumb-text-font-size | --fontSizeBase300 |
| Medium | --bui-breadcrumb-icon-size | 20px |
| Small | item height / text / icon | 24px / Base200 / 16px |
| Large | item height / text / icon | 40px / Base400 / 22px |

The styling also uses existing spacing, typography, neutral foreground, subtle background, hover/pressed, font, stroke, radius and motion tokens. The RTL selector mirrors the directional chevron. No external image/font or new global token is required. Keyboard links use `:focus-visible` with a 2px outline and offset, sourced from `--colorStrokeFocus2` with system `Highlight` fallback. A forced-colors override preserves system Highlight; reduced-motion media disables transitions. These are private stylesheet behaviors and add no public parameter or global token.

## Demo and validation assets

- Route: /components/breadcrumbs
- Page: src/Bluent.UI.Demo.Pages/Pages/Components/Breadcrumbs.razor
- Focused tests: tests/RegexSampleGeneratorTest/BreadcrumbRenderSemanticsTests.cs
- No component-specific JavaScript module/resource exists; root navigation and scrolling are native browser behavior.
- No dedicated localization resource file is currently part of the root Breadcrumb API; the consumer supplies localized labels/content.

## Explicit non-inventory

Fluent React props and behaviors such as items, overflow, disabledFocusable, generated menu items, route matching, truncation policy and click callbacks are not part of this Blazor component's source API. Do not list these as supported or add without an approved API decision.
