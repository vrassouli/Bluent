# MasterContainer design and API contract — Issue #548

> **AI-reviewed engineering proposal; not an independent human designer sign-off or pixel-diff baseline.** This is an API-preservation and responsive-layout task, not authorization to create a new layout product.

## Design provenance

Owned design source: **Bluent v3 Design System**, Penpot file b64f6665-c9ab-80b5-8008-c4ac99d9d000.

- Page 133: **MasterContainer API & responsive contract · #548 · DRAFT**, 4fdb772f-14c2-80b5-8009-1fb8ff918796.
- Anatomy and public surface: 4fdb772f-14c2-80b5-8009-1fb8ffb26826.
- Responsive states and lifecycle: 4fdb772f-14c2-80b5-8009-1fb90172118a.
- API inventory and ownership/accessibility: 4fdb772f-14c2-80b5-8009-1fb9039812c3.
- Verification matrix and acceptance boundaries: 4fdb772f-14c2-80b5-8009-1fba89e0189b.

The boards are editable, AI-authored engineering proposals. They record the current source-backed anatomy, public parameters, responsive ownership and unverified acceptance areas. They are not human design approval, pixel-diff certification, or native accessibility evidence.

## Product intent and Fluent 2 mapping

MasterContainer is a page-level master/detail composition primitive. Its two content regions are consumer-owned; its nested Drawer supplies the existing responsive detail surface. The proposal uses familiar Fluent business-app hierarchy without introducing an additional Fluent dialog/modal contract.

Keep the current MasterPanel and DetailPanel slots. The component owns only layout and the request to open its embedded responsive Drawer. The host owns data, selection, routing, authorization, and all fragment content semantics.

## Source-backed API contract

Preserve exactly seven direct parameters:

| Parameter | Type | Default |
|---|---|---|
| MasterPanel | RenderFragment? | null |
| DetailPanel | RenderFragment? | null |
| Breakpoint | Breakpoints | Breakpoints.Md |
| MasterWidth | int? | null |
| DrawerHeader | string? | null |
| OpenDetails | bool | false |
| OnClose | EventCallback<dynamic?> | default callback |

MasterWidth is a CSS maximum width, not a fixed-width guarantee. A null value falls back to the numeric breakpoint. OpenDetails is a controlled request: the host should return it to false after the close callback. The Drawer close pipeline awaits the supplied OnClose callback.

Inherited root members are Class, Style, AdditionalAttributes, and computed Id. The root must forward those standard attributes. Do not add a parameter, enum, event, callback, service, public method, or package dependency.

## Layout and lifecycle contract

- Root element remains the existing .master-container flex composition.
- .master renders MasterPanel; MasterWidth ?? (int)Breakpoint determines its max-width.
- .detail renders one existing Drawer configured with the supplied breakpoint and DrawerSize.Full; DrawerContent.Title receives DrawerHeader and its body renders DetailPanel.
- At/above the breakpoint, the nested Drawer is in-flow. Below it, the Drawer starts hidden and can be opened by OpenDetails.
- The component does not own a service host, overlay sibling, modal keyboard/focus manager, data provider, selection model, or service disposal.
- MediaQuery was an unused listener whose callback only updated a private field never read. Remove it and the unused state without replacing Drawer CSS behavior.
- OnClose must return/await its callback Task; do not discard the host's asynchronous completion.

## Accessibility and direction

The component does not emit a named region or modal dialog semantics. DrawerHeader is a visible DrawerContent heading only, not a surface accessible name. No aria-modal, focus trap, Escape listener, keyboard model, or focus-return target is owned by MasterContainer.

The host names the surrounding region and supplies semantic controls in both fragments. On narrow layouts it ensures a reachable close path. DOM order remains unchanged; RTL is a direction/layout concern, not a new component keyboard contract.

## Implementation parity map

| Design artifact | Source / demo mapping |
|---|---|
| Master and detail anatomy | MasterContainer.razor, .master-container, .master, .detail |
| Responsive Drawer state | Drawer, DrawerContent, Breakpoint, OpenDetails |
| API and inherited root attributes | MasterContainer.razor.cs, root AdditionalAttributes / Id / class / style |
| Consumer composition | src/Bluent.UI.Demo.Pages/Pages/Components/MasterContainers.razor |
| Callback lifecycle | HandleDrawerClosed and MasterContainerRenderSemanticsTests.DrawerCloseAwaitsTheConsumerOnCloseCallback |
| Public API compatibility | MasterContainerRenderSemanticsTests.PublicDirectParameterSurfaceIsUnchangedAndUsesTheExistingBase |

This mapping is engineering traceability, not a claim of pixel-level approval.

## Acceptance boundaries

Required: exact public API preservation, root attribute forwarding, async close callback propagation, responsive LTR/RTL validation, Light/Dark and reduced-motion/forced-colors inspection, focused renderer/API tests, a discoverable demo, canonical docs, migration ledger, task Skill, and the full Release quality gates.

Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, and independent human designer approval must be reported only when directly performed. Chromium AX inspection and browser forced-colors emulation are not substitutes.
