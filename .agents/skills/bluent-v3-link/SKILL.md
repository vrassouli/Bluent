# Bluent v3 Link — merged implementation reference

PR #561 is merged into bluent-v3; Issue #431 is closed and Project #5 is Done. This Skill covers the integrated, unreleased Link API; Penpot page 50 and both boards are AI REVIEWED · V3 PROPOSAL after delegated review on 2026-12-21. This is not human designer sign-off or proof that the Link stylesheet has adopted the merged #418 opt-in aliases; Link still uses its existing Fluent variables pending any separate #424 consumer migration. Native contrast/spoken AT are not claimed.

## Retrieval order

1. Canonical reference: ../../../docs/v3/components/link.md
2. Issue #431 for approved behavior and current acceptance status.
3. Link source, SCSS and tests: ../../../src/Bluent.UI/Components/LinkComponent/Link.cs, ../../../src/Bluent.UI/Styles/Components/_link.scss, ../../../tests/RegexSampleGeneratorTest/LinkRenderSemanticsTests.cs.
4. Showcase /components/links and Component Lab /component-lab.
5. Owned Penpot behavior and state/theme/layout boards linked from the canonical reference.

## Contract

- Preserve required Text, nullable Href, Appearance (Default/Subtle) and OnClick. Do not add a public Disabled parameter.
- Non-blank Href is native navigation. Null/empty/whitespace Href is native button type=button action fallback.
- Enabled anchor navigation is never cancelled by OnClick.
- Disabled navigation has no href, role=link, aria-disabled=true, tabindex=0 and accessible name from Text. No activation path invokes OnClick.
- Disabled action is a native disabled button.
- Link-owned destination/type/click/disabled and disabled ARIA/focus semantics override case-insensitive conflicts. Preserve unrelated attributes and inherited Id/Class/Style.
- Keep focus-visible ring and forced-colors Highlight. Keep the merged #418 aliases within their explicit opt-in scope; do not silently migrate Link or turn them into default/global consumption.

## Regression commands

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --filter FullyQualifiedName~LinkRenderSemanticsTests
npx --yes sass@1.93.2 --no-source-map src/Bluent.UI/Styles/Components/components.scss src/Bluent.UI/Styles/Components/components.css
dotnet build Bluent.sln --configuration Release -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
~~~

Before claiming browser completion, run the demo in Chrome and Edge for WebAssembly and published InteractiveServer. Test pointer/Enter/Space, Tab order, callback counts, target/rel, computed focus styles, light/dark, RTL and mobile. Keep native OS contrast and spoken screen-reader evidence separate from browser forced-colors emulation and AX inspection.

## Version routing

Use the existing 2.x consumer Skill and docs/components/link.md for released consumers. This Skill routes only experimental v3 work; do not describe the task branch or Penpot draft as a stable API or NuGet release.
