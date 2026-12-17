# ActionCardGroup — source API and asset inventory (#525)

## Public CLR surface

| Member | Declaring type | Kind | Type | Default / behavior |
|---|---|---|---|---|
| ChildContent | ActionCardGroup | Parameter | RenderFragment? | null |
| Id | BluentUiComponentBase / BluentComponentBase | Inherited computed property | string | Derived from unmatched root id attribute |
| Class | BluentUiComponentBase / BluentComponentBase | Inherited parameter | string? | null |
| Style | BluentUiComponentBase / BluentComponentBase | Inherited parameter | string? | null |
| AdditionalAttributes | BluentUiComponentBase / BluentComponentBase | Inherited capture-unmatched parameter | IReadOnlyDictionary<string, object>? | null; id/class/style/role are component-owned or filtered |
| Tooltip | BluentUiComponentBase / BluentComponentBase | Inherited parameter | string? | null |
| TooltipContent | BluentUiComponentBase / BluentComponentBase | Inherited parameter | RenderFragment? | null |
| TooltipPlacement | BluentUiComponentBase / BluentComponentBase | Inherited parameter | Placement | Top |
| TooltipAppearance | BluentUiComponentBase / BluentComponentBase | Inherited parameter | PopoverAppearance | Default |
| DisplayTooltipArrow | BluentUiComponentBase / BluentComponentBase | Inherited parameter | bool | false |

The table is the ActionCardGroup surface only. Parameters declared by child ActionCard, parent Card or outer consumer controls do not belong to this component's API. Reflection tests guard the direct one-parameter contract.

## Source and consumer assets

| Asset | Path | Ownership / purpose |
|---|---|---|
| Razor root | src/Bluent.UI/Components/ActionCardComponent/ActionCardGroup.razor | Semantic wrapper markup and root role |
| Code-behind | src/Bluent.UI/Components/ActionCardComponent/ActionCardGroup.razor.cs | Direct ChildContent parameter, CSS class and protected attribute filtering |
| Sass | src/Bluent.UI/Styles/Components/_action-card-group.scss | Shared boundary and vertical seamless child composition |
| Parent card Sass | src/Bluent.UI/Styles/Components/_action-card.scss | Child action, disclosure, responsive, theme and focus behavior |
| Family showcase | src/Bluent.UI.Demo.Pages/Pages/Components/ActionCards.razor | Broader ActionCard family context |
| Independent showcase | src/Bluent.UI.Demo.Pages/Pages/Components/ActionCardGroups.razor | #525 standalone group cases |
| Production SSR probe | src/Bluent.UI.Demo.SSR/Components/Pages/ActionCardGroupServerProbe.razor | #525 production InteractiveServer route |
| Renderer tests | tests/RegexSampleGeneratorTest/ActionCardRenderSemanticsTests.cs | Group and family semantics |
| Canonical reference | docs/v3/components/action-card-group.md | Source-backed v3 component reference |
| Design/API | docs/v3/design/ACTIONCARDGROUP-DESIGN-AND-API-CONTRACT.md | Owned Penpot contract and decisions |
| Migration | docs/v3/design/MIGRATION-IMPACT-LEDGER.md | M93 |
| Task Skill | .agents/skills/bluent-v3-actioncardgroup/SKILL.md | Durable contributor/agent contract |

## Semantics and negative API inventory

- Root: `div[role="group"]`; role is component-owned.
- Supported caller naming: aria-label / aria-labelledby; supported additional direction/language and data/ARIA attributes pass through.
- No direct Orientation, Gap, Size, Density, Appearance, Selection, Disabled, Items, Value, OnChange, TabIndex, keyboard-navigation or focus-manager API exists.
- The group does not own click, route, selected, expanded or disabled state.
- No JS asset, service, localization resource or package dependency is owned by ActionCardGroup.

## External/runtime dependencies

The group uses existing Bluent component base behavior and existing ActionCard children. Any browser interaction, focus ring, disclosure, navigation, tooltip, reduced-motion or forced-colors behavior belongs to the existing child controls and browser-native elements. No new package, JS module or design token is introduced.
