# Accordion #469 — delegated design and implementation parity review

**Review result: DELEGATED DESIGN ACCEPTED · 2026-12-11.** This is an agent-authored source/design/API/interaction parity review performed under the maintainer's explicit direction to complete the task autonomously. It is not represented as a separate human designer signature or pixel-diff certification.

## Design artifact

The editable Bluent v3 Figma fallback is [the working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc), on the existing Foundation research page:

- [16-variant component set](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=316-179)
- [Anatomy and public API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-3)
- [States, themes and responsive contract](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-40)
- [Keyboard, accessibility and ownership](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-91)

The set documents 16 visual combinations. Expand/Toggle, Single/Multiple and DeferredLoading are behavior/configuration axes, not invented visual size variants.

## Parity audit

The source was reviewed against every design contract and the actual rendered component:

| Design contract | Implementation | Evidence/result |
|---|---|---|
| Semantic heading with one native disclosure button | `AccordionPanel.razor`: `role="heading"`, configurable `aria-level`, one child `button type="button"` | 88/88 real browser assertions; 8/8 NVDA native UIA/speech checks |
| Independent header action | Sibling `.action` container, not nested in disclosure button | Browser keyboard matrix and NVDA native Tab/Enter checks confirm no disclosure-state change |
| Stable accessible panel relationship | Persistent panel shell with `aria-labelledby`, trigger `aria-controls`, `aria-expanded` | Browser and native Contrast Theme checks validate reciprocal ID references |
| 44px minimum header/button with logical wrapping | `_accordion.scss` uses 44px minimums, flex wrapping, min-width zero and `overflow-wrap:anywhere` | Chrome/Edge at 320px and 768px; native Windows 320px probes |
| Visible focus and themes | Shared brand focus ring; dark fallback; native `Highlight` in forced colors | Browser emulation plus real Windows High Contrast Black and White (16/16) |
| RTL and icon direction | Logical CSS and RTL chevron transform | Real browser matrix 88/88 |
| Respect reduced motion | Reduced-motion rule targets the complete heading/button selector | Real browser matrix verifies computed transition duration |
| Semantic token ownership | Only approved shared theme/spacing/typography tokens in production CSS; Figma-local drafts remain design-only | CSS source audit; no global tokens introduced |
| Responsive behavior | No fixed width or label ellipsis; row/action can wrap | 320px/768px real browser checks, 320px native Windows screenshots |
| Public API/migration | One additive `HeadingLevel` parameter (default 3, clamp 1–6), no additional speculative API | Compiled API diff: exactly one added property; regression suites 20/20 and 8/8 |

## Runtime and accessibility evidence

- Four real browser/runtime combinations: **88/88** assertions (Chrome/Edge × Debug WebAssembly/production-published InteractiveServer); the Server runs verified the live SignalR WebSocket 101 handshake.
- Native Windows Contrast Themes, headed Edge, with no CDP forced-colors emulation: **16/16** assertions across High Contrast Black and High Contrast White. Actual system Highlight colors rendered and the 320px viewport stayed contained. Original OS settings were read before and after and restored exactly (`flags=126`, disabled, High Contrast White).
- NVDA **2026.3.2**, actual Windows process and Speech Viewer/debug speech channel: **8/8** assertions. Speech events include the disclosure name and `collapsed`/`expanded`; native Tab reaches the independent `Edit contact` Button and Enter invokes it without opening the associated panel.
- Native Contrast evidence: `../quality/evidence/issue-469/native-windows-high-contrast/`.
- Spoken AT evidence: `../quality/evidence/issue-469/native-nvda/`.

## Audit decision and limits

The source, API, design anatomy, states, responsive contract and runtime evidence are aligned. The delegated design audit is accepted. No independent designer signature, pixel-diff certification or VoiceOver/Narrator cross-platform claim is inferred. This does not authorize public API additions outside #469, child issue #507, stable 2.x changes, package publication or deployment.
