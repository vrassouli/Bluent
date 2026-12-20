# Issue #658 — SwitchButton thumb inset evidence

## Scope and implementation

This is a CSS-only correction to the existing Bluent v3 `Switch` component (`.bui-switch`). It does not introduce a separate public `SwitchButton` type, alter the public API, or change the native `input[type=checkbox][role=switch]` semantics.

- Source: `src/Bluent.UI/Styles/Components/_switch.scss`
- Generated CSS: `src/Bluent.UI/Styles/Components/components.css`
- Distributed minified CSS: `src/Bluent.UI/wwwroot/bluent.ui.components.min.css`
- Change: `.indicator` now applies `padding-inline: var(--spacingHorizontalXXS)`.
- The existing checked-thumb expression `margin-inline-start: calc(100% - 14px)` is retained. The padded content box is 34px wide; the checked offset resolves to 20px and remains a length-based interpolated transition.

## Design source

Owned Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), Page 58 / Switch full matrix and behavior (`06b2261f-bfb4-808c-8008-f689e0ff1a1b`):

- 40-case matrix: `06b2261f-bfb4-808c-8008-f689e11abe56`
- Anatomy/accessibility board: `06b2261f-bfb4-808c-8008-f68a6da3e29d`
- Existing design geometry: track 40 × 20px; thumb 14 × 14px; thumb is 3px from the outer track edge at both Off and On endpoints.
- Token mapping: `bluent.semantic.spacing.horizontal.xxs` = 2px; existing track border = 1px. Therefore 1px border + 2px inner padding = 3px visual inset. The 4px XS token would not match the owned design.

The implementation did not modify the Penpot file. It was checked against the existing source-owned board geometry.

## Real-browser matrix

| Browser | Render mode | Assertions | Failed |
|---|---|---:|---:|
| Chrome | WebAssembly | 28/28 | 0 |
| Edge | WebAssembly | 28/28 | 0 |
| Chrome | InteractiveServer | 28/28 | 0 |
| Edge | InteractiveServer | 28/28 | 0 |

**Total: 112/112 assertions passed; zero browser runtime signals.** Every report is scoped to Issue #658.

The focused geometry assertions report:

- LTR Off: left inset = 3px; LTR On: right inset = 3px.
- RTL On: left inset = 3px; RTL Off: right inset = 3px.
- Both endpoints preserve 40 × 20px track and 14 × 14px thumb.
- Checked offset computes to 20px; transition still includes `margin-inline-start`.

Additional checks include native role/name/checked state, pointer and Space activation, focus-visible ring, After/Before/Above label placement, disabled states, EditForm validation, light/dark semantic colors, 320 CSS-pixel reflow, forced-colors CSS and reduced-motion behavior. The issue-specific geometry assertion also forces the actual CSS `:hover` and `:active` pseudo-states through CDP and confirms that the inset and dimensions remain stable while the track color changes.

## Retained screenshots

The four browser/render-mode runs each retain 320px, 1280px, Light-theme and Dark-theme PNG captures (16 PNG files):

- `Chrome-Server-1280px.png`
- `Chrome-Server-320px.png`
- `Chrome-Server-dark-theme-1280px.png`
- `Chrome-Server-light-theme-1280px.png`
- `Chrome-WebAssembly-1280px.png`
- `Chrome-WebAssembly-320px.png`
- `Chrome-WebAssembly-dark-theme-1280px.png`
- `Chrome-WebAssembly-light-theme-1280px.png`
- `Edge-Server-1280px.png`
- `Edge-Server-320px.png`
- `Edge-Server-dark-theme-1280px.png`
- `Edge-Server-light-theme-1280px.png`
- `Edge-WebAssembly-1280px.png`
- `Edge-WebAssembly-320px.png`
- `Edge-WebAssembly-dark-theme-1280px.png`
- `Edge-WebAssembly-light-theme-1280px.png`

The 320 CSS-pixel captures use device scale factor 2 and are therefore 640 physical pixels wide. All 16 files have a valid PNG signature and non-zero payload; the JSON reports retain the exact viewport assertions and browser results.

## Automated verification

- `python scripts/quality/check_v3_switch_contract.py` — passed.
- `python -m unittest discover -s scripts/quality -p test_v3_switch_contract.py -v` — 20/20 passed, including two new mutation tests for the 2px XXS token and preservation of the interpolable checked offset.
- `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~SwitchRenderSemanticsTests` — 11/11 passed.
- Sass build and Release builds for Demo.Pages and Demo.SSR — passed, zero warnings/errors on both .NET builds.
- Full `Bluent.sln` Release build — passed, zero warnings/errors.
- Full `Bluent.sln` Release tests — 1081/1081 passed.
- Public API inventory, v3 docs contract, v3 Skills contract and Markdown links checks — passed (66 API families, 8 Skills files, 668 Markdown files).
- `git diff --check` — passed.

## Evidence limitations

Forced-colors and reduced-motion were verified through browser media-feature emulation and computed CSS, not native Windows Contrast Themes. No NVDA, Narrator, VoiceOver or other spoken assistive-technology acceptance is claimed. The Penpot geometry was measured and compared with browser-rendered dimensions; no pixel-diff or independent human designer sign-off is claimed. This is an AI-performed implementation review.
