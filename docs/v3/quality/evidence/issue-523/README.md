# Issue #523 — Tab evidence

> Work in progress · task branch `v3/issue-523-tab` · unreleased.

## Scope

Independent source/API contract, design proposal, child showcase and regression coverage for the existing Tab child component. Parent selection, keyboard, focus, ARIA and overflow remain in TabList.

## Current evidence

| Gate | Result |
|---|---|
| Tab child API / renderer tests | 7/7 focused TabContractTests; combined with the existing TabList renderer suite, 15/15. |
| Parent regression | Upstream TabList #465 merged via PR #615; its baseline Chrome/WebAssembly probe passed 35/35 assertions. |
| Demo.Pages Release build | Passed, zero warnings / zero errors. |
| Demo WebAssembly Debug build | Passed, zero warnings / zero errors. |
| Demo.SSR Release build | Passed, zero warnings / zero errors. |
| Full solution Release build | Passed, zero warnings / zero errors. |
| Full solution tests | 879/879 passed. |
| TypeScript / SCSS | TypeScript build passed; SCSS build passed with existing Sass/Bootstrap deprecation warnings only. |
| Docs contract | Zero findings. |
| Skill contract | Seven task Skills checked, zero findings. |
| Markdown links | 540 Markdown files checked, zero broken local links. |
| Public inventory / whitespace | 66/66 inventory checks; git diff --check passed. |
| Chrome / Blazor WebAssembly runtime | Manual real-browser CDP verification: mobile 390px without document overflow, keyboard ArrowRight/Enter, touch activation, actual Dark/RTL header switches, reduced-motion 0s, touch activation, and browser-emulated forced-colors focus (2px Highlight-mapped outline); no runtime/console errors or failed HTTP responses. |
| Screenshots / runtime record | chrome-ssr-desktop.png, chrome-wasm-mobile-390.png, chrome-wasm-forced-colors-390.png, chrome-wasm-brand-theme.png, and the two Chrome runtime JSON reports. An experimental standalone probe was removed after its temporary WASM host returned 404 for blazor.boot.json; it is not counted as a pass. Manual CDP runs against the actual Development WebAssembly host are the retained browser evidence. |
| Hosted exact-head CI / review PR | Previous head `a56b0535a37f7e1756018464d0e0353b63a8d97c`: all 12 workflow runs completed successfully, including Chrome / Server 101/101. The branch was subsequently rebased onto `708b167977e213061b40e647a85e2b592c04c5de`; hosted CI for new head `30c06ca09c7d8860d5e47b44ea90d8508c3f18a0` is pending. |

## Hosted PR CI follow-up (2026-12-17)

The exact PR head has green hosted workflows. The Chrome / Server retry passed all 101 checks on the same PR merge commit. The preceding failure occurred on a newer hosted runner image; a rerun on the older image succeeded. This is evidence of runner/browser-environment sensitivity, not proof of a Chrome-only defect. No source changes to Button, TextField or the shared compatibility probe were introduced by #523.

## Post-rebase validation (2026-12-17)

- Rebased task branch onto `bluent-v3` commit `708b167977e213061b40e647a85e2b592c04c5de` (#524 ListItem), preserving the Tab migration entry and regenerating the combined SCSS/minified component bundle.
- Exact rebased head before this evidence update: `30c06ca09c7d8860d5e47b44ea90d8508c3f18a0`.
- Full Release solution build: 0 warnings, 0 errors; full solution tests: **879/879**.
- TypeScript and SCSS builds passed; docs contract 0 findings; Skill contract 7 reviewed files / 0 errors; Markdown links 540 files / 0 broken; `git diff --check` passed.
- Focused Tab + TabList renderer tests were separately rerun at 15/15 before the rebase; full solution test count includes the #524 additions.
- Hosted CI for the rebased PR head must complete before exact-head CI can be called green.

## Limitations and truthfulness

HtmlRenderer tests and Release compilation are not browser focus/visual verification. Browser-emulated forced-colors is not native Windows Contrast Themes. Chromium accessibility-tree inspection is not spoken Narrator/NVDA/VoiceOver acceptance. No human designer sign-off, independent reviewer or pixel-diff result is claimed. Browser-emulated forced-colors does not prove native Windows Contrast Themes, and no spoken screen-reader acceptance is claimed.
