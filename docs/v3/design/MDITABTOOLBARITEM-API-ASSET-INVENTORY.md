# MdiTabToolbarItem — API and asset inventory (#541)

## Public surface

| Type | Member | Source | Disposition |
|---|---|---|---|
| `MdiTabToolbarItem` | `Document : IMdiDocument?` | `MdiTabToolbarItem.razor.cs` | Existing parameter; preserve exactly. |
| `MdiTabToolbarItem` | `DisposeAsync() : ValueTask` | `MdiTabToolbarItem.razor.cs` | Existing async disposal contract; preserve. |
| `DocumentToolbarCommand` | `Icon`, `OnClick`, `Text`, `Tooltip`, `CanExecute` | `Abstractions/DocumentToolbarItem.cs` | Existing command contract; no new member. |
| `DocumentToolbarDivider` | parameterless item | `Abstractions/DocumentToolbarItem.cs` | Existing divider item; no new member. |

No public API is added by #541. `GetMenuLabel` is a private projection helper, not a public or internal consumer contract.

## Implementation assets

| Asset | Responsibility |
|---|---|
| `src/Bluent.UI.Utilities/MdiTab/MdiTabToolbarItem.razor(.cs)` | Document-item projection, command-label fallback and existing notification lifecycle. |
| `src/Bluent.UI/Components/ToolbarComponent/ToolbarButton.cs` | Shared native command button, icon-only ARIA naming and More-menu title. |
| `src/Bluent.UI/Components/ToolbarComponent/ToolbarDivider.razor(.cs)` | Shared toolbar separator/overflow divider projection. |
| `src/Bluent.UI.Utilities/Abstractions/DocumentToolbarItem.cs` | Document command and divider types. |
| `src/Bluent.UI.Demo.Pages/Pages/Mdi/Doc2.razor.cs` | Visible MDI demonstration of an icon-only command named by Tooltip. |
| `tests/RegexSampleGeneratorTest/MdiTabToolbarItemRenderSemanticsTests.cs` | Accessible-name fallback, precedence, disabled/divider and existing parameter-contract regressions. |
| `tests/RegexSampleGeneratorTest/MdiTabRenderSemanticsTests.cs` | Existing manager-replacement and disposal regression coverage. |
| `docs/v3/quality/evidence/issue-541/` | Design provenance, focused verification and AI review record. |
| `.agents/skills/bluent-v3-mdi-tab-toolbar-item/SKILL.md` | Task-specific engineering handoff for the unreleased v3 change. |

## Dependencies and exclusions

Reuses existing Bluent UI and Utilities packages, shared Toolbar/ToolbarButton/ToolbarDivider/Overflow/Popover/MenuList, `IMdiDocument`, `IMdiService`, the internal MDI notification contract and `CommandManager`. No new NuGet/npm dependency, public service/event, JavaScript, CSS asset, theme token, localization resource or persistence provider is introduced. Existing 2.x consumer docs, assets and packages remain unchanged.
