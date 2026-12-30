# MdiTabToolbarItem — design and API contract (#541)

> Unreleased Bluent v3 component coverage. This issue is a source/API and accessibility projection refinement of the existing MDI document toolbar; it does not create a new public component API.

## Source of truth and design provenance

- Issue: https://github.com/vrassouli/Bluent/issues/541
- Parent MDI API/reference: `docs/v3/components/mdi-tabs.md`
- Public inventory: `docs/v3/design/MDITAB-API-ASSET-INVENTORY.md`
- Source: `src/Bluent.UI.Utilities/MdiTab/MdiTabToolbarItem.razor(.cs)`
- Command abstractions: `src/Bluent.UI.Utilities/Abstractions/DocumentToolbarItem.cs`
- Shared command primitive: `src/Bluent.UI/Components/ToolbarComponent/ToolbarButton.cs`
- Shared separator primitive: `src/Bluent.UI/Components/ToolbarComponent/ToolbarDivider.razor(.cs)`
- Demo: `/mdi`, `src/Bluent.UI.Demo.Pages/Pages/Mdi/`
- Focused tests: `tests/RegexSampleGeneratorTest/MdiTabToolbarItemRenderSemanticsTests.cs` and `MdiTabRenderSemanticsTests.cs`
- Evidence: `docs/v3/quality/evidence/issue-541/README.md` and `AI-REVIEW.md`
- Owned editable design: Penpot **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 102 (`e930738c-cbbf-8074-8009-1edf254ce230`), [open page](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=e930738c-cbbf-8074-8009-1edf254ce230).
  - Board 01 — Anatomy and public API: `e930738c-cbbf-8074-8009-1edf785cec75`
  - Board 02 — Command states, themes and responsive: `e930738c-cbbf-8074-8009-1edf7edc322c`
  - Board 03 — Accessibility, RTL and lifecycle: `e930738c-cbbf-8074-8009-1edf88508e9a`

The three editable boards are an AI-authored engineering/design draft. They are not a human designer sign-off, pixel-diff certification, native OS high-contrast result or spoken assistive-technology validation.

## Public API — preserve exactly

- `MdiTabToolbarItem` remains in `Bluent.UI.Utilities` and declares only the existing `[Parameter] Document : IMdiDocument?`.
- `DocumentToolbarItem` remains the abstract base type.
- `DocumentToolbarDivider` remains a parameterless divider item.
- `DocumentToolbarCommand` retains `Icon`, async `OnClick`, optional `Text`, optional `Tooltip`, and `CanExecute` (defaulting to `true`).
- No new public parameter, event, method, enum, service, localization key, CSS token, JavaScript module or package dependency is introduced by #541.

## Projection and behavior

1. When `Document` is null, render no document command items.
2. Iterate `Document.Items` in source order. `DocumentToolbarDivider` projects to the shared `ToolbarDivider`; `DocumentToolbarCommand` projects to the shared `ToolbarButton`.
3. Preserve command icon, optional visible text, tooltip, async click callback and availability predicate.
4. `CanExecute()` maps to the shared native `disabled` attribute. Do not add a competing disabled state model.
5. **Accessible label and Overflow title:** derive `MenuLabel` from non-whitespace `Text`; otherwise use `Tooltip`. Pass `Tooltip` independently to shared Tooltip behavior. This gives an icon-only primary command a useful `aria-label` and gives the More-menu projection a meaningful `MenuItem.Title`. If both `Text` and `Tooltip` are absent/whitespace, the document command has no component-supplied name; consumers must provide a meaningful Tooltip for icon-only commands.
6. The command's `OnClick` remains the source of activation. The component does not add confirmation, persistence, history or error handling.

## Responsibility boundaries

- `MdiTabToolbarItem` projects the active document's item collection and tracks document/command-manager/MDI notification lifetimes.
- `Toolbar` owns toolbar semantics, orientation and keyboard/roving-focus behavior.
- `ToolbarButton` owns native button semantics, Tooltip presentation, icon-only primary accessible naming through `MenuLabel`, and the More-menu item title.
- `ToolbarDivider` owns the primary separator and its existing overflow `MenuDivider` projection.
- `Overflow` owns measurement and relocation. `Popover` owns popup positioning/dismissal/focus restoration. `MenuList` owns menu traversal.
- `MdiTabList`/`MdiTab` own active document selection and close behavior. Host applications own document persistence and command policy.

Do not add an MDI-local keyboard handler, focus registry, popup, overflow measurement, tab semantics or new MDI styling/tokens.

## Lifecycle and refresh

- Subscribe once to the built-in internal `IMdiServiceEvents.OnTabItemStateChanged` notification.
- Track the exact current `Document.CommandManager` instance. On parameter refresh, detach from the previous manager before subscribing to a replacement.
- Observe `CommandExecuted` and `SavePointChanged` for the active manager and request a render through `InvokeAsync`.
- Ignore late notifications after disposal; detach MDI and command-manager handlers on idempotent `DisposeAsync`.
- Do not publish `IMdiServiceEvents` or any new notification contract as public API.

## Fluent 2 / state coverage

Reuse the existing Bluent `Toolbar`, `ToolbarButton`, `ToolbarDivider`, `Button`, `MenuDivider`, `Overflow`, `Popover` and `MenuList` behavior rather than introducing a second style system. Review visible-text and icon-only commands, enabled/disabled state, divider grouping, narrow overflow/More, Light/Dark host theme, LTR/Persian RTL and focus/keyboard behavior inherited from the shared primitives. No MDI-specific animation, motion token or forced-colors override is added.

## Verification contract

```bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter 'FullyQualifiedName~MdiTabToolbarItemRenderSemanticsTests|FullyQualifiedName~MdiTabRenderSemanticsTests'
dotnet build src/Bluent.UI.Utilities/Bluent.UI.Utilities.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
python3 scripts/quality/audit_v3_public_inventory.py --check
git diff --check
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
```

Review real `/mdi` output at a wide and narrow viewport, with LTR and Persian RTL and Light/Dark theme. Confirm Toolbar/Overflow/Popover/MenuList own actual focus and keyboard behavior. Static HtmlRenderer proves rendered markup only; it does not prove browser overflow measurement, popup focus restoration, native OS contrast or spoken screen-reader output.
