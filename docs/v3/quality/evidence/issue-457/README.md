# Issue #457 — retained browser evidence

These artifacts were captured on Dev01 with the installed Chrome and Edge browsers through the Chrome DevTools Protocol. They are local, real-browser evidence on the task branch, not hosted GitHub Actions results.

## Browser matrix

| Browser | Rendered route / mode | Assertions | Result | PNG captures |
|---|---|---:|---|---:|
| Chrome | Blazor WebAssembly /components/popovers | 114 | Pass | 5 |
| Edge | Blazor WebAssembly /components/popovers | 114 | Pass | 5 |
| Chrome | Production-published InteractiveServer /compatibility/popover-server | 83 | Pass | 4 |
| Edge | Production-published InteractiveServer /compatibility/popover-server | 83 | Pass | 4 |
| **Total** |  | **394** | **All pass** | **18** |

The two WebAssembly runs verify the live showcase inventory and all twelve existing placements. For each placement, the probe opens the detached surface, checks finite and nonzero trigger/surface geometry, and dismisses it with Escape.

The WebAssembly runs also verify live theme inheritance while the detached Popover remains open. A real Bluent Switch is rendered inside the detached surface and calls the real IBluentTheme service. The browser probe focuses its native checkbox input and activates it with the Space key (the same keyboard interaction available to users), avoiding an outside-pointer dismissal. It records a Light baseline, changes to Dark, verifies that the same surface DOM node remains mounted/open with the same ARIA role while its computed background and foreground change, then switches back to Light and verifies exact color restoration and stable node identity. Escape then dismisses the surface. A fifth screenshot per WASM run captures the detached surface in Dark mode.

The two InteractiveServer runs use the dedicated production-published compatibility fixture for lifecycle, stack, keyboard/focus, outside dismissal, ARIA, RTL and runtime checks. The main /components/popovers showcase is static SSR in the SSR host; it is not represented as an interactive Server run and no placement assertions are attributed to it.

Each report has zero failed assertions, zero runtime errors and an owned-browser cleanup record ending in remaining=0. The fail-closed inspect_v3_issue457_evidence.mjs verifies all four reports, placement/theme assertions, cleanup, screenshot dimensions, PNG integrity, nonblank pixels, distinct SHA-256 digests and aggregate totals.

## Evidence limits and remaining acceptance

- Native Windows High Contrast Black and White were both enabled on the real Dev01 Windows desktop while the detached Popover was open; screenshots and exact computed surface colors are recorded in the native acceptance record. The initial OS setting (disabled, flags=126, High Contrast Black scheme) was restored and re-verified.
- NVDA 2026.3.0.58174 Speech Viewer was used with the real Edge-hosted Popover. The trigger expanded/collapsed state, detached grouping name, in-surface Switch name and on/off state were announced; Escape restored focus to the trigger. A selected ordered transcript is retained in acceptance-2026-12-06/nvda-speech-viewer-excerpt.txt. No separate Narrator or VoiceOver session is claimed.
- Four editable Penpot boards on Page 76 were reviewed against source, compiled browser behavior, 394/394 browser evidence, live theme propagation and native contrast output. They now carry **AI REVIEWED · DESIGN ACCEPTED** status and page metadata. This records the delegated AI/agent self-review, not an independent human designer signature or pixel-diff baseline:
  - Anatomy/API: cbe18687-07f7-8067-8009-0d390c808685
  - Placements/appearance: cbe18687-07f7-8067-8009-0d390fc42d59
  - Interaction/accessibility: cbe18687-07f7-8067-8009-0d39180c4653
  - Theme/responsive/RTL: cbe18687-07f7-8067-8009-0d3fd010649f
- Hosted GitHub Actions were confirmed on PR head 31f618de2cf38796ba309ffa2a14f188bb00722d: 56/56 checks successful, zero failures. Native contrast and NVDA spoken-output checks are recorded in the additional acceptance README.

See the per-run reports and images in Chrome-WASM/, Edge-WASM/, Chrome-Server/ and Edge-Server/.

See the design and native accessibility acceptance README for the actual Windows Contrast Themes captures, the NVDA Speech Viewer excerpt and the exact restoration checks.