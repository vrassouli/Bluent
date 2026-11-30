# Bluent v3 development changelog

> This file tracks unreleased development on the isolated bluent-v3 integration line. It is not a published package changelog. These entries do not imply that a stable v3 NuGet package is available.

## Unreleased

### Slider (#442) — single-value control

- Preserve the generic numeric Min, Max, Value, ValueChanged and ThumbSize API and add optional Step, Disabled, Label, ValueText, ShowValue, Orientation and Size.
- Add pointer geometry based on viewport-relative client coordinates, RTL-aware horizontal movement, vertical behavior, keyboard Arrow/Home/End handling, semantic slider ARIA, disabled focus behavior and disposable pointer/keyboard listeners.
- Add a current-culture visual value output while retaining invariant numeric aria-valuenow, plus browser-emulated Forced Colors and reduced-motion styling.
- Add an interactive WebAssembly showcase and a production-published InteractiveServer fixture.
- No 2.x source/package changes, stable v3 release, NuGet publication, or Dev/main merge is part of this entry. The two-thumb RangeSlider remains separate issue #443.
