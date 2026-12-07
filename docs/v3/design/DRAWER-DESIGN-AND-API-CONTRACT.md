# Drawer — design and API contract (#460)

## Provenance and maturity

- Product issue: #460 — Drawer, under Epic #416, sequence 33/66.
- Task branch: v3/issue-460-drawer, based on bluent-v3.
- Package / namespace: Bluent.UI / Bluent.UI.Components.
- Source: src/Bluent.UI/Components/DrawerComponent/.
- Styles: src/Bluent.UI/Styles/Components/_drawer.scss.
- Demo: /components/drawers.
- Tests: tests/RegexSampleGeneratorTest/DrawerContainerTests.cs.
- Shared keyboard/focus helper: src/Bluent.UI/wwwroot/v3/issue-418-dialog-focus.preview.js.
- Owned Penpot file: Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000.
- Editable page: page 77, 0a018e3b-8cb1-80f0-8009-0e3a917248d3.
- Boards: anatomy/API 0a018e3b-8cb1-80f0-8009-0e3a919f7ded; positions/sizes/states 0a018e3b-8cb1-80f0-8009-0e3a9410ee0a; responsive/RTL/accessibility 0a018e3b-8cb1-80f0-8009-0e3a98075cd2.
- The Penpot page title is marked AI REVIEWED after delegated technical/design review for #460. The three editable boards remain DESIGN DRAFT pending their own verified status/sign-off; the Penpot plugin tab is currently suspended, so no board-label change is claimed. This does not claim an independent human designer signature, pixel-diff certification, native Windows High Contrast or spoken AT acceptance.

This source-backed design contract follows Fluent 2 overlay-drawer composition while preserving Bluent's Blazor-native surface and existing service model. It applies only to the unreleased v3 task branch.

## Design decisions

1. Keep the scrim and surface separate. DrawerContainer owns one full-viewport wrapper. For visual modal composition, Overlay and Drawer are siblings. Overlay remains a generic visual primitive and does not become the Drawer keyboard or focus owner.
2. Separate visual modality from keyboard modality. DrawerConfiguration.Modal controls sibling Overlay composition. EnableModalKeyboard is an explicit opt-in requiring a named modal Drawer. Unnamed and non-modal use does not silently acquire aria-modal, Escape handling, focus trapping or background inertness.
3. Name the actual surface. AccessibleName is required for dialog semantics and always emits aria-label on the Drawer root. The visible DrawerContent title remains a separate h2; a title string does not implicitly label the surface. AccessibleDescription is visible and connected through aria-describedby.
4. Use one shared keyboard owner. The #418 module handles the top visible named modal across Dialog and Drawer wrappers, Escape, Tab/Shift+Tab containment, background inertness and nested focus ownership. Stack selection follows actual wrapper z-index, then DOM order. The Drawer unregisters and releases its DotNetObjectReference and JS module on disposal.
5. Restore focus only by explicit request. ReturnFocusTargetId identifies the launcher. Restoration occurs after Drawer removal and only if the launcher remains usable and no higher stacked surface would be bypassed.
6. Keep responsive composition distinct. A responsive Breakpoint Drawer is a fixed surface below its breakpoint and normal in-flow content at/above it. It does not create an Overlay, claim dialog semantics or enable a modal focus trap. The host owns any page dimming and must provide an accessible close path on compact screens.
7. Keep the body scrollable between fixed header and footer. DrawerContent exposes FooterContent. Header and footer remain outside the scrollable body; the footer wraps at narrow widths.
8. Use logical layout. Start / End and inline dimensions follow writing direction. Side entrance direction mirrors under RTL; Top / Bottom use the block axis.
9. Respect viewport and system preferences. Side Full uses viewport inline size; Top/Bottom Full use viewport block size. Short viewports retain bounded, reachable content. Drawer surface motion is reduced under prefers-reduced-motion; forced-colors uses system Canvas/CanvasText and visible borders.

## Geometry

| Position | Small | Medium | Large | Full |
|---|---:|---:|---:|---:|
| Start / End | 320px inline | 592px inline | 940px inline | 100dvw |
| Top / Bottom | 320px block | 592px block | 940px block | 100dvh |

All surfaces are viewport-clamped. These values are implementation geometry, not a new token or runtime Size customization API. Small is the default.

## Keyboard and focus contract

| Configuration | Runtime behavior |
|---|---|
| No AccessibleName | Preserve unnamed surface behavior; no dialog role or keyboard modality is inferred. |
| AccessibleName, no EnableModalKeyboard | Named dialog/region according to owner and responsive mode; no aria-modal, trap or Escape behavior. |
| EnableModalKeyboard=true | Requires Modal=true, a non-empty name and no responsive Breakpoint; exposes aria-modal=true, contains Tab/Shift+Tab, dismisses the top owner on Escape and makes the background inert. |
| InitialFocusTargetId | Requires a named modal Drawer; focuses a valid element inside the Drawer, otherwise focuses the Drawer root. |
| ReturnFocusTargetId | Restores focus after surface removal only to a still-connected launcher not behind a higher surface. |
| Responsive Breakpoint | No automatic focus trap, dialog role, scrim or background inertness. |

Escape only dismisses the top active opt-in modal. Non-modal Drawers and the shared Overlay remain outside this keyboard model.

## Explicit non-goals

- No new global theme or focus tokens.
- No implicit focus trap for unnamed Drawers.
- No keyboard modality or scrim owned by Overlay.
- No automatic scrim for responsive in-flow Drawers.
- No new service, portal or z-index architecture.
- No WCAG certification, native Windows Contrast Themes verification, physical keyboard verification or spoken screen-reader acceptance without corresponding evidence.
