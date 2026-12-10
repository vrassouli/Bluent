# NavList #466 — evidence log

> Exact task branch: `v3/issue-466-navlist` → `bluent-v3`. This file distinguishes source, renderer, build, browser and native accessibility evidence. It does not convert one evidence type into another.

## Current checkpoint

- Date: 2026-12-10.
- Design: owned Penpot page `68e15949-3fec-800f-8009-135751a6a635` with three editable DRAFT boards. Design acceptance and source-to-design parity are pending.
- Source/API: direct NavList/NavItem parameter inventory is source-checked; the focused test verifies the exact direct parameter names, no added public parameter.
- Renderer: `NavListRenderSemanticsTests` **8/8 passed** at the current implementation checkpoint. Coverage includes nav/list structure, disclosure IDREF, sibling route/disclosure controls, Options region, primary-control ID/accessible attributes, current route/disabled route and nested list composition.
- Build: `Bluent.UI` and Demo.Pages Release builds and Sass were previously successful at earlier checkpoints; these must be rerun against the final source head before review. Existing Sass/Bootstrap deprecation warnings are upstream and must be separated from compiler warnings.
- Browser: local **Google Chrome headless / Blazor WebAssembly** interaction probe completed on 2026-12-10: **15/15 assertions passed**. Native CDP keyboard input verified Tab order, Enter activation of a native disclosure button, Space toggling at parent and nested levels, and Escape closing the nearest expanded group then its parent with focus restored to each disclosure button. Also verified named navigation/disclosure presence, sibling route-link/disclosure architecture, every `aria-controls` IDREF resolving, no duplicate IDs, RTL specimen presence, and no page-level horizontal overflow at 320px and 390px viewport widths. Raw JSON: `chrome-wasm-interactions.json`; screenshot: `chrome-wasm-interactions.png`. The route-link/disclosure fixture and RTL fixture are DOM-verified. Nested two-level Escape and narrow viewport overflow are covered. Drawer lifecycle, native OS contrast and spoken AT remain separate acceptance gates. Browser run is local diagnostic evidence, not hosted CI or native OS/AT acceptance. Escape handling uses a root-scoped native keydown listener, prevents the same event from collapsing multiple ancestor groups, and is detached during component disposal.
- Native OS / spoken AT: not run; no native Windows High Contrast or Narrator/NVDA/VoiceOver acceptance is claimed.
- Hosted CI: pending; local builds are not GitHub Actions evidence.
- Browser provenance: task branch `v3/issue-466-navlist`; exact source commit `a137d7ad6ee34d3344ab26c0812aa27cae745e58` (15/15 assertions passed on this exact commit).

SHA-256:
- `NavItem.razor.cs`: `c03bb05d58113463af599a4b3e03664469a999f21288449b4f67c1c8e9ec9920`
- `NavList.razor.cs`: `83943aa893ba631e78490541592317c0b2a336b59aea7432435524480e4eb272`
- `NavListKeyboard.ts`: `aebde358dab9fa209f0b6bf5f99d09b8151ae7961afd430ae990aba40a59d4c3`
- `NavListKeyboardInterop.cs`: `f12098648936e83ac6b907602e9dcc9be28038fb506bff08fd80a8b7b2f8f4ea`
- Browser JSON: `7da8b6fd890153468450cc93de05b4adb594de5b8e03b0ec3cf2933391314235`
- Browser screenshot: `e37f32ae98c388cc02206c7569b2ac97bf5c9102eb0cad737381539e0e282f65`

This is local exact-head evidence, not hosted CI, native OS contrast or spoken AT acceptance.

## Reproduction commands

```bash
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~NavListRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
```

Real-browser verification should cover Chrome (and Edge where available), actual pointer and native keyboard input, role/name/IDREFs, route link + disclosure sibling activation, Escape on nested groups with focus return, focus departure collapse, disabled route non-activation, Drawer close ownership, RTL, light/dark, reduced motion, forced-colors emulation, and 320/390px no-overflow. Retain machine-readable JSON and screenshots under this folder and record exact source SHA / browser / renderer mode. Do not claim native OS contrast or spoken AT unless tested on those actual systems.
