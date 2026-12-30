# Bluent v3 Radio — #519 task handoff

> **Completed and integrated:** PR [#682](https://github.com/vrassouli/Bluent/pull/682) merged Issue #519 into `bluent-v3` on 2026-12-16 (final head `9706a8fbeac0abac909cd17e9d7f165bbb4c27b3`; merge `c0cea55ec9f866730eb2b44b039683c9ab955873`). Issue #519 is closed and Project #5 Status is `Done`. This remains unreleased v3 integration; existing 2.x consumer docs and packages remain authoritative for released consumers.

## Source of truth

1. docs/v3/components/radio.md.
2. docs/v3/design/RADIO-DESIGN-AND-API-CONTRACT.md.
3. docs/v3/design/RADIO-API-ASSET-INVENTORY.md.
4. Issue #519 and parent RadioGroup #436.
5. Owned Penpot Page 59; boards:
   - 9496bca2-43d8-8054-8009-1aaa63bfd4fa
   - 9496bca2-43d8-8054-8009-1aaad6508926
   - 9496bca2-43d8-8054-8009-1aaaf4d35bba
6. Source: src/Bluent.UI/Components/RadioGroupComponent/Radio.razor and Radio.razor.cs.
7. Styles: src/Bluent.UI/Styles/Components/_radio.scss.
8. Showcase: src/Bluent.UI.Demo.Pages/Pages/Components/Radios.razor, /components/radios.
9. Tests: tests/RegexSampleGeneratorTest/RadioRenderSemanticsTests.cs.
10. Evidence: docs/v3/quality/evidence/issue-519/README.md.

## API and ownership

- Direct parameters are required typed Value and optional Label. Preserve the exact surface.
- Inherited: Id, Class, Style, AdditionalAttributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow.
- Id is computed by the shared base: non-empty consumer id wins; otherwise a stable generated id is used.
- Class and Style apply to the wrapper. Safe unmatched aria-*, data-*, title, disabled and other non-conflicting native attributes reach the input.
- Radio owns type, group name, option value serialization, checked state, id association and native tab-order semantics. Group validation owns aria-invalid.
- Do not add Size, Radio Appearance, ReadOnly, Required, standalone Name, group Role, helper text or custom keyboard parameters. TooltipAppearance affects Tooltip only.
- Radio must be nested inside a matching RadioGroup<TValue>. Parent owns fieldset/legend, group name, binding, orientation, label position, EditContext and validation.
- Preserve native input[type=radio] and browser-owned same-name keyboard/focus behavior. No custom JS keyboard manager.
- The 24px native target and 16px indicator are the only source-defined geometry.
- Hover/pressed apply across the whole option wrapper, including readable caption. Disabled indicator cursor is default.
- Use shipped CSS roles and forced-colors system keywords only. Do not consume #418 preview aliases.

## Verification

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~RadioRenderSemanticsTests
    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~RadioGroupRenderSemanticsTests
    python scripts/quality/check_v3_radio_contract.py
    python scripts/quality/check_v3_radiogroup_contract.py
    python -m unittest discover -s scripts/quality -p 'test_v3_radiogroup_contract.py' -v
    npm run build:scss --prefix src/Bluent.UI
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py
    python scripts/quality/check_markdown_links.py
    dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
    dotnet test Bluent.sln --configuration Release --no-build --no-restore

Run four Chrome/Edge × WebAssembly/production-published InteractiveServer cells with the established RadioGroup runner after extending its probe for #519 child-option states. Record exact SHA, JSON and PNG output under docs/v3/quality/evidence/issue-519/.

Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver output remain unverified unless directly exercised. Chromium AX, forced-colors emulation and HtmlRenderer are not equivalent to native OS/spoken AT acceptance.

## Release boundary

Historical task branch `v3/issue-519-radio` was merged into `bluent-v3` via PR #682; no further implementation is pending for #519. This remains v3 integration only, not a stable 2.x release. Never merge v3 work into Dev/main, change released 2.x assets, publish NuGet, tag, release or deploy without explicit final approval.

## Post-merge audit (2026-12-23)

- Exact-head PR #682 CI: **61 successes, 3 conditional skips, 0 failures**. The dedicated Radio child-option matrix passed all four browser/render cells: Chrome WebAssembly, Chrome InteractiveServer, Edge WebAssembly and Edge InteractiveServer. The parent RadioGroup Chrome/Edge × WebAssembly/InteractiveServer coverage also passed.
- Current checkout: `RadioRenderSemanticsTests` **3/3**; parent `RadioGroupRenderSemanticsTests` **9/9**; Radio and RadioGroup source contract checkers pass; RadioGroup contract mutation tests **19/19**; Sass build passes.
- No post-merge diff in `Radio.razor(.cs)`, `_radio.scss`, `RadioRenderSemanticsTests.cs` or `Radios.razor`. Parent RadioGroup ownership and native browser radio keyboard behavior remain unchanged.
- The local issue evidence retains Chrome WASM/InteractiveServer reports (32/32 each); hosted CI supplies the Edge matrix. This is not physical pointer testing, native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, human designer sign-off or pixel-diff certification.