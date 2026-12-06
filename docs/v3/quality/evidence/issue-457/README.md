# Issue #457 — retained browser evidence

These artifacts were captured on Dev01 using the real installed Chrome and Edge browsers through Chromium DevTools Protocol. They are task-branch local evidence, not a GitHub Actions result.

## Browser matrix

| Browser | Rendered route / mode | Assertions | Result | PNG captures |
|---|---|---:|---|---:|
| Chrome | Blazor WebAssembly `/components/popovers` | 108 | Pass | 4 |
| Edge | Blazor WebAssembly `/components/popovers` | 108 | Pass | 4 |
| Chrome | Production-published InteractiveServer `/compatibility/popover-server` | 83 | Pass | 4 |
| Edge | Production-published InteractiveServer `/compatibility/popover-server` | 83 | Pass | 4 |
| **Total** |  | **382** | **All pass** | **16** |

The two WASM runs include all twelve showcase placements. For each placement the probe verifies trigger inventory, opens the detached surface, verifies finite nonzero trigger/surface geometry, and dismisses it with Escape. The two InteractiveServer runs use the dedicated interactive compatibility fixture for lifecycle, stack, keyboard/focus, outside-dismissal, ARIA, RTL and runtime checks. The main `/components/popovers` route is static SSR in the SSR host; it is not presented as interactive Server coverage and no placement assertions are attributed to it.

Each report contains zero failed assertions, zero runtime errors, and an owned-browser cleanup record ending in `remaining=0`. Four distinct screenshots per run are retained: baseline Popover, RTL/emulated-contrast, stack-open and stack-closed. `manifest.json` contains the fail-closed validation result and screenshot SHA-256 digests; `inspect_v3_issue457_evidence.mjs` verifies report totals, cleanup, PNG CRC/dimensions/decompressed pixels and nonblank image content.

## Evidence limits

The probe does not yet switch the real demo theme between Light and Dark while a detached Popover is open; the Penpot theme specimens are design coverage, not runtime proof of live theme propagation. This remains an explicit acceptance gap. PNG validation establishes file integrity and nonblank captures only. It does not certify design approval, a reviewed pixel-diff baseline, native Windows Contrast Themes, or spoken NVDA/Narrator/VoiceOver acceptance. The four Penpot boards on Page 76 remain DRAFT pending the design/parity review. GitHub CI on the final PR head is still a separate gate.

See `Chrome-WASM/`, `Edge-WASM/`, `Chrome-Server/`, and `Edge-Server/` for per-run JSON and images.