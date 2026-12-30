# Wizard #479 — delegated AI review record

**Review date:** 2026-12-13
**Review type:** AI-performed delegated technical, source, accessibility and design review. This record is not a human designer signature, maintainer approval, native assistive-technology certification or pixel-diff certification.
**Task branch:** `v3/issue-479-wizard`
**Integration target:** `bluent-v3`
**Reviewed implementation/evidence commit:** `a8a7af6b0b97aa9ee8ef2bff7ae8fbcef09b24b5`

**Review scope:** `Wizard`, `WizardStep`, generated styles/assets, demos, resources, docs, migration entry M67, task Skill, CLR inventory, renderer tests, real browser runtime and owned Penpot boards.

## Findings and remediation

### P1 — public CLR contract drift from disposal override

The initial implementation introduced `public override DisposeAsync()` on `Wizard`, causing the compiled public API inventory gate to detect a new declared public member even though the component's intended public surface had to remain unchanged. The implementation now explicitly re-maps `IAsyncDisposable.DisposeAsync` non-publicly. It marks the component disposed, clears the pending focus step and awaits base cleanup. A regression test asserts that Wizard's only public declared non-special method remains `GetClasses` and that the interface target is not public. The inventory checker passes with no drift across 140 public CLR component types and 8 shared base contracts.

### P2 — mobile compact progress row shrink-wrapped labels

A retained 390px screenshot showed `Configure` and `Complete` broken mid-word. Root cause: the vertical desktop `.content` alignment (`align-items: start`) remained active when the mobile breakpoint switched to a flex column, so children kept intrinsic shrink-to-fit width; the title style also allowed arbitrary word breaks. The mobile flex column now uses `align-items: stretch`; the title style uses normal word boundaries. The live production CSS was verified from the SSR host before rerunning Chrome.

The browser probe now asserts the actual title geometry/scroll width and no page overflow in both production render modes at 390px and 320px. Production Chrome InteractiveServer and InteractiveWebAssembly each pass 32/32 assertions. The three vertical-demo labels are one line, not clipped, and the viewport scroll width remains equal to its width. Both updated mobile screenshots were visually inspected.

## Criteria reviewed

- **Public contract:** direct Wizard/WizardStep parameters, inherited common properties/methods, compiled CLR inventory; no consumer API drift.
- **Lifecycle:** async disposal, WizardStep unregister, dynamic insert/remove/reindex, focus-pending cleanup and disconnected-circuit handling.
- **Navigation:** parent-controlled and local CurrentStep, awaited OnNext/OnPrevious/OnDone/OnCancel behavior, exceptions preventing navigation, submit semantics and built-in guards.
- **Rendering:** ordered progress list rather than tablist, a single `aria-current=step`, stable named panel groups, inactive hidden panels, ID references and optional native title buttons.
- **Accessibility:** browser accessibility trees, named Progress list, step labels and active named panel; native Tab/Shift+Tab/Enter/Space behavior, visible focus and no arrow-key tablist trap.
- **Responsive and direction:** desktop side rail, 640px vertical reflow, 390px/320px compact sequence, one-line common labels, no page overflow, RTL inline-start placement and logical layout.
- **Presentation:** shared semantic theme tokens, Light/Dark behavior, reduced motion, forced-colors browser emulation.
- **Design:** inspected all three editable boards in the owned Bluent v3 Penpot file; the accessibility/responsive board now has editable RTL inline-start and 320px compact-progress specimens aligned to the implementation.
- **Documentation and assets:** component reference, design/API contract, inherited/public API inventory, M67 migration ledger, README, task Skill, Sass output and bundled/minified CSS.

## Evidence

- Focused renderer suite: 16/16.
- Full Release solution suite: 648/648; full solution Release build: 0 warnings / 0 errors.
- Compiled public API inventory: passed with no drift (140 component types / 8 shared base contracts).
- Production Chrome InteractiveServer: `chrome-interactiveserver.json`, 32/32; SignalR WebSocket HTTP 101; full AX snapshot and desktop/mobile captures.
- Production Chrome InteractiveWebAssembly: `chrome-webassembly.json`, 32/32; full AX snapshot and desktop/mobile captures.
- Sass compilation and the full Release solution build: zero warnings/errors. The full Release solution suite passed 648/648.

## Residual limitations / gates

- The local MacBook run has Chrome but not Edge; the hosted Edge/Server matrix must be checked on the exact pushed head.
- The earlier hosted Edge/Server failure was in a shared Modal/Popover Escape assertion, not a Wizard assertion. The earlier compiled CLR inventory failure is fixed locally; both must be re-evaluated on the follow-up PR head.
- Browser-emulated forced colors are not native Windows Contrast Themes.
- Spoken Narrator, NVDA and VoiceOver output has not been tested.
- The editable Penpot boards remain engineering proposals. AI review/source alignment is recorded; no independent human designer signature or screenshot-diff certification is claimed.

## Release isolation

The work was merged only into `bluent-v3` through PR #638. No merge, cherry-pick, package publication or deployment to `Dev`, `main`, stable/release branches or Bluent 2.x was performed. The component remains unreleased pending the separate Bluent v3 release decision.
