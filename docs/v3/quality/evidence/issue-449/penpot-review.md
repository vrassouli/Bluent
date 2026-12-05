# ProgressBar #449 — Penpot design review

Date: 2026-12-03

## Authoritative editable source

- File: **Bluent v3 Design System**
- File ID: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page 71: `71 · ProgressBar anatomy, variants & accessibility · #449`
- Page ID: `f430d751-d0e0-8079-8009-091000fc3afc`

| Board | ID | Scope | Status |
|---|---|---|---|
| Anatomy and public API contract | `f430d751-d0e0-8079-8008-09104ffc87f8` | Anatomy, host ownership, direct/inherited API | AI REVIEWED · DESIGN ACCEPTED |
| Visual states and layout matrix | `f430d751-d0e0-8079-8009-091147ff7a4c` | Thickness, semantic colors, dark theme, RTL and responsive layout | AI REVIEWED · DESIGN ACCEPTED |
| Accessibility, motion and responsive contract | `f430d751-d0e0-8079-8009-091148008fc2` | Progress range/name, icon semantics, motion, contrast and evidence limits | AI REVIEWED · DESIGN ACCEPTED |

## Reconciliation decisions

1. **Thickness:** every Small sample is 2 px and every Large sample is 4 px, matching `_progress-bar.scss`.
2. **Fair color comparison:** Brand, Success, Warning and Error specimens use the same 68% value. The matrix uses 204 px fill on 300 px tracks for both sizes.
3. **Dark theme:** this is a theme-token rendering example, not an Inverted appearance/API/variant.
4. **Accessible name:** visible non-empty Message supplies `aria-labelledby`; otherwise consumers may supply `aria-label` or `aria-labelledby` through `AdditionalAttributes`.
5. **Icon:** it renders only alongside a visible Message and is always decorative (`aria-hidden=true`).
6. **Supplemental status:** the separate “68% complete” line is host-provided content, not rendered by ProgressBar.
7. **Responsive evidence:** browser evidence covers 320 px and long-message wrapping. 200–400% zoom was not separately validated and is labelled accordingly.

## Visual review and acceptance boundary

All three editable Penpot boards were exported as PNG and visually inspected on 2026-12-03. No visible text clipping or board overflow was observed in the exports. The design is accepted under delegated AI product/design review for parity with the current implementation.

This is not a human sign-off. No automated pixel-diff, native Windows Contrast Themes, or spoken Narrator/NVDA/VoiceOver acceptance is claimed. Browser-emulated Forced Colors and Chromium accessibility-tree checks remain distinct from native OS and spoken assistive-technology evidence.

## Implementation mapping

- Component: `src/Bluent.UI/Components/ProgressBarComponent/`
- Styles: `src/Bluent.UI/Styles/Components/_progress-bar.scss`
- Demo: `/components/progress-bars`
- Tests: `tests/RegexSampleGeneratorTest/ProgressBarTests.cs`
- Canonical record: `docs/v3/components/progress-bar.md`
- Design/API contract: `docs/v3/design/PROGRESSBAR-DESIGN-AND-API-CONTRACT.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md` — M39