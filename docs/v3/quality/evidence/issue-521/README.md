# WizardStep #521 — quality evidence

> Task branch `v3/issue-521-wizard-step` · target `bluent-v3` · [PR #684](https://github.com/vrassouli/Bluent/pull/684) · reviewed commit `5f8be44e0896bad247ff1a64d8707b44aaa5c263` · unreleased v3 development work.

## Scope

Independently document, design and verify the `WizardStep` child panel while preserving the parent `Wizard` ownership and the five existing direct parameters. No 2.x source/package/docs or stable branch changes are in scope.

## Delegated review

See the retained [AI design/engineering/accessibility review](../../reviews/issue-521.md), including findings, remediation, criteria and remaining limitations.

## Design provenance

- Penpot file: `Bluent v3 Design System` (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`).
- Page 89: `051a1ecc-751a-80d6-8009-16cbed2a5118`.
- Editable #521 board: `9496bca2-43d8-8054-8009-1ad68e97c17a`.
- Status: DRAFT until source/demo parity review. No independent human designer signature or pixel-diff certification is implied.

## Acceptance checklist

- [x] Exact five direct parameters and inherited public surface preserved; no new public parameter/type/dependency.
- [x] Stable named group panel, valid `aria-labelledby`, programmatic focus target and inactive hidden behavior verified.
- [x] Eager/deferred child fragment lifecycle, title/index registration and disposal cleanup covered by focused tests/source.
- [x] Consumer-owned validation/loading/error/retry boundaries documented; runnable parent-owned validation gate demonstrated.
- [x] LTR/RTL, Persian fa-IR content, narrow reflow, browser focus and page-level horizontal overflow checked in Chrome.
- [x] Reduced-motion and browser forced-colors CSS behavior checked in InteractiveServer Chrome runtime.
- [x] Dedicated WizardStep tests and existing Wizard regression suite pass (20/20).
- [x] Demo builds and both InteractiveServer / InteractiveWebAssembly routes have successful browser evidence.
- [x] Canonical docs, API/asset inventory, migration row, task Skill and evidence index added.
- [x] Delegated AI source/design/accessibility review recorded; the board remains DRAFT pending human designer sign-off / pixel-diff certification.
- [ ] Exact-head GitHub Actions pass after PR creation.
- [ ] Native Windows Contrast Themes and spoken screen-reader acceptance.

## Verification log

**2026-12-16 · local verification**

- `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~WizardRenderSemanticsTests` — **20/20 passed**.
- `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` — **0 warnings / 0 errors**.
- `dotnet test Bluent.sln --configuration Release --no-build` — **841/841 passed**.
- Release builds for Bluent.UI, Demo.Pages, Demo.Interactive.Client and Demo.SSR — each **0 warnings / 0 errors**.
- `python scripts/quality/check_v3_docs_contract.py` — 0 findings; `check_v3_skill_contract.py` — 0 errors; `check_markdown_links.py` — passed across 518 Markdown files; `audit_v3_public_inventory.py --check` — 0 findings; `git diff --check` — clean at final source verification.
- Chrome `159.0.8154.59`, `InteractiveServer` route `/compatibility/wizardstep-521-server` — **18/18**. SignalR WebSocket connected. Verified four stable panels; resolved `aria-labelledby`; inherited id/class/style/data attributes; inactive hidden panels; consumer-owned validation gate; deferred mount/unmount; Persian `fa-IR` RTL; focus target; reduced-motion disables panel entrance animation; forced-colors uses parent system Highlight tokens; no horizontal overflow at 320px.
- Chrome `159.0.8154.59`, `InteractiveWebAssembly` route `/compatibility/wizardstep-521-wasm` — **16/16** in the last successful recorded run. Verified shared child semantics, attributes, validation gate, deferred lifecycle, focus, RTL and 320px overflow. A later repeat with the expanded CSS checks was interrupted by the local browser process closing before the first transition; the existing successful 16/16 report and screenshots remain unchanged. The extra reduced-motion/forced-colors assertions are therefore only claimed for InteractiveServer, not WASM.
- Combined retained browser evidence: **34/34** successful assertions (Server 18/18 + WASM 16/16). Retained captures: `chrome-server-desktop.png`, `chrome-server-mobile-320.png`, `chrome-server-runtime.json`, `chrome-wasm-desktop.png`, `chrome-wasm-mobile-320.png`, and `chrome-wasm-runtime.json` in this folder.

HtmlRenderer/build/browser evidence does not establish native Windows Contrast Themes, spoken screen-reader acceptance, independent human design sign-off, pixel-diff certification, or a full accessibility conformance claim. The Penpot board remains an editable engineering proposal in DRAFT. Hosted exact-head CI remains outstanding until a PR exists.
