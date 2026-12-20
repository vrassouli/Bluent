# MasterContainer public API and asset inventory — #548

> Unreleased v3 inventory; preserve the existing exported CLR type and direct parameters.

## Compiled public surface

Type: Bluent.UI.Components.MasterContainer, package Bluent.UI, base type Bluent.Core.BluentComponentBase.

| Member | CLR type | Source | Kind |
|---|---|---|---|
| MasterPanel | Microsoft.AspNetCore.Components.RenderFragment | MasterContainer.razor.cs | Parameter |
| DetailPanel | Microsoft.AspNetCore.Components.RenderFragment | MasterContainer.razor.cs | Parameter |
| Breakpoint | Bluent.UI.Components.Breakpoints | MasterContainer.razor.cs | Parameter |
| MasterWidth | System.Nullable<System.Int32> | MasterContainer.razor.cs | Parameter |
| DrawerHeader | System.String | MasterContainer.razor.cs | Parameter |
| OpenDetails | System.Boolean | MasterContainer.razor.cs | Parameter |
| OnClose | Microsoft.AspNetCore.Components.EventCallback<System.Object> | MasterContainer.razor.cs | Parameter |

Direct parameters: exactly seven. The source and compiled API snapshot are guarded by the focused MasterContainerRenderSemanticsTests and the repository compiled-contract tool. No public methods, events, fields, constructors, enums, or dependencies were added by #548.

## Inherited API

Base type: Bluent.Core.BluentComponentBase.

- Class, Style, AdditionalAttributes are inherited Blazor parameters.
- Id is computed from the unmatched id attribute, not a declared direct MasterContainer parameter.
- The Razor root forwards unmatched attributes, computed Id, GetComponentClass() and GetComponentStyle().

## Source and static assets

| Concern | Ownership / file | Change in #548 |
|---|---|---|
| Razor rendering | src/Bluent.UI/Components/MasterContainer/MasterContainer.razor | Forward inherited root attributes; remove unused MediaQuery element |
| Parameter declarations/lifecycle | src/Bluent.UI/Components/MasterContainer/MasterContainer.razor.cs | Keep seven parameters; remove unused state; await OnClose |
| Master/detail styles | src/Bluent.UI/Styles/Components/_master-container.scss | Reuse existing CSS |
| Drawer surface | src/Bluent.UI/Components/DrawerComponent/ | Reuse existing responsive Drawer; no API changes |
| JavaScript | None owned by MasterContainer | No new module |
| Localization | None owned by MasterContainer | No new resources |
| Demo | src/Bluent.UI.Demo.Pages/Pages/Components/MasterContainers.razor | Added route /components/master-containers |
| Demo discovery | src/Bluent.UI.Demo.Pages/Layout/Side.razor | Added navigation item |
| Focused tests | tests/RegexSampleGeneratorTest/MasterContainerRenderSemanticsTests.cs | Added API, renderer and async callback regressions |

## Design and documentation artifacts

- Penpot file: b64f6665-c9ab-80b5-8008-c4ac99d9d000
- Page 133: 4fdb772f-14c2-80b5-8009-1fb8ff918796
- Boards: 4fdb772f-14c2-80b5-8009-1fb8ffb26826, 4fdb772f-14c2-80b5-8009-1fb90172118a, 4fdb772f-14c2-80b5-8009-1fb9039812c3, 4fdb772f-14c2-80b5-8009-1fba89e0189b
- Canonical reference: ../components/master-container.md
- Design/API contract: MASTERCONTAINER-DESIGN-AND-API-CONTRACT.md
- Task Skill: ../../../.agents/skills/bluent-v3-mastercontainer/SKILL.md
- Migration: M116 in MIGRATION-IMPACT-LEDGER.md
