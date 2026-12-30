# Dialog #459 — Fluent design and API contract

> **Editable design proposal for the isolated, unreleased `bluent-v3` program.** This document is not a consumer release contract. The 2.x Dialog reference remains authoritative until a future v3 release is explicitly approved.

## Provenance

- Issue: [#459](https://github.com/vrassouli/Bluent/issues/459) — Dialog Fluent redesign and full coverage.
- Branch: `v3/issue-459-dialog` → `bluent-v3`.
- Owned Penpot file: **Bluent v3 Design System**, `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Editable page: `79 · Dialog anatomy, states & interaction · AI REVIEWED · V3 PROPOSAL`, `0a018e3b-8cb1-80f0-8009-0e3de20573c1`.
- Boards: `0a018e3b-8cb1-80f0-8009-0e3e4524c39c` (anatomy), `0a018e3b-8cb1-80f0-8009-0e3e47a4d023` (sizes/stack), `0a018e3b-8cb1-80f0-8009-0e3e4cbe7745` (responsive/accessibility).
- Read-only reference: page 12 (`07c521b9-e441-80bd-8008-c4d6ead3600b`) in the same Penpot file. Earlier #418 keyboard/focus boards and Overlay #458 page were left intact.

The editable Penpot page and its three boards are now titled **AI REVIEWED · V3 PROPOSAL**. This is a technical/source-parity review, not independent designer approval. The size/stack board was reconciled to the implementation: Small 300px, Medium 600px, Large 900px and FullWidth fills the available viewport while preserving 16px safe insets. No pixel-diff certification, native OS or spoken assistive-technology acceptance is claimed. The boards are the actual editable design source for this issue, not exported diagrams; source and browser captures remain separate evidence.

## Design decisions

1. **Dialog and Overlay remain separate layers.** `DialogContainer` owns one wrapper per dialog. Modal dialogs have an Overlay sibling beneath the dialog surface; non-modal dialogs do not create a scrim or a modal keyboard boundary.
2. **Preserve the public four-size model.** Small/Medium/Large/FullWidth map to 300/600/900/viewport-clamped widths. The viewport insets and maximum heights prevent edge clipping; `FullWidth` means filling the available viewport surface, not ignoring gutters.
3. **Separate fixed and scrolling regions.** Header and actions remain flex-shrink-resistant regions. Only the body scrolls vertically, with contained overscroll. Action controls wrap at narrow inline sizes.
4. **Nested ownership is explicit.** Only the top named modal owns the #418 keyboard boundary. Closing a child returns to its parent launcher; closing the final entry may restore to a caller-supplied launcher ID. A stale focus restore must not move focus behind a remaining dialog.
5. **Do not conflate visual modality with keyboard/ARIA opt-in.** The current stable source makes `Modal` responsible for Overlay composition. Accessible name/description, `aria-modal`, Escape/Tab behavior and initial/return focus are explicit #418 draft options; no silent legacy-default change is approved by #459.
6. **Use host theme and logical direction.** Surface, border, typography, elevation and overlay colors come from existing theme tokens. RTL inherits from the host `dir`; alignment and action flow follow logical end. No new global tokens or duplicated theme engine.
7. **Honor reduced motion.** Use the existing motion tokens for the normal state and a very short duration under `prefers-reduced-motion` while preserving the Dialog exit lifecycle callback.
8. **Keep the message-box trust boundary visible.** The existing MessageBox content uses `MarkupString`; consumers must supply trusted app-authored markup or sanitize/encode before calling it. This issue does not silently change message semantics.

## Issue #657 — overlay click dismissal

- Design source: owned Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page `0a018e3b-8cb1-80f0-8009-0e3de20573c1`, board `7a328fe9-730b-808a-8009-202bc71c4029`.
- `DialogContainer` continues to own each modal Overlay as a sibling of the Dialog surface. It invokes only the captured `DialogContext`.
- `DialogConfiguration.CloseOnOverlayClick` defaults to `true` for compatibility; `DialogConfigurator.SetCloseOnOverlayClick(false)` opts out for a single instance. Custom hosts that render their own sibling Overlay must route its click to the associated Dialog and honor the configuration value.
- Disabled overlay dismissal must not block clicks inside the surface, explicit close, or the independent #418 keyboard/Escape path. Non-modal Dialogs have no Overlay.
- Nested/stacked instances retain independent settings and close ownership. A click on a child overlay can never close the parent through a shared/global handler.

## Source compatibility contract

No `IDialogService` signature, `DialogSize` enum value, `MessageBoxButton`/`MessageBoxResult` value, `DialogAction` member, or existing `DialogConfigurator` spelling is renamed. `AddAction` currently spells its optional parameter `formToSumbit`; this design record intentionally preserves that public source contract. The Dialog CSS/layout update is additive/behavioral rather than a new public sizing API: viewport clamping, body-only scrolling, action wrapping, safe gutters and reduced-motion handling. Because these styles affect all instances, runtime comparison against standard, custom, nested, non-modal, message-box and narrow/short viewport scenarios is mandatory before Review.

## Acceptance matrix

| Area | Design intent | Implementation evidence required |
|---|---|---|
| Anatomy | Header / content / actions, with separate Overlay sibling | Source review plus rendered DOM |
| Sizes | Preserve 4 values and constrain to viewport | Browser probe measures 300/600/900px and FullWidth = `documentElement.clientWidth - 32px` (1248px at 1280px layout width; 1233px with a 15px classic scrollbar); responsive 390×480 viewport also verified |
| Long content | Body-only vertical scrolling, header/actions remain reachable | Browser computed layout/scroll tests |
| Nesting | Top-owner behavior and close restoration | Parent/child live keyboard and focus sequence |
| Modality | Modal includes Overlay; modeless leaves page interactive | Modal and non-modal runtime comparison |
| Overlay dismissal | Per-instance pointer dismissal, default enabled for compatibility | Default/opt-out, pointer hit target, explicit close/Escape isolation, stacked instances |
| Accessibility | #418 opt-in only, name/description, escape and focus contract | DOM/AX and interactive keyboard checks; spoken AT separately |
| RTL | Logical inline-end action flow, no forced direction | Rendered RTL page |
| Theme | Host tokens for Light/Dark and portal scope option | Actual theme switch/browser style inspection |
| Motion | Reduced-motion media query | Browser emulation; native preference separately |
| Trust | MessageBox HTML boundary documented | Source and consumer example review |

## Runtime evidence checkpoint — 2026-12-06

The same 31-assertion probe passes in Chrome 158 on both live WebAssembly and the production-published InteractiveServer fixture. It measures all four size values after entrance animation completion and checks modal/modeless semantics, actual Chromium AX-tree exposure, focus, keyboard flow, short-viewport body scrolling, nested animation isolation, reduced motion, RTL portal geometry, live Light/Dark token changes and Forced Colors system-surface/visible-edge/text-contrast behavior (21:1 observed under emulation). The exact-head hosted four-cell Chrome/Edge × WebAssembly/InteractiveServer matrix on `920955888852187f50d7bbf79ccd0098f02a190e` passed 4/4 cells at 31/31 each; all 30 compatibility jobs and all 13 workflows were green. A later evidence-only commit `803ab42d0e6d271d9151089c060a10a9e801310f` adds native Windows captures and is undergoing its own exact-head CI run. See [retained JSON and screenshots](../quality/evidence/issue-459/README.md).

## Deliberate non-claims

Penpot artifacts alone do not prove CSS parity. Chromium AX-tree inspection is not spoken Narrator/NVDA/VoiceOver output. CDP forced-colors emulation and computed contrast are not native Windows Contrast Themes. Native Windows High Contrast Black was also checked in Edge on Windows 11 Pro build 28000: system surface/text/border, 16.29:1 contrast, and a named modal exposed in the Accessibility Tree. Six named-modal keyboard event checks passed under the same native OS mode (initial focus, Tab movement/wrap, Shift+Tab wrap, Escape dismissal, and return focus). These events were injected through Edge DevTools Protocol, not a physical keyboard; Windows Narrator Speech Recap additionally confirmed the spoken dialog title/role, close-button name/role, and initial-field label/value. The dialog description and a continuous full reading sequence were not observed; this is partial Narrator evidence, not screen-reader certification. NVDA/VoiceOver and physical keyboard hardware testing remain open. Browser CSS is not evidence of native mobile viewport behavior. No blanket WCAG certification, independent human design signature, pixel-diff approval, Server/SSR support expansion, or stable v3 release is claimed by this design contract.