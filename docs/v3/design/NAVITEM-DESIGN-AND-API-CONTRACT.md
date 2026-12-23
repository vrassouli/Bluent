# NavItem — design and API contract (#518)

> **Implementation accepted and integrated:** PR #678 merged into `bluent-v3` on 2026-12-16 as `13698bff397a8d49186b78fe78b4a64e76975915`; Issue #518 is closed and Project #5 Status is `Done`. The Penpot boards remain editable engineering drafts, not independent human designer sign-off or pixel-diff certification. This contract covers the NavItem child component only; NavList #466 remains the owner of navigation-wide behavior.

## Design provenance

The design is in the owned **Bluent v3 Design System** Penpot file (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page 106 **NavItem anatomy, variants & accessibility** (`98b14eb3-7de9-80c9-8009-1a19182ea896`). The three editable boards are:

| Board | Node ID | Scope |
|---|---|---|
| Anatomy, API and ownership | `98b14eb3-7de9-80c9-8009-1a1953eddc8b` | Row anatomy, slots, route/disclosure sibling controls, API and ownership boundary. |
| Visual states, themes and density | `98b14eb3-7de9-80c9-8009-1a195a758c46` | Rest, hover, pressed, current, disabled, focus-visible, themes and host-owned compact density. |
| Keyboard, semantics, RTL and responsive | `98b14eb3-7de9-80c9-8009-1a1966791f04` | Native semantics, interaction, RTL/Persian, narrow reflow, forced colors and reduced motion. |

Penpot is the authoritative source. The boards were opened/exported and visually inspected during the task. They remain editable engineering drafts; record no designer signature or pixel-diff approval. The design deliberately keeps current-route indication and keyboard focus separate and assigns compact density to NavList rather than NavItem.

## Public API — preserve without additions

`NavItem` remains in `Bluent.UI.Components` with the following direct parameters, source-verified in `NavItem.razor.cs`:

| Name | Type | Default |
|---|---|---|
| `Text` | `string` | required |
| `Icon` | `IconDefinition?` | required |
| `Href` | `string?` | `null` |
| `Match` | `NavLinkMatch` | `Prefix` |
| `ChildContent` | `RenderFragment?` | `null` |
| `Options` | `RenderFragment?` | `null` |
| `Expanded` | `bool` | `false` |
| `ExpandedChanged` | `EventCallback<bool>` | default callback |
| `AutoCloseDrawer` | `bool` | `true` |

`disabled` stays a native boolean unmatched attribute. Shared component identity, class/style, unmatched attributes and Tooltip API remain inherited. No Size, Density, Appearance, Orientation or custom keyboard API is introduced.

## Ownership and semantics

- NavItem owns one row's route, disabled, disclosure and visual state.
- The legacy [#411 NavItem finding](https://github.com/vrassouli/Bluent/issues/411) about clickable expandable `div` semantics is addressed by parent [#466 / PR #619](https://github.com/vrassouli/Bluent/pull/619): the native sibling disclosure button, accessible name, `aria-expanded` and `aria-controls` are parent-level navigation behavior. #518 does not duplicate that work.
- NavList owns the native named `nav` landmark/list, root keyboard boundary, Escape behavior and focus restoration for controlled group collapse.
- NavigationManager owns route state. Drawer owns overlay/modal containment/dismissal and its focus restoration.
- Use semantic `li` and native route anchors; current route is `aria-current="page"` only when enabled and matched.
- A group with a destination has an anchor and disclosure button as sibling controls. `Options` is a sibling action region. Never nest interactive controls.
- Disabled destination has no active `href`, does not render `aria-current`, is not an active route and is not counted as an active descendant of an ancestor.
- Keep browser-native Tab/Shift+Tab, Enter and Space behavior. Do not turn app navigation into an ARIA menu or add roving focus/typeahead.

## State, visual and responsive decisions

| State | Contract |
|---|---|
| Rest | Neutral item surface and inherited text/icon styles. |
| Hover / pressed | Use the existing semantic neutral/brand state tokens; active-row interactive surface uses the corresponding brand background hover/pressed tokens. |
| Current route | `colorBrandBackground2`, `colorBrandForeground2`, persistent `colorBrandStroke1`; keep separate focus-visible outline. |
| Disabled | Disabled foreground; no hover/pressed surface; no current-route or ancestor-active styling. |
| Focus-visible | Distinct visible focus outline on the actual native link/button. Never substitute the active background for focus. |
| Forced colors | Use `Canvas`, `CanvasText` and `Highlight` system colors; do not rely on authored brand fills alone. |
| Reduced motion | Suppress row/disclosure transitions under `prefers-reduced-motion: reduce`. |
| RTL / narrow | Logical alignment/spacing and inherited direction; long labels wrap naturally within NavList without ellipsis clipping. No NavItem-owned density/orientation switch. |

The component stylesheet is shared with NavList at `src/Bluent.UI/Styles/Components/_nav-list.scss`; changes must remain scoped to item states and must not replace NavList root/scroll/focus-boundary rules.

## Acceptance evidence boundaries

The local tests prove component rendering, route re-evaluation, clearing a route and disabled active-state suppression. The NavList suite covers existing parent semantics. Sass compilation proves CSS generation only. Actual Chrome/Edge and WebAssembly/InteractiveServer checks, visual comparison, native OS contrast and spoken AT are separate acceptance steps and must be individually recorded in `docs/v3/quality/evidence/issue-518/README.md`.
