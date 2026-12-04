# Skeleton #450 — local browser evidence

Four Chromium browser sessions were run against the current task source:

| Browser | Render mode | Result | JSON |
|---|---|---:|---|
| Chrome | WebAssembly | 16/16 | chrome-webassembly.json |
| Edge | WebAssembly | 16/16 | edge-webassembly.json |
| Chrome | Production InteractiveServer | 16/16 | chrome-server.json |
| Edge | Production InteractiveServer | 16/16 | edge-server.json |
| **Total** | **4 cells** | **64/64** | **4 reports** |

Each cell captured six PNGs: desktop, reduced-motion, forced-colors, 320px, and RTL 320px screenshots (with a combined total of 24 across all cells). Each cell verifies the default, all six Shape × Animation combinations, decorative ARIA and focus attributes, host-owned aria-busy, CSS sizing, reduced-motion Wave/Pulse, browser-emulated forced-colors fallback, 320px reflow, RTL reflow and absence of unexpected console/runtime/HTTP failures.

All four runners cleaned up their temporary browser processes and reported zero remaining owned processes.

**Evidence boundary:** forced-colors and reduced-motion are browser media emulation. This report does not claim native Windows Contrast Themes, native OS high contrast, Narrator/NVDA/VoiceOver spoken acceptance, WCAG certification, or hosted GitHub Actions. Those are separate gates.
