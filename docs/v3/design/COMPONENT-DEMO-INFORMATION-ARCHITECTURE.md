# Component Demo information architecture — Issue #421

**Purpose.** Define the navigation and page composition for the 106 public component candidates mapped by the #494 source census. This is an engineering information-architecture record for the current Demo implementation, not a signed visual design or final Fluent 2 design approval.

## Design provenance and review status

- Source design workspace: **Bluent v3 Design System**, Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Related existing Component Lab page: Page 42, `e775e67c-d9da-804b-8008-cc7c2dd7ecf7`.
- Existing Page 42 boards describe the Component Lab shell and its distinction from per-family acceptance. They are not a detailed screen-by-screen design for the 106 component routes.
- On 2026-12-21, two editable boards were added to the same owned Penpot page to document the actual `/components` directory: **Desktop** board `a48a01d2-f644-807b-8008-21b4083d2711` (1440 × 1030) and **Mobile** board `a48a01d2-f644-807b-8008-21b40ecb14b1` (390 × 1390).
- The boards model the current implementation rather than inventing a new control pattern: search by name/package/family/issue, Family and Demo status filters, result count and non-acceptance note, a six-state legend, cards with family/package/issue and either a compiled direct/inherited API summary or the approved consumer entry point, plus a link to the current Demo route. The mobile board stacks filters and cards in one column.
- These are AI-authored engineering design proposals. Both boards were exported and visually inspected against the directory's documented source structure; the PNG exports are retained in `docs/v3/quality/evidence/issue-421/design/`. The desktop board contains the implemented search, Family and Demo status controls, result context, six-state legend and three-column cards. The mobile board stacks the controls, wraps all six status states into two rows, and uses single-column cards. Dialog and MdiTab cards identify `IDialogService` and `MdiTabList` rather than presenting internal parameter counts as consumer API coverage. This is an information-architecture/responsive-layout review, not automated screenshot pixel-diff certification. No independent designer signature is claimed.
- Figma was not used as a fallback because the correct owned Penpot file was connected and accepted the new editable boards; no unrelated file was modified.

The following IA decisions are documented from the running Demo structure, generated source/API inventory and the two editable Penpot proposals. They are not represented as independent visual design sign-off.

## Navigation model

1. `/components` is the searchable directory and entry point. It exposes the component name, family, package, issue and current route/API status. Search and filters reduce the directory by family/status and help users locate a component without replacing its own route.
2. Each public candidate with a consumer-facing standalone surface has a dedicated `/components/...` route. The route is the stable destination for direct navigation, source inspection and refresh; family indexes are navigation aids, not substitutes for the destination page.
3. Service-owned or host-owned surfaces remain reachable through their service/host showcases. They are not instantiated a second time merely to satisfy a route count. The maintainer-approved consumer patterns recorded on 2026-12-22 are Dialog via `IDialogService`, Toast via `IToastService`, Containers through one shared host per interactive DI scope, and MdiTab through `MdiTabList`/the MDI workspace.
4. Internal child renderers are demonstrated within their actual owner. For example, `MdiTab` appears through `MdiTabList` and the real MDI workspace; a child page that cannot construct the required cascading parent would be misleading.
5. The side navigation exposes the Component Directory and the relevant family/standalone pages. The directory is the comprehensive discovery surface; the side navigation remains a compact high-level navigation surface.

## Page composition

Dedicated showcase pages use the common `ShowcaseHeader` where applicable to surface title, purpose, package, namespace, source location, API summary and notes. The shared inherited API reference is [`../components/component-base-api.md`](../components/component-base-api.md). Component-specific direct parameters and callbacks remain grounded in the component source and compiled API contracts.

Interactive examples should use actual component state and callbacks, with a visible status/result where that materially proves the behavior. Named render-fragment slots are shown in the parent component rather than instantiated as though they were standalone controls. Copyable source and source-file inclusion are part of the Demo Pages project contract.

## Layout and interaction principles

- Preserve the existing Bluent Demo shell, navigation hierarchy and shared theme/direction controls; do not make route demos install their own global overlay hosts.
- Use responsive content widths and allow complex demonstrations such as DataGrid, SplitPanel, DockPanel, Diagram and DrawingCanvas to allocate a bounded work area rather than causing document-wide horizontal overflow.
- Prefer logical layout and direction-aware composition so RTL examples use the same semantic structure as LTR examples.
- Keep native controls and component-owned keyboard/focus behavior intact. Do not layer a competing focus manager or invent ARIA roles for visual grouping.
- Keep route titles, page headings and accessible control names specific to the component and its example.
- Keep the Component Directory searchable and usable as the number of routes grows; avoid converting the entire side navigation into a flat 106-entry list.

These are implementation principles. Local Chrome evidence now covers 100 WebAssembly routes (direct and refresh), the three MDI InteractiveServer routes, the MediaQuery InteractiveServer fixture and a local GitHub Pages 404 fallback. Responsive, RTL and component behavior are covered by the retained MDI/MediaQuery probes. The Penpot board exports have been visually inspected against the source structure; automated screenshot pixel-diff parity and independent designer/maintainer sign-off remain unclaimed.

## Source and verification

- Route/API inventory: [`../quality/COMPONENT-DEMO-ROUTE-LEDGER.json`](../quality/COMPONENT-DEMO-ROUTE-LEDGER.json).
- Human-readable coverage: [`../quality/COMPONENT-DEMO-COVERAGE.md`](../quality/COMPONENT-DEMO-COVERAGE.md).
- Exceptions and evidence: [`../quality/COMPONENT-DEMO-ROUTE-OVERRIDES.json`](../quality/COMPONENT-DEMO-ROUTE-OVERRIDES.json).
- Regression tests: `scripts/quality/test_v3_component_demos.py`.
- Penpot route-directory boards: Desktop `a48a01d2-f644-807b-8008-21b4083d2711`; Mobile `a48a01d2-f644-807b-8008-21b40ecb14b1`.
- Runtime evidence: `docs/v3/quality/evidence/issue-421/README.md`.
- The four public consumer-composition decisions are approved and recorded. The next workflow gate is the refreshed exact-head PR CI and completion of the delegated acceptance checks. Exported-board information-architecture/responsive review is complete; automated pixel-diff parity, native Windows Contrast Themes, and spoken screen-reader testing remain distinct evidence not claimed by this review. A human designer signature is not represented as a requirement or as obtained.
