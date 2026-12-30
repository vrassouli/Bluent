# MessageBar — public API and asset inventory (#471)

> Source audit for the unreleased v3 task branch. This is a source inventory, not a released package promise.

## Source and public types

| Item | CLR/source evidence | Contract |
| --- | --- | --- |
| Component | MessageBar — Components/MessageBarComponent/MessageBar.razor(.cs) | Public Blazor component in Bluent.UI.Components. |
| Intent enum | MessageBarType.cs | Default, Warning, Danger, Success, Information. |
| Icon value | IconDefinition? | Uses an explicit caller value when present; otherwise maps Type to a FluentIcons glyph. |
| Dismiss callbacks | EventCallback / EventCallback<bool> | OnDismiss override takes precedence; otherwise DismissedChanged(true) is invoked. |
| Content slots | RenderFragment? ChildContent, Actions | ChildContent is message text/body; Actions are outside the live region. |

## Direct parameters

| Name | Type | Default | Source behavior |
| --- | --- | --- | --- |
| Type | MessageBarType | Default | Selects root type class, icon and live-region role. |
| Dismissed | bool | false | Hidden-state input; changed external parameter transitions synchronize both directions. |
| DismissedChanged | EventCallback<bool> | default | Receives true from built-in dismissal path. |
| Dismissable | bool | false | Toggles the close button. |
| DismissButtonLabel | string? | null | Optional accessible-name override; built-in English/Persian resources apply when blank. |
| ChildContent | RenderFragment? | null | Message content. |
| Actions | RenderFragment? | null | Separate interactive action slot. |
| Multiline | bool | false | Adds the multiline layout class. |
| OnDismiss | EventCallback | default | Existing callback override. Parent manages Dismissed state if provided. |
| Icon | IconDefinition? | null | Optional intent-icon override. |

## Inherited public surface

The component inherits from BluentUiComponentBase / BluentComponentBase. The consumer-facing inherited surface includes Id, Class, Style, AdditionalAttributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow and the base state/lifecycle methods. Exact base ownership is retained; this task adds no MessageBar-specific JavaScript module or disposal override.

## Rendered asset and DOM inventory

| Part | Native/source representation | Accessibility ownership |
| --- | --- | --- |
| Root | div.bui-message-bar | Host layout and unmatched attributes |
| Intent icon | Bluent Icon component | Decorative aria-hidden |
| Message body | div.body | role=status or alert; aria-atomic=true |
| Dismiss | div.dismiss containing Bluent Button | Button owns native keyboard activation and accessible name |
| Actions | div.actions containing caller fragment | Consumer owns names and semantics for each action |

No dedicated JavaScript, image, font, package or DI service is added. Two embedded MessageBar resources provide English and Persian dismiss names. Existing Bluent icon definitions and theme tokens are reused. The component remains in the existing Bluent.UI package and static component CSS pipeline.

## CSS token and selector inventory

- Root selector: .bui-message-bar
- Layout modifiers: .multiline, .warning, .danger, .success, .information
- Neutral tokens: --colorNeutralBackground3, --colorNeutralStroke1, --colorNeutralForeground1, --colorNeutralForeground3
- Status tokens: --colorStatusWarning*, --colorStatusDanger*, --colorStatusSuccess*, --colorStatusInfo*
- Geometry/typography tokens: --spacingHorizontalS, --spacingHorizontalM, --spacingVerticalMNudge, --borderRadiusMedium, --fontSizeBase500, --fontSizeBase300, --fontWeightRegular, --lineHeightBase300
- Layout uses CSS Grid and logical inline/block padding; narrow screens reflow at 480px; forced-colors uses Canvas and CanvasText.

## Evidence references

- Canonical component: ../components/message-bar.md
- Design/API contract: MESSAGEBAR-DESIGN-AND-API-CONTRACT.md
- Focused renderer tests: ../../../../tests/RegexSampleGeneratorTest/MessageBarRenderSemanticsTests.cs
- Demo: ../../../../src/Bluent.UI.Demo.Pages/Pages/Components/MessageBars.razor
- Tracking issue: https://github.com/vrassouli/Bluent/issues/471
