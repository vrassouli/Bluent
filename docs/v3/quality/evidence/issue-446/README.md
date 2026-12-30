# Avatar #446 — local browser evidence

Date: 2026-12-01
Task branch: v3/issue-446-avatar
Target: bluent-v3 only
Routes: /components/avatars (WebAssembly) and /compatibility/avatars-server (production-published InteractiveServer)

## Browser matrix

| Browser | Render mode | Assertions | Result |
|---|---|---:|---|
| Chrome | WebAssembly | 20/20 | PASS |
| Chrome | Production-published InteractiveServer | 20/20 | PASS |
| Edge | WebAssembly | 20/20 | PASS |
| Edge | Production-published InteractiveServer | 20/20 | PASS |
| **Total** | | **80/80** | **PASS** |

The four JSON reports in this folder are the per-cell source of truth. Each report records zero failed checks and zero unexpected runtime/network errors.

## Assertions covered

- The shared Avatar showcase route renders on WebAssembly and production-published InteractiveServer.
- A static named Avatar exposes image semantics and derives initials from Name; explicit Initials take precedence.
- A typed Icon is decorative inside a named root; an empty Avatar is decorative and hidden from the accessibility tree.
- A Tooltip-bearing static Avatar is keyboard reachable.
- An interactive Avatar renders a native, named button with type=button; the Avatar trigger opens the real Popover surface.
- Persian initials use dir=auto and resolve to RTL direction.
- A real broken-image request causes Blazor to remove the failed image and render the initials fallback.
- All 14 legacy sizes render at their expected CSS dimensions.
- Keyboard modality exposes the visible :focus-visible ring; pointer, Enter and Space activation invoke OnClick exactly once.
- Chromium Accessibility tree exposes the named native button and named static Avatar image.
- The showcase has no horizontal overflow at 320px width.
- Browser-emulated Forced Colors activates the component system-color boundary.
- No unexpected browser exceptions, console errors or HTTP failures are recorded. The deliberately missing image fixture is an expected 404 used to exercise fallback.

## Retained screenshots

Each browser/render-mode cell retains a desktop 1440px screenshot and a 320px viewport screenshot:

- chrome-webassembly-desktop.png
- chrome-webassembly-mobile-320.png
- chrome-server-desktop.png
- chrome-server-mobile-320.png
- edge-webassembly-desktop.png
- edge-webassembly-mobile-320.png
- edge-server-desktop.png
- edge-server-mobile-320.png

## Limits

- Forced Colors was emulated by Chromium; native Windows/macOS Contrast Themes were not exercised.
- Chromium's accessibility tree was inspected; spoken Narrator, NVDA and VoiceOver output was not captured or accepted.
- These checks are dedicated Avatar route evidence, not a claim that the broader 66-family Component Lab or every Bluent render mode is complete.
- Penpot boards were exported and visually inspected, but no automated pixel-diff or separate human signature is claimed.
