# Bluent v3 development changelog

> This file tracks unreleased development on the isolated bluent-v3 integration line. It is not a published package changelog. These entries do not imply that a stable v3 NuGet package is available.

## Unreleased

### RangeSlider (#443) — dual-thumb numeric interval

- Preserve the ValueRange<TValue> model and existing Min/Max/Value/ValueChanged/ThumbSize signatures; add Step, orientation, size, disabled, endpoint labels/value text and optional visible output.
- Implement stable lower/upper identities, non-crossing clamp-at-equality behavior, dependent per-thumb ARIA ranges, keyboard and pointer operation, RTL/vertical semantics, localized default endpoint names and explicit JS/pointer cleanup.
- Add semantic token styling, Medium/Small hit-target minimums, browser-emulated Forced Colors and reduced-motion support, plus five interactive examples and a production-published InteractiveServer fixture.
- Add canonical docs, task Skill, migration entry M30 and dedicated evidence. Native OS/screen-reader certification, EditContext/form validation support and broad Component Lab completion are not claimed.
- No 2.x, Dev/main, stable v3 release, NuGet publication or deployment changes are part of #443.

### Slider (#442) — single-value control

- Preserve the generic numeric Min, Max, Value, ValueChanged and ThumbSize API and add optional Step, Disabled, Label, ValueText, ShowValue, Orientation and Size.
- Add pointer geometry based on viewport-relative client coordinates, RTL-aware horizontal movement, vertical behavior, keyboard Arrow/Home/End handling, semantic slider ARIA, disabled focus behavior and disposable pointer/keyboard listeners.
- Add a current-culture visual value output while retaining invariant numeric aria-valuenow, plus browser-emulated Forced Colors and reduced-motion styling.
- Add an interactive WebAssembly showcase and a production-published InteractiveServer fixture.
- No 2.x source/package changes, stable v3 release, NuGet publication, or Dev/main merge is part of this entry. The two-thumb RangeSlider remains separate issue #443.
