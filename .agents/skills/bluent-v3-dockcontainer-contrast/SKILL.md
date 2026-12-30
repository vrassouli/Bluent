# Bluent v3 DockContainer contrast — Issue #662

> Unreleased, isolated v3 visual-defect fix. Work only on `v3/issue-662-dockcontainer-contrast`, with PR base `bluent-v3`. The released 2.x consumer API and assets remain untouched.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/662
- Parent family behavior: [DockPanel family Skill](../bluent-v3-dockpanel/SKILL.md)
- DockContainer API/consumer boundary: [DockContainer #546 Skill](../bluent-v3-dockcontainer/SKILL.md)
- Canonical reference: `docs/v3/components/dock-panel.md`
- Design/API contract: `docs/v3/design/DOCKPANEL-DESIGN-AND-API-CONTRACT.md`
- Source style: `src/Bluent.UI/Styles/Components/_dock-panel.scss`
- Demo: `/components/dock-panels`, `src/Bluent.UI.Demo.Pages/Pages/Components/DockPanels.razor`
- Production InteractiveServer route: `/compatibility/dock-panels-server`
- Dedicated evidence: `docs/v3/quality/evidence/issue-662/README.md`
- Owned Penpot: Bluent v3 Design System, Page 135 `d4e4783c-f3fd-80a3-8009-1fcaf672f447`, board #662 `7a328fe9-730b-808a-8009-1ffc2d210d13`. This is an AI-reviewed engineering draft, not a human designer signature or pixel-diff certification.

## Exact visual contract

- Target only the built-in `.bui-dock-container > .header > .title`.
- Set foreground to `var(--colorNeutralForeground1)`; keep the header background as `var(--colorNeutralBackground2)`.
- Do not use hard-coded colors, add global/component tokens, add a Dark-only override, alter the header surface, or expand the public API.
- The twenty shipped theme stylesheets define the corresponding Light and Dark values. The observed default neutral pair is Light `#242424` / `#fafafa` (14.87:1), Dark `#ffffff` / `#1f1f1f` (16.48:1).
- The rule applies to nested and independent DockContainers, regardless of document direction. It does not own hover/focus/selected states for More/Close controls: shared Button remains their behavior owner.
- Caller-supplied `HeaderContent` replaces the built-in title and is consumer-owned; do not claim this style fixes arbitrary custom markup.
- Preserve DockContainer/DockPanel/DockBar public signatures, service behavior, lifecycle, content, and all 2.x artifacts.

## Validation

Run the focused DockPanel HtmlRenderer tests, SCSS build, source guard, docs/Skill/link/public-inventory guards, Release library/Demo.Pages builds, full Release solution build and tests. The issue-specific Chrome probe uses production-published SSR markup and the generated theme/component CSS bundles for real computed-style measurements; it does not claim InteractiveServer/SignalR acceptance when the readiness marker is false. Use the same probe in WASM or InteractiveServer only when that host becomes interactive and record the renderer honestly. Record exact browser, renderer, theme, direction, viewport, computed foreground/background, WCAG contrast ratio, and screenshot/report paths. Browser-emulated forced-colors is not native Windows Contrast Themes; AX-tree checks are not spoken AT acceptance.

Do not mark Project #5 Done until the issue's PR has been accepted and merged into `bluent-v3`. Never merge to `Dev`, `main`, or a 2.x/release line, and do not publish or deploy.
