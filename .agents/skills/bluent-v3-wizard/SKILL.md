# Bluent v3 Wizard — Issue #479 task Skill

> **Completed and merged into `bluent-v3` on 2026-12-13 via PR #638** (squash merge `84deafbd20095aa22c906c8b9f3ad176c7c85761`). Issue #479 is closed and Project #5 Status is Done. This is still an unreleased v3 API; the 2.x consumer reference remains authoritative for released packages.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/479
- Merged PR: https://github.com/vrassouli/Bluent/pull/638 (target `bluent-v3`; source implementation commit `d4dfa834e468d1f12cadfe0ae32b0d3d3d2f1bfb`; reviewed code commit `a8a7af6b0b97aa9ee8ef2bff7ae8fbcef09b24b5`; final PR head `5e2fd39a8b6cd277f98d4d73a8edbb86ed05af61`; squash merge `84deafbd20095aa22c906c8b9f3ad176c7c85761`). Hosted exact-head matrix completed: 64/65 SUCCESS, 1 intentionally SKIPPED (DataPager), zero failures or unfinished checks.
- Canonical reference: `docs/v3/components/wizard.md`
- Design/API contract: `docs/v3/design/WIZARD-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/WIZARD-API-ASSET-INVENTORY.md`
- Migration M67: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`
- Evidence: `docs/v3/quality/evidence/issue-479/README.md`
- Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 89 `051a1ecc-751a-80d6-8009-16cbed2a5118`, boards `051a1ecc-751a-80d6-8009-16cbed5883ca`, `051a1ecc-751a-80d6-8009-16cbef73fedf`, `051a1ecc-751a-80d6-8009-16cbf25a53ac`.
- Source `src/Bluent.UI/Components/WizardComponent/`; styles `_wizard.scss`; shared demo `/components/wizards`; fixtures `/compatibility/wizards-server` and `/compatibility/wizards-wasm`; focused tests `WizardRenderSemanticsTests.cs`; browser runner `scripts/quality/probe_v3_wizard.mjs`.

## Rules

- Preserve the exact existing Wizard and WizardStep direct parameter surfaces. The inherited public surface includes `AdditionalAttributes`, `Class`, `Style`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`, computed `Id`, `GetClasses()`, `SetStateHasChanged()` and `DisposeAsync()`; the source inventory records declarations/defaults.
- CurrentStep is zero-based. With CurrentStepChanged it is parent-owned and callback requests are awaited; otherwise the component tracks local navigation.
- Await OnNext/OnPrevious before requesting transition. Exceptions prevent transition. OnDone runs only on final step with SubmitWhenDone=false; true changes final control to submit and does not call OnDone. Cancel calls OnCancel only.
- AllowNext/AllowPrevious gate built-in buttons, not validation nor direct title navigation.
- DeferredLoading keeps a stable panel shell but unmounts inactive child content; child-local state can be lost/recreated. Keep durable state in parent/model.
- Progress is ordered list, not tabs/menu/tree. Only current item has aria-current=step. Optional native title buttons; stable hidden named group panels; focus panel after successful change. No arrow-key capture, roving tabindex or focus trap.
- Dynamic step index updates and removal reindex siblings. Removing current chooses a valid surviving step and focuses replacement.
- Orientation v3 visual meaning: horizontal progress above, vertical rail at inline-start; vertical reflows above panel at 640px. This is a documented visual migration change.
- Use logical CSS, shared tokens, visible focus, RTL, responsive wrapping at natural word boundaries, stretched compact mobile progress layout, reduced motion and forced-colors system values. At 390px and 320px, the compact row must keep Configure/Verify/Complete one-line and unclipped; do not use `overflow-wrap:anywhere` to split words. No JS asset/global token. Visually hidden progress labels use a self-contained `.bui-wizard-visually-hidden` utility rather than depending on Bootstrap.

## Verification

```bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~WizardRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Interactive.Client/Bluent.UI.Demo.Interactive.Client.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
node scripts/quality/probe_v3_wizard.mjs http://127.0.0.1:5197
WIZARD_ROUTE=/compatibility/wizards-wasm WIZARD_RUNTIME_MODE='Production InteractiveWebAssembly' WIZARD_EVIDENCE_PREFIX=chrome-webassembly node scripts/quality/probe_v3_wizard.mjs http://127.0.0.1:5197
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
```

Retained local Production Chrome probes: `chrome-interactiveserver.json` (32/32, SignalR 101) and `chrome-webassembly.json` (32/32); both include full AX tree snapshots and desktop/mobile screenshots. The added responsive assertions require one-line, non-clipped progress titles and no horizontal page overflow at both 390px and 320px. `WizardsServerProbe.razor` uses the actual shared four-step demo; `WizardsWebAssemblyProbe.razor` uses the real component in a minimal client fixture because the client assembly does not reference the shared Demo.Pages assembly. Focused tests pass 16/16, including an explicit public-disposal-surface regression assertion; full solution Release build passes with 0 warnings/errors and the full solution test suite passes 648/648. HtmlRenderer / Chromium emulation is not native contrast or spoken screen-reader evidence. Edge is unavailable on this MacBook; native contrast and spoken AT remain separate. Never claim human design approval, native OS contrast or spoken AT without direct evidence. No merge to Dev/main/stable or 2.x package/release/deployment.


## Completion and acceptance record

- Issue #479: CLOSED (completed) on 2026-12-13; GitHub Project #5 Status: Done.
- PR #638: squash-merged into `bluent-v3` at `84deafbd20095aa22c906c8b9f3ad176c7c85761`; the task branch `v3/issue-479-wizard` was deleted after merge.
- Local validation: focused Wizard renderer tests 16/16; full Release solution tests 648/648; full Release build 0 warnings/errors; compiled CLR inventory no drift (140 types / 8 shared bases); JS/SCSS, docs, Skill, public inventory, Markdown-link and whitespace checks passed.
- Local Production Chrome: InteractiveServer 32/32 (SignalR WebSocket 101) and InteractiveWebAssembly 32/32. Hosted exact-head CI: 64/65 successful, 1 intentional DataPager skip, 0 failures, 0 unfinished.
- Delegated AI review is recorded in PR #638 and `docs/v3/quality/evidence/issue-479/AI-REVIEW.md`; this is not a human designer signature or independent human approval.
- Evidence limits: native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver were not tested; forced-colors was browser-emulated.
- The implementation remains unreleased pending the separate Bluent v3 release decision. No stable/Dev/main/2.x change, package publication or deployment was made.
