# Bluent v3 DrawerContent — Issue #547 consumer contract

> Use this task Skill for the public `DrawerContent` consumer inventory, edge cases, demo and direct-render tests under [Issue #547](https://github.com/vrassouli/Bluent/issues/547). The broader Drawer and service-host contract remains owned by the completed [Issue #460](https://github.com/vrassouli/Bluent/issues/460) family Skill. This is unreleased v3 work, not a released v3 API; the existing 2.x consumer documentation and installed package remain authoritative for released applications.

## Sources of truth

- Canonical Drawer / DrawerContent documentation: [Drawer v3 reference](../../../docs/v3/components/drawer.md).
- Design/API contract: [Drawer design/API contract](../../../docs/v3/design/DRAWER-DESIGN-AND-API-CONTRACT.md).
- Full API/asset inventory: [Drawer API/asset inventory](../../../docs/v3/design/DRAWER-API-ASSET-INVENTORY.md).
- Family-level host behavior, accessibility, modal keyboard ownership, lifecycle and migration: [Drawer family Skill #460](../bluent-v3-drawer/SKILL.md).
- Source: `src/Bluent.UI/Components/DrawerComponent/DrawerContent.razor(.cs)`.
- Service composition: `src/Bluent.UI/Services/DrawerService.cs`.
- Showcase: `/components/drawers`, `src/Bluent.UI.Demo.Pages/Pages/Components/Drawers.razor`.
- Dynamic demo body: `src/Bluent.UI.Demo.Pages/Pages/Components/DrawerComponents/DynamicParameterDrawerContent.razor`.
- Direct render tests: `tests/RegexSampleGeneratorTest/DrawerContentRenderSemanticsTests.cs`.
- Family service-host tests: `tests/RegexSampleGeneratorTest/DrawerContainerTests.cs` and `tests/RegexSampleGeneratorTest/ContainersHostTests.cs`.
- Owned Penpot: Bluent v3 Design System, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 130 `ece5d74f-da10-808d-8009-1f366c1b93e3`; boards `ece5d74f-da10-808d-8009-1f366c4af6d2`, `ece5d74f-da10-808d-8009-1f36c1e58069`, and `ece5d74f-da10-808d-8009-1f39e4df119e`.

## Public contract — preserve exactly

- Package/namespace: `Bluent.UI` / `Bluent.UI.Components`; public CLR type `DrawerContent`. Do not rename or move it.
- Direct parameters: `Title : string`, `ChildContent : RenderFragment?`, `ContentComponentType : Type?`, `ContentParameters : IDictionary<string, object?>?`, `FooterContent : RenderFragment?`, `ShowDismissButton : bool` (default `true`), `DismissButtonLabel : string?`. Do not add parameters, events, callbacks, services, tokens or public methods in #547.
- The component renders a visible `h2`, optional built-in dismiss Button, a body wrapper and an optional semantic `footer`. `FooterContent == null` omits the footer wrapper.
- If `ContentComponentType` is non-null, render `DynamicComponent` with `ContentParameters`; this takes precedence over `ChildContent`. Otherwise render `ChildContent`.
- Dismiss accessible-name/title precedence is non-whitespace `DismissButtonLabel` → non-whitespace cascading `Drawer.CloseButtonLabel` → localized `Dismiss` for blank Title or `DismissTitle(Title)`. Whitespace override is treated as absent.
- `ShowDismissButton=false` removes the built-in close affordance. The consumer must supply a separate reachable close action, often in `FooterContent`. The built-in click calls only the cascading `Drawer?.Close()`.

## Service-overload distinction

- `IDrawerService.ShowAsync<T>(title, parameters, configBuilder)` creates `DrawerContent`, assigns the title, `ShowDismissButton`, `DismissButtonLabel`, `ContentComponentType = typeof(T)` and `ContentParameters`, then hosts it in the Drawer.
- `IDrawerService.ShowAsync<T>(parameters, config)` renders `T` directly as the Drawer body. It does not create `DrawerContent` or set its dynamic-component properties.
- Direct `<Drawer><DrawerContent ... /></Drawer>` composition is valid when the consumer needs the component's slots/parameters explicitly.

## Ownership boundaries

- `DrawerContent` owns only its heading, content selection, optional footer and local dismiss affordance.
- The parent `Drawer` / `DrawerContainer` owns surface/overlay, responsive mode, accessibility name/description, modal keyboard/focus policy, stack, service orchestration and cleanup. Do not add a second Escape listener, focus trap, JS module, portal or service host here.
- `ContainersHostRegistry` enforces one `<Containers />` host per scoped DI scope; host disposal and pending-request completion are covered by the family host implementation/tests.
- Preserve English and fa-IR localized dismiss resources and existing logical RTL layout. Do not infer native OS Forced Colors or spoken AT acceptance from HtmlRenderer tests.
- The app-owned `DrawerContent` name-collision negative fixture must keep failing with `CS0104`; this is a compatibility control, not a bug to suppress by renaming the public type.

## Verification

Run from repository root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --warnaserror --filter FullyQualifiedName~DrawerContentRenderSemanticsTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --warnaserror --filter FullyQualifiedName~DrawerContainerTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/audit_v3_public_inventory.py --check
~~~

The task-specific renderer checks establish markup/parameter contracts only. Use the #460 family browser evidence for host-level modal, keyboard, RTL and responsive behavior; record exact-head runtime checks separately. Native Windows Contrast Themes and spoken NVDA/Narrator/VoiceOver output are not claimed unless actually performed.

## Workflow and release boundary

Keep this work on `v3/issue-547-drawercontent`, targeting `bluent-v3`. Do not modify v2.x or stable `Dev`/`main`, publish NuGet, tag or deploy. Keep the actual Project #5 sequence: Backlog → Ready → In progress → Review → Done. Review requires a PR to `bluent-v3` with exact-head evidence; Done requires accepted merge into `bluent-v3`.
