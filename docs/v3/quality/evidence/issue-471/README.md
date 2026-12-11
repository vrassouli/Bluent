# Issue #471 — MessageBar evidence log

## Task identity and boundaries

- Issue: https://github.com/vrassouli/Bluent/issues/471
- Branch: v3/issue-471-messagebar
- Base: bluent-v3
- GitHub Project #5 Status: In progress.
- No changes are made to Dev/main/stable/2.x. No package, release or production deployment is authorized.

## Design

- Penpot was not connected; the approved Figma fallback was used in the owned Bluent v3 Design System file.
- Figma file: https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc
- Existing page 0:1, “00 · Foundation research (#417)”, used because the Starter plan limits pages to three.
- Component Set 348:426; 20 Intent × Theme × Layout variants.
- Boards: 348:192 (anatomy/API), 348:290 (variants/responsive), 348:358 (accessibility/behavior).
- Saved version: 2431735592738469509.
- The initial component grid and anatomy board were visually inspected. This is a technical proposal, not independent human design approval or pixel-diff certification.

## Local validation

| Command | Result |
| --- | --- |
| npm ci --prefix src/Bluent.UI --no-audit --no-fund | Completed |
| npm run build:scss --prefix src/Bluent.UI | Passed; upstream Sass/Bootstrap deprecation warnings only |
| dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~MessageBarRenderSemanticsTests | **9/9 passed** |
| dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror | **0 warnings / 0 errors** |
| dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror | **0 warnings / 0 errors** |
| dotnet test Bluent.sln --configuration Release --no-build --no-restore | **553/553 passed, 0 failed, 0 skipped** |
| dotnet pack src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror | Passed; Bluent.UI.1.0.0.nupkg inspected (54 entries, README, assembly, static web assets; bundled CSS contains bui-message-bar). Not published. |
| dotnet restore Bluent.sln; dotnet build Bluent.sln --configuration Release --no-restore -warnaserror | **0 warnings / 0 errors**. Restore refreshed stale local assets to the existing Bluent.UI.Demo.SSR project reference 10.0.16; no source dependency change or NU1903 suppression was required. |

## InteractiveServer browser evidence

The actual shared MessageBars showcase was rendered by a temporary QA-only probe route at /compatibility/message-bars-server, using the real MessageBars.razor page and InteractiveServer render mode.

Verified in the dedicated Chrome browser:
- The five intent types render with their intended role: Default/Information/Success are status; Warning/Danger are alert.
- Hide message removes the controlled success message, and Show message reopens it.
- The named close button (Dismiss saved message) dismisses the controlled message.
- OnDismiss invokes the parent callback, which changes the parent Dismissed value and removes the message; the parent confirmation appears.
- At viewport **390 × 844**, the page's visible elements stayed within the viewport bounds (zero horizontal overflow offenders); multiline Warning and Danger messages wrapped.

The ordinary WebAssembly demo expects deployment base path /Bluent/; opening it at the root path in the local test host produces unrelated _framework/service-worker path failures. That failed root-path attempt is not treated as component evidence. Edge-specific browser execution, a full keyboard/focus-restoration matrix and browser forced-colors review remain pending.

Browser diagnostics after reload contained one 404 for an unidentified host resource; no blanket “zero console errors” claim is made. The SSR probe is a temporary QA route, not a consumer navigation item.

## Functional renderer coverage

The focused MessageBar tests exercise:
- Default polite live-region semantics and decorative icon ownership.
- Warning/Danger assertive role vs Default/Information/Success polite role.
- Actions and dismiss control outside the live region.
- Caller-provided accessible close-button name.
- External Dismissed transitions in both directions.
- Local dismissal stability when the parent re-renders the same input.
- Existing OnDismiss override precedence and DismissedChanged behavior.

HtmlRenderer is not browser, keyboard, layout, native OS contrast or spoken screen-reader evidence.

## Remaining acceptance evidence

- Edge-specific browser execution and cross-browser parity.
- RTL browser verification: Chrome InteractiveServer with inherited dir=rtl at 320 × 780; all status/alert regions retained correct roles and visible content stayed within the viewport (zero horizontal overflow offenders).
- Keyboard Tab/Shift+Tab and post-dismiss focus verification using a real browser focus assertion.
- Light/Dark and browser forced-colors review.
- Native Windows Contrast Themes, if available.
- Spoken Narrator/NVDA/VoiceOver evidence, if available.
- Final Figma-to-source parity review and acceptance decision.
- Exact-head GitHub Actions workflows and PR review/acceptance.

Never mark the issue Review/Done or claim 100% coverage until the remaining evidence and required PR review/merge gates are complete.
