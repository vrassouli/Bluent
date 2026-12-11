# NavList #466 — evidence log

> Exact task branch: `v3/issue-466-navlist` → `bluent-v3`. This file distinguishes source, renderer, build, browser and native accessibility evidence. It does not convert one evidence type into another.

## Current checkpoint

- Date: 2026-12-11.
- Design: owned Penpot page `68e15949-3fec-800f-8009-135751a6a635` with three editable boards marked **AI REVIEWED · PENDING SIGN-OFF**. Design acceptance and source-to-design parity are still pending maintainer sign-off.
- Source/API: direct NavList/NavItem parameter inventory is source-checked; the focused test verifies the exact direct parameter names, no added public parameter.
- Renderer: `NavListRenderSemanticsTests` **8/8 passed** at the current implementation checkpoint. Coverage includes nav/list structure, disclosure IDREF, sibling route/disclosure controls, Options region, primary-control ID/accessible attributes, current route/disabled route and nested list composition.
- Build: Release builds for `Bluent.UI.Demo.Pages` and `Bluent.UI.Demo` both passed on 2026-12-11 with **0 warnings / 0 errors** after adding the Drawer-hosted NavList showcase. Full library, SSR, Sass and package-boundary validation is recorded below after the final source update.
- Browser: local **Google Chrome headless / Blazor WebAssembly** interaction probe refreshed on 2026-12-11: **19/19 assertions passed**. It verifies Enter/Space activation of native disclosure buttons, parent/nested expansion, Escape closing the nearest expanded group and then its parent with focus restored, named navigation and modal Drawer semantics, sibling route/disclosure structure, every `aria-controls` IDREF resolving, unique IDs, RTL specimen, and no page-level horizontal overflow at 320px/390px. Sequential focus order is verified from native focusable DOM order; synthetic CDP Tab injection did not produce browser default traversal and is not represented as a live Tab-key acceptance. The Drawer fixture confirms initial focus, `AutoCloseDrawer=false` retaining the Drawer, and default auto-close entering the `hiding` animation state. The default non-zero CSS animation branch entered `hiding`, but this headless run did **not** observe `animationend` / final dialog removal; completion of that animated branch remains unverified. A separate live Blazor/Chrome check exercised the Drawer dismiss button with `animation:none` applied only to the `hiding` state: the Drawer fallback removed the dialog and restored focus to the still-connected launcher. This verifies the zero-motion fallback and focus restoration path, not ordinary animation completion. The captured diagnostic is `chrome-wasm-drawer-zero-motion.json` (`automaticFallbackPass: true`). Raw JSON: `chrome-wasm-interactions.json`; screenshot: `chrome-wasm-interactions.png`. Browser output is local diagnostic evidence, not hosted CI or native OS/AT acceptance. Escape handling uses a root-scoped native keydown listener, prevents the same event from collapsing multiple ancestor groups, and is detached during component disposal.
- Theme / accessibility: Chrome's Accessibility tree contains **5 named navigation landmarks** (811 AX nodes inspected). After the dark-theme transition settles, NavList link foreground resolves to `rgb(214, 214, 214)` matching `--colorNeutralForeground2: #d6d6d6`. Combined Dark + Forced Colors + Reduced Motion emulation confirms the focused disclosure has a 2px solid outline whose computed value matches the system `Highlight` color and differs from the dark-theme brand fallback; the specificity override is present after the generic forced-colors rule inside the emitted media block. Reduced-motion transition duration resolves to `0.00001s`. Evidence: `chrome-wasm-theme-accessibility.json` and `chrome-wasm-theme-forced-colors.png`. This is Chrome emulation, not native OS acceptance.
- Native OS / spoken AT: not run; no native Windows High Contrast or Narrator/NVDA/VoiceOver acceptance is claimed.
- Hosted CI: the interaction-source contract had passed on the pre-merge task head `4960a3b64f672632e8c4280d07a7a10b322cf3af`; all workflows must run again on the final merge head. Other v3 quality / compatibility / public inventory / package / docs / Skill workflows must be dispatched and confirmed on the final pushed head; local validation is not a substitute.
- Browser provenance: merge worktree of task head `a4334cdc838539f512e8f7077c84043b2d9868ba` and latest `bluent-v3` base `11bb135e5719bb42ef31586e09aa0ab3396d537e`; post-merge browser run includes Drawer integration and regenerated combined CSS (19/19 assertions).

SHA-256:
- `NavItem.razor.cs`: `c03bb05d58113463af599a4b3e03664469a999f21288449b4f67c1c8e9ec9920`
- `NavList.razor.cs`: `c7098dc67a4aca627bdbf0951c32c2a04d84af99f435dc852ed626322849de8b`
- `NavListKeyboard.ts`: `aebde358dab9fa209f0b6bf5f99d09b8151ae7961afd430ae990aba40a59d4c3`
- `NavListKeyboardInterop.cs`: `f41a3947dc5b3865228153f52610f3275f83883fa76b7a57d56cc6ab28d25782`
- `NavList SCSS`: `b53d70fc014ffaef190c1529e107b5a0a1e005adc0ca6ae5c2066aff5482b2c3`
- `Compiled component CSS`: `67e5516f95fed57e041bd8d9781917eb4b127d2ddfbb320ac280fca2649742fb`
- `Packaged component CSS`: `c9a95c3fdfefe45149952ae826bcb9097b926c83beecb0cbd23cffb38c8a2308`
- `Browser JSON`: `fe0d67ffea0d8cce4835e1aab54bb81fa45090fb288c70d23f90b00b75d3e16b`
- `Browser screenshot`: `c3a2a2693e02e94dd61d4d39322fbf14fa6a021c6c05b7075424f88c676ac9cb`
- `Theme/accessibility JSON`: `b1ea5ce2dd2125f9c7e3fff98f6e997e54185a3da9448f31b148a58f26fdc1f7`
- `Forced-colors screenshot`: `b859bbc92abf28a7229c70883b4d3b2cf8e67d0ff69dc794e2a88bb611d0db71`
- `Drawer zero-motion JSON`: `4fbda60d5af85550ddbfd386cc6e3d9fd5e13701001fd3cf6d4a5799e9b2e3e5`
This is local exact-head evidence. `NavList` implements `IAsyncDisposable` explicitly for JS cleanup; no new public `DisposeAsync` member or parameter is introduced. Hosted exact-head CI, maintainer Penpot sign-off, native OS contrast and spoken AT acceptance remain separate gates.

## Extended local validation — 2026-12-11

- JavaScript ESM/global bundle build: `npm run build --prefix src/Bluent.UI.Scripts` — PASS.
- Sass build: `npm run build:scss --prefix src/Bluent.UI` — PASS; subsequent reproducibility check found no generated CSS or JS asset drift.
- Release builds with `-warnaserror`: `Bluent.UI`, `Bluent.UI.Demo.Pages`, `Bluent.UI.Demo`, and `Bluent.UI.Demo.SSR` — all PASS, **0 warnings / 0 errors**.
- `NavListRenderSemanticsTests` — **8/8 PASS**.
- Public inventory: `audit_v3_public_inventory.py --check` PASS; `test_v3_public_inventory.py` **20/20 PASS**.
- Compiled CLR inventory: **140 public CLR types**, 8 shared owned bases, 825 declared component properties and 23 shared inherited-base declarations; **0 missing / ambiguous / hidden**. Compiled-contract mutation suite **19/19 PASS**.
- Local read-only NuGet boundary: **9/9 negative/positive tests PASS**; generated `Bluent.UI.1.0.0.nupkg` inspected locally, no unexpected demo-only CSS/JS or font assets. No publish/upload performed.
- Interaction source contract: **36/36 PASS**, plus foundation compatibility **8/8** and consumer sample **3/3**.
- Docs contract PASS (0 findings), Skills contract PASS (7 reviewed files, 0 errors), and Markdown-link check covered 355 Markdown files.
- Forced-colors / theme output: SCSS recompilation and Bluent.UI Release build regenerate the minified package CSS. Chrome emulation confirms the Dark + Forced Colors focus outline resolves to system `Highlight` rather than the `#6790cf` brand fallback; dark NavList link color resolves to the `#d6d6d6` neutral foreground after the theme transition. Reduced Motion is also checked; this does not replace native Windows contrast testing.
- `git diff --check` PASS.
- Separate Drawer zero-motion runtime check: real Drawer dismiss control + `animation:none` on `.bui-drawer.end.hiding`; fallback removed the dialog and restored focus to `nav-drawer-launcher`. Normal 250ms animation completion is not inferred from that test.

These local checks do not replace final exact-head GitHub Actions, a maintainer's Penpot sign-off, native OS forced-colors/contrast testing or spoken assistive-technology testing. No stable Dev branch or public NuGet package was changed.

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
