# Issue #753 Verification Evidence — Slider / RangeSlider `<decimal>` Trailing-Zero Normalization

- **Issue**: `vrassouli/Bluent#753` — `Slider / RangeSlider<decimal>: pointer drag preserves 12+ trailing zeros in decimal scale and breaks output layout`
- **Branch**: `v3/issue-753-slider-decimal-scale` (target: `bluent-v3`)
- **Date**: 2026-12-25

## Summary of Changes
- Added `NormalizeDecimal(decimal value)` (`value == 0m ? 0m : value / 1.0000000000000000000000000000m`) to `src/Bluent.UI/Components/SliderComponent/Slider.razor.cs` and `src/Bluent.UI/Components/RangeSliderComponent/RangeSlider.razor.cs`.
- Applied normalization in `ConvertFromDecimal`, `ConvertFromDouble` (for `decimal`), `SetValueAsync` / `SetRangeAsync`, and `FormatVisibleValue` so emitted `decimal` values, `aria-valuenow`, and `<output class="value">` never preserve trailing-zero scale bloat after pointer drag or high-scale parameter assignment.
- Added unit tests in `tests/RegexSampleGeneratorTest/SliderRenderSemanticsTests.cs` and `tests/RegexSampleGeneratorTest/RangeSliderRenderSemanticsTests.cs` covering pointer-fraction interpolation/snapping, fractional steps, `-0.000000000000m`, `decimal.MaxValue`/`decimal.MinValue`, and rendered `aria-valuenow` / `<output class="value">`.

## Build & Test Results
- `dotnet build Bluent.sln -c Release -warnaserror`: **PASS** (0 warnings, 0 errors).
- `dotnet test Bluent.sln -c Release`: **PASS** (1112/1112 tests passed).

## Real-Browser Verification
Verified via real CDP pointer drag (`mousePressed` → `mouseMoved` → `mouseReleased`) on `<RangeSlider TValue="decimal">` ("Playback selection", `Min=0m`, `Max=100m`, `Step=0.5m`) and `<Slider>` ("Volume") across both render modes and both Chromium browsers:
- **WebAssembly** (`/components/sliders`, `browser-probe-wasm.json`):
  - Chrome `159.0.8154.113`: **PASS** (`10 – 90` → `23.5 – 78.5`, `pre: "Value: (23.5, 78.5)"`, `outputWidth: 70px`, single slider `62` → `64`, no trailing-zero bloat, 0 exceptions).
  - Edge `159.0.4402.78`: **PASS** (`10 – 90` → `23.5 – 78.5`, `pre: "Value: (23.5, 78.5)"`, `outputWidth: 70px`, single slider `62` → `64`, no trailing-zero bloat, 0 exceptions).
- **Published InteractiveServer** (`/compatibility/sliders-server`, `browser-probe-interactive-server.json`):
  - Chrome `159.0.8154.113`: **PASS** (`10 – 90` → `23.5 – 78.5`, `pre: "Value: (23.5, 78.5)"`, `outputWidth: 66px`, single slider `62` → `64`, no trailing-zero bloat, 0 exceptions).
  - Edge `159.0.4402.78`: **PASS** (`10 – 90` → `23.5 – 78.5`, `pre: "Value: (23.5, 78.5)"`, `outputWidth: 66px`, single slider `62` → `64`, no trailing-zero bloat, 0 exceptions).

## Visual Artifacts
- `range-slider-decimal-drag-chrome.png` — `<RangeSlider TValue="decimal">` after pointer drag showing compact `23.5 – 78.5` output and `Value: (23.5, 78.5)`.
