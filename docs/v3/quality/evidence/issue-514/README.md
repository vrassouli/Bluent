# Issue #514 — CardFooter evidence log

## Scope and implementation

- Component: Bluent.UI.Components.CardFooter.
- Direct parameter preserved: ChildContent: RenderFragment? only.
- Component implementation / production CSS / JS / localization / package dependencies: unchanged. The task makes the existing presentational contract independently discoverable and verifiable.
- Demo: /components/card-footers (InteractiveAuto); production Server probe /compatibility/card-footer-server.
- Focused tests: CardFooterRenderTests.cs (7/7).
- Owned Penpot: Bluent v3 Design System, page 111, four editable engineering boards. See the design/API contract for page and node IDs.

## Acceptance evidence

| Area | Command / artifact | Result |
| --- | --- | --- |
| Focused API / HtmlRenderer tests | CardFooterRenderTests | 7/7 passed |
| Demo Pages Release build | dotnet build src/Bluent.UI.Demo.Pages/... -c Release --no-restore -warnaserror | Passed, 0 warnings / 0 errors |
| Production SSR Release build | dotnet build src/Bluent.UI.Demo.SSR/... -c Release --no-restore -warnaserror | Passed, 0 warnings / 0 errors |
| Full solution Release build | dotnet build Bluent.sln -c Release --no-restore -warnaserror | Passed, 0 warnings / 0 errors |
| Full solution tests | dotnet test Bluent.sln -c Release --no-build --no-restore | 844/844 passed; 0 skipped |
| v3 docs contract | scripts/quality/check_v3_docs_contract.py | PASS, 0 findings |
| v3 Skill contract | scripts/quality/check_v3_skill_contract.py | PASS, 0 errors |
| Markdown links | scripts/quality/check_markdown_links.py | 519 files checked |
| git diff whitespace | git diff --check | PASS |
| Chrome / WebAssembly | issue-514-Chrome-WebAssembly | 19/19 passed |
| Chrome / production InteractiveServer | issue-514-Chrome-InteractiveServer | 19/19 passed |
| Edge / WebAssembly | issue-514-Edge-WebAssembly | 19/19 passed |
| Edge / production InteractiveServer | issue-514-Edge-InteractiveServer | 19/19 passed |
| Browser screenshots | 3 PNG per browser/render-mode combination | 12 PNG captures retained |
| Hosted exact-head PR CI | PR #514 task branch | Pending |

Each browser report checks the component's wrapper and semantic boundary, parent Card group semantics, live action callbacks via browser mouse events and browser-emulated touch, keyboard Tab and Enter, empty content, parent variants, Persian RTL layout and source order, 320px page overflow, action wrapping, browser runtime errors and failed network responses.

## Review decisions and limits

- CardFooter is a plain wrapper, not an independent action widget. The parent Card owns surface and root semantics; child controls own their own behavior.
- Static/composite Card is the allowed composition mode for independently operable footer actions.
- RTL changes visual inline placement only. DOM/source order remains Tab order.
- The four browser runs are Chromium CDP browser checks. The touch assertion is browser-emulated; it does not certify physical touch hardware. These runs do not certify native Windows Contrast Themes or spoken Narrator/NVDA/VoiceOver behavior.
- The Penpot page and boards are editable AI-authored engineering proposals. No independent human designer sign-off or pixel-diff certification is claimed.
- NuGet publication, stable Dev/main merge, tagging and deployment are outside this v3 task.
