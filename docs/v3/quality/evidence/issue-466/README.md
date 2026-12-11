# NavList #466 — evidence log

> Exact task branch: `v3/issue-466-navlist` → `bluent-v3`. This file distinguishes source, renderer, build, browser and native accessibility evidence. It does not convert one evidence type into another.

## Current checkpoint

- Date: 2026-12-11.
- Design: owned Penpot page `68e15949-3fec-800f-8009-135751a6a635` with three editable boards marked **AI REVIEWED · PENDING SIGN-OFF**. Design acceptance and source-to-design parity are still pending maintainer sign-off.
- Source/API: direct NavList/NavItem parameter inventory is source-checked; the focused test verifies the exact direct parameter names, no added public parameter.
- Renderer: `NavListRenderSemanticsTests` **8/8 passed** at the current implementation checkpoint. Coverage includes nav/list structure, disclosure IDREF, sibling route/disclosure controls, Options region, primary-control ID/accessible attributes, current route/disabled route and nested list composition.
- Build: Release builds for `Bluent.UI.Demo.Pages` and `Bluent.UI.Demo` both passed on 2026-12-11 with **0 warnings / 0 errors** after adding the Drawer-hosted NavList showcase. Full library, SSR, Sass and package-boundary validation is recorded below after the final source update.
- Browser: local Google Chrome headless / Blazor WebAssembly interaction probe refreshed on 2026-12-11: **19/19 assertions passed**. It verifies Enter/Space activation of native disclosure buttons, parent/nested expansion, Escape closing the nearest expanded group and then its parent with focus restored, named navigation and modal Drawer semantics, sibling route/disclosure structure, every `aria-controls` IDREF resolving, unique IDs, RTL specimen, and no page-level horizontal overflow at 320px/390px. Sequential focus order is also verified with actual macOS system-keyboard input in headed Chrome: seven successive Tab destinations, Enter/Space disclosure toggles, and nested Escape focus restoration all succeeded. The page recorded **13 trusted keydown events** (isTrusted=true). Evidence: chrome-wasm-native-keyboard-headed.json and chrome-wasm-native-keyboard-headed.png. The Drawer fixture confirms initial focus, `AutoCloseDrawer=false` retaining the Drawer, and default auto-close entering the `hiding` state. A separate **headed Chrome** run follows the default NavItem auto-close path with the normal **0.25s** Drawer animation: `fade-out` `animationend` is observed, the dialog is removed, the `#drawer-nav-auto-close` fragment is applied through same-document history navigation (no document reload), and focus returns to the still-connected `nav-drawer-launcher`. Diagnostic: `chrome-wasm-drawer-autoclose-headed.json` (`acceptance.passed: true`). Drawer-owned Escape dismissal is also verified in headed Chrome: the dialog closes through the normal fade-out animation and focus returns to the launcher (`chrome-wasm-drawer-escape-headed.json`). Reduced-motion/zero-animation fallback is independently verified in `chrome-wasm-drawer-zero-motion.json`. Raw JSON: `chrome-wasm-interactions.json`; screenshot: `chrome-wasm-interactions.png`. Browser output is local diagnostic evidence, not hosted CI or native OS/AT acceptance. Escape handling uses a root-scoped native keydown listener, prevents the same event from collapsing multiple ancestor groups, and is detached during component disposal.
- Theme / accessibility: Chrome's Accessibility tree contains **5 named navigation landmarks** (811 AX nodes inspected). After the dark-theme transition settles, NavList link foreground resolves to `rgb(214, 214, 214)` matching `--colorNeutralForeground2: #d6d6d6`. Combined Dark + Forced Colors + Reduced Motion emulation confirms the focused disclosure has a 2px solid outline whose computed value matches the system `Highlight` color and differs from the dark-theme brand fallback; the specificity override is present after the generic forced-colors rule inside the emitted media block. Reduced-motion transition duration resolves to `0.00001s`. Evidence: `chrome-wasm-theme-accessibility.json` and `chrome-wasm-theme-forced-colors.png`. This is Chrome emulation, not native OS acceptance.
- Native accessibility gaps: no Windows High Contrast/forced-colors run and no spoken screen-reader acceptance with Narrator, NVDA or VoiceOver. The recorded macOS system keyboard run does not replace these OS/screen-reader checks.
- Hosted CI: the seven v3 workflow_dispatch runs on predecessor merge SHA `6eacf104f000c59f931efca01d547fa5d7bb5ac5` were all green (Baseline 2/2, Public Census 2/2, Package Boundary 1/1, Docs 1/1, Skills 1/1, Interaction Source Contract 9/9, Compatibility Browsers 36/36). The subsequent exact-head PR run on `33f6ea24927813e2af74a9aae6f5ce730bee1e82` exposed one Windows Chrome/WASM Popover focus-restoration race. A monotonic generation fix is now implemented and local Popover runtime passes WASM 124/124 × 3 and production InteractiveServer 93/93. The failing hosted job must rerun on the new exact head; this is not yet claimed green.
- Browser provenance: working tree based on merge head `6eacf104f000c59f931efca01d547fa5d7bb5ac5` plus the same-page Drawer fixture correction; post-merge headless 19/19, headed Drawer auto-close/Escape and macOS native keyboard acceptance (13/13 trusted events).

## Shared Popover regression follow-up

- The Windows Chrome/WASM interaction job on previous head `33f6ea24927813e2af74a9aae6f5ce730bee1e82` reported that a delayed hide acknowledgement from an older Popover could restore focus to its stale trigger after a newer Popover had also closed. The failed surface was already hidden and its trigger remained connected; the active element was the earlier live-named surface trigger.
- `src/Bluent.UI.Scripts/src/Popover/Popover.ts` now associates pending focus restoration with a monotonically increasing generation. Every subsequent open or close invalidates older delayed acknowledgements; only the latest dismissal may perform the async focus repair. No public API changed.
- Local Chrome regression: **124/124 × 3** on WASM and **93/93** on production InteractiveServer, with zero failed assertions. Full .NET suite **537/537**; all four Release builds **0 warnings / 0 errors**.
- Evidence summary: `popover-focus-generation-local-validation.json`; individual run reports are retained as `popover-wasm-focus-generation-1/2/3.json` and `popover-server-focus-generation.json`. The Windows hosted rerun on the next PR merge SHA remains the final confirmation gate.

SHA-256:
- `NavItem.razor.cs`: `c03bb05d58113463af599a4b3e03664469a999f21288449b4f67c1c8e9ec9920`
- `NavList.razor.cs`: `c7098dc67a4aca627bdbf0951c32c2a04d84af99f435dc852ed626322849de8b`
- `NavListKeyboard.ts`: `aebde358dab9fa209f0b6bf5f99d09b8151ae7961afd430ae990aba40a59d4c3`
- `NavListKeyboardInterop.cs`: `f41a3947dc5b3865228153f52610f3275f83883fa76b7a57d56cc6ab28d25782`
- `Popover focus-generation contract test`: `bbdf040de4c2a3510631465fe3a57bd14be704eef6e3681d00e670365b720bc2`
- `Popover.ts`: `714d5b5075e7763dae9669e9712c42fdece8a2ba560cd9ccc2e4d26747223c05`
- `NavLists.razor`: `82508156964695f4440ff7bd5d31e943ec37a26eb2759ce6e0bbcb07663d8a36`
- `NavListDrawerContent.razor`: `4d582ba7058d25d63e4d942b1eea06c9f3bdb23699d35d2c6dec5b2c49cc974f`
- `NavList SCSS`: `b53d70fc014ffaef190c1529e107b5a0a1e005adc0ca6ae5c2066aff5482b2c3`
- `Compiled component CSS`: `67e5516f95fed57e041bd8d9781917eb4b127d2ddfbb320ac280fca2649742fb`
- `Packaged component CSS`: `c9a95c3fdfefe45149952ae826bcb9097b926c83beecb0cbd23cffb38c8a2308`
- `ESM bundle`: `842c3b5560e43bca2f3e7600ea2ba190a6255989370d414bb13c1e1c6464444a`
- `Global bundle`: `40821e5ca577272fb98e21dc23bc0088f3a759d2eb493eea0d91cd3930b2e9bd`
- `Packaged ESM bundle`: `842c3b5560e43bca2f3e7600ea2ba190a6255989370d414bb13c1e1c6464444a`
- `Packaged global bundle`: `40821e5ca577272fb98e21dc23bc0088f3a759d2eb493eea0d91cd3930b2e9bd`
- `Browser JSON`: `ae1c5c76ad44d7bb7ce7bad66064dd72bacd65941587ba1495e63999be3d257f`
- `Browser screenshot`: `c3a2a2693e02e94dd61d4d39322fbf14fa6a021c6c05b7075424f88c676ac9cb`
- `Theme/accessibility JSON`: `b1ea5ce2dd2125f9c7e3fff98f6e997e54185a3da9448f31b148a58f26fdc1f7`
- `Forced-colors screenshot`: `b859bbc92abf28a7229c70883b4d3b2cf8e67d0ff69dc794e2a88bb611d0db71`
- `Drawer zero-motion JSON`: `4fbda60d5af85550ddbfd386cc6e3d9fd5e13701001fd3cf6d4a5799e9b2e3e5`
- `Drawer normal-auto-close JSON`: `d3f461ed87438a563a52665bd4027d212769097db4f35ffac8b8e46a4bbed73d`
- `Drawer Escape JSON`: `acbf0b59506e0363cf73223b7ef1c2634fc184fd9902905ad9b08fe4c74c61a2`
- `Native keyboard JSON`: `97426e12a080cbc22bb1b492e874a4a73d8945307e0b2383c556af12610a0e2b`
- `Native keyboard screenshot`: `e9849a82ea8ef278417e804054c822c39f3009a357b07bae1a7a22db15f0389a`
- `Popover focus-generation WASM #1`: `6a7496edb565c796a3964a1108874ac812af9e57d7f76911b86bb3624b67bb40`
- `Popover focus-generation WASM #2`: `1cdde9aa1e150303fca2e06910e219321ed1d77f15113d8804306d3204d8fe65`
- `Popover focus-generation WASM #3`: `1cd78553a65a95503f6dfe95effd7bcce30471f30bafdc9fb904ffb252fd3dc0`
- `Popover focus-generation Server`: `c4d0456b03dbeecfedf8255026530e2da5db600183997548f8b5bb5a573afb4b`
- `Popover focus-generation summary`: `84198965c770b0595daa013a05ceba9bf0a9811603eb08804eb7b044a0cd4f18`
This is local exact-head evidence. `NavList` implements `IAsyncDisposable` explicitly for JS cleanup; no new public `DisposeAsync` member or parameter is introduced. Hosted exact-head CI, maintainer Penpot sign-off, native OS contrast and spoken AT acceptance remain separate gates.

## Extended local validation — 2026-12-11

- JavaScript ESM/global bundle build: `npm run build --prefix src/Bluent.UI.Scripts` — PASS.
- Sass build: `npm run build:scss --prefix src/Bluent.UI` — PASS; subsequent reproducibility check found no generated CSS or JS asset drift.
- Release builds with `-warnaserror`: `Bluent.UI`, `Bluent.UI.Demo.Pages`, `Bluent.UI.Demo`, and `Bluent.UI.Demo.SSR` — all PASS, **0 warnings / 0 errors**.
- `NavListRenderSemanticsTests` — **8/8 PASS**; full `RegexSampleGeneratorTest` project — **537/537 PASS**.
- Public inventory: `audit_v3_public_inventory.py --check` PASS; `test_v3_public_inventory.py` **20/20 PASS**.
- Compiled CLR inventory: **140 public CLR types**, 8 shared owned bases, 825 declared component properties and 23 shared inherited-base declarations; **0 missing / ambiguous / hidden**. Compiled-contract mutation suite **19/19 PASS**.
- Local read-only NuGet boundary: **9/9 negative/positive tests PASS**; generated `Bluent.UI.1.0.0.nupkg` inspected locally, no unexpected demo-only CSS/JS or font assets. No publish/upload performed.
- Interaction source contract: **36/36 PASS**, plus foundation compatibility **8/8** and consumer sample **3/3**.
- Docs contract PASS (0 findings), Skills contract PASS (7 reviewed files, 0 errors), and Markdown-link check covered 355 Markdown files.
- Forced-colors / theme output: SCSS recompilation and Bluent.UI Release build regenerate the minified package CSS. Chrome emulation confirms the Dark + Forced Colors focus outline resolves to system `Highlight` rather than the `#6790cf` brand fallback; dark NavList link color resolves to the `#d6d6d6` neutral foreground after the theme transition. Reduced Motion is also checked; this does not replace native Windows contrast testing.
- `git diff --check` PASS.
- Drawer lifecycle: headed Chrome selected the default auto-close NavItem; normal `fade-out` `animationend` completed, the dialog was removed, and focus returned to `nav-drawer-launcher` (`chrome-wasm-drawer-autoclose-headed.json`). The independent reduced-motion zero-animation fallback also removed the dialog and restored launcher focus (`chrome-wasm-drawer-zero-motion.json`).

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
