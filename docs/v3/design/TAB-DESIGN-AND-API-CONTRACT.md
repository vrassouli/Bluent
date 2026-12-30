# Tab — design and API contract

> **Integrated into `bluent-v3` via PR #689 · delegated AI design review complete.** The Penpot page 113 artifact remains an editable engineering proposal, not independent human designer sign-off or pixel-diff certification.

## Design source and provenance

- Product-owned design file: **Bluent v3 Design System**.
- File ID: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Page: **113 · Tab anatomy, states & slots · #523**.
- Page ID: `9496bca2-43d8-8054-8009-1b37bbdd63af`.
- Editable boards:
  - `9496bca2-43d8-8054-8009-1b37bc0b1130` — API ownership, Tab anatomy, sibling Actions and state coverage.
  - `9496bca2-43d8-8054-8009-1b37d345ba31` — dark theme, Persian labels / RTL, forced-colors intent and narrow layout.
  - `9496bca2-43d8-8054-8009-1b37de75c0fc` — composition semantics and registration/lifecycle ownership.
- Brand palette board: 9496bca2-43d8-8054-8009-1b5c23d68c74 — Default, Excel, PowerApps and Teams semantic accents in Light/Dark.
- Native editable variant set: `9496bca2-43d8-8054-8009-1b4f4871133b` — **36 real LibraryVariantComponents**, with properties `State` (Rest, Hover, Pressed, Selected, Focus-visible, Disabled), `Size` (Small, Medium, Large) and `Appearance` (Transparent, Subtle). This is a Penpot `VariantContainer`, not a manually labelled board matrix.
- Editable page: https://design.penpot.app/#/workspace/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=9496bca2-43d8-8054-8009-1b37bbdd63af

The boards are AI-authored engineering proposals, not designer approval or pixel-diff certification. The states are authored as editable visual samples on the page, not as native Penpot component variants.

## Source-backed design intent

Tab is one declarative child item inside TabList. Its API and implementation remain compositional and source-compatible. The visible control is either a native button (panel item) or a native anchor (Href navigation); Actions render adjacent to it as a sibling.

### Fluent 2 adaptation

| Fluent / platform principle | Bluent adaptation |
|---|---|
| Clear visual differentiation for rest, hover, pressed, selected and focus-visible | Use the existing shared TabList styles and semantic focus tokens; no duplicate child styles or new token family. |
| Focus is not the same as selection | Parent TabList retains manual activation and roving focus; Tab never creates local keyboard activation. |
| Accessible name independent of icon artwork | Require visible Text or caller-supplied MenuLabel / aria-label for icon-only items. |
| Native semantics for navigation | Href preserves anchor semantics rather than making a route link a panel tab. |
| Independent controls remain siblings | Actions is rendered beside the tab button/anchor; no nested interactive controls. |
| Logical direction and responsive overflow | TabList owns RTL-aware keyboard order, layout and overflow menu. |
| Brand accent | Use the active theme's `--colorCompoundBrandStroke` for the selected indicator and `--colorNeutralForeground2BrandSelected` for brand-tinted icons; never hardcode a brand color into Tab or add a `Brand` appearance. |

Source-verified token samples (selected indicator and selected/hover icon share the same current palette value):

| Host palette | Light | Dark |
|---|---:|---:|
| Default | #1267B4 | #4F82C8 |
| Excel | #11783F | #489360 |
| PowerApps | #8D4D8B | #A36EA0 |
| Teams | #5659BA | #7675D0 |

These are source CSS values from matching theme files; they are not hardcoded component values.

## Public API — preserve existing source

The 11 direct parameters are Text, MenuLabel, Icon, Href, Match, Data, DeferredLoading, OnClick, Orientation, ChildContent and Actions, with types as listed in the canonical [Tab reference](../components/tab.md). Common component and Tooltip parameters are inherited.

No new consumer API is approved: do not add Disabled, Selected, Active, TabIndex, Label, appearance, density, keyboard, panel ID or independent focus parameters.

## Ownership and semantics

1. TabList is the sole owner of selection state, collection registration, tablist / panel relationships, keyboard navigation, focus, disabled-item skipping and overflow.
2. TabListTabItem renders the native button/anchor and optional panel relation.
3. A panel relationship exists only when ChildContent is supplied.
4. Href is a route-navigation mode; use a distinct TabList from panel tabs.
5. Actions are siblings of the control, grouped within the registered overflow item.
6. `disabled` remains a forwarded native boolean HTML attribute, not a new Tab parameter.
7. DeferredLoading controls child fragment mounting; do not add an independent loading UI contract.

## Design review checklist

- [x] Current source API inventoried before authoring.
- [x] Existing TabList API/keyboard/ARIA contract consulted.
- [x] Page 113 created in the owned Bluent v3 Penpot file.
- [x] Anatomy, sibling action boundary and parent ownership visualized.
- [x] 36 native Penpot variants created for State × Size × Appearance.
- [x] Brand palette board added for Default, Excel, PowerApps and Teams in Light/Dark.
- [x] Light state coverage and Teams-like dark / Persian RTL samples added.
- [x] Forced-colors and reduced-motion intent documented.
- [ ] Implemented page compared against the boards at desktop and mobile viewports.
- [ ] Browser forced-colors and contrast audit completed.
- [ ] Native OS contrast and spoken screen-reader acceptance completed.

Do not mark the last three items as complete without evidence. HtmlRenderer and a clean build do not establish visual or assistive-technology parity.
