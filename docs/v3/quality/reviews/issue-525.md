# ActionCardGroup #525 — AI engineering review

Review date: 2026-12-17
Reviewer: OpenAI coding agent (AI-performed review; not a human approval)
Repository: vrassouli/Bluent
Implementation PR #691: final head `c73cf835ec1ead5ab72225ff9c4561f15e7f9a70`, merge `f3078dc6a0a5c73ba26f8272c7b2f9d6411eb184`
Documentation PR #693: final head `64e367bafd740ebac974658d10824661efa2160a`, merge `856426939ca264f06a29a2106b499039465bf19`
Destination: `bluent-v3` · Issue #525: Closed · Project #5: Done
Implementation source review used task commit `203752f13dba764f91937f31a3586779eb3c64df`; post-rebase task-tree acceptance was rerun before PR #691 merge.
Base used for rebase: 06f0fde2580ddfa9cfce50d19888305c192b06ca

## Scope and decisions

- Verified the actual ActionCardGroup source contract: one direct ChildContent : RenderFragment? parameter, inherited component-base members, and component-owned root div[role="group"].
- Kept the public CLR surface unchanged. No speculative Orientation, Gap, Selection, Density, TabIndex or keyboard-navigation API was introduced.
- Kept ActionCardGroup structural only. Child ActionCards retain their native action, link, disclosure, HeaderAction, callback and keyboard behavior. DOM order remains keyboard order.
- Reviewed the known overflow: clip risk against actual keyboard Tab focus on the first and last child actions in all four published browser/runtime combinations. Both showed the 2px focus-visible outline with 2px offset and the outline extents stayed within the group boundary. No CSS change was needed.
- Added a dedicated showcase and production InteractiveServer probe, focused HtmlRenderer/API tests, canonical v3 reference, Fluent-aligned Penpot contract, public API/asset inventory, M94 migration entry, contributor Skill and retained browser evidence.
- Reconciled with the latest bluent-v3 base. CardPreview #515 retains M93; ActionCardGroup #525 uses M94. Both upstream README entries and this task entry are retained.

## Checks performed

| Check | Result |
|---|---:|
| Focused ActionCardGroup renderer/API tests | 4/4 |
| Full Release solution build | 0 warnings, 0 errors |
| Full Release solution tests | 888/888 |
| Bluent.UI Release build | 0 warnings, 0 errors |
| Demo.Pages Release build | 0 warnings, 0 errors |
| Demo.SSR Release build | 0 warnings, 0 errors |
| Sass build | Passed |
| Docs, Skill and Markdown validators | 0 findings |
| git diff --check | Passed |
| Published Chrome × InteractiveServer | 12/12 |
| Published Edge × InteractiveServer | 12/12 |
| Published Chrome × WebAssembly | 12/12 |
| Published Edge × WebAssembly | 12/12 |
| Browser runtime / console / application network errors | 0 |

The browser matrix includes named role/group structure, child order and native controls, independent HeaderAction callback, Enter disclosure activation, Persian RTL, keyboard focus on first/last child, 320px no-overflow reflow, dark theme, and browser-emulated forced-colors/reduced-motion. JSON reports and PNG captures are retained under docs/v3/quality/evidence/issue-525/.

## Findings and residual limits

- Blocking source/API, renderer, focus and responsive findings: none observed in the checks above.
- Browser forced-colors and reduced-motion were emulated; this is not native Windows Contrast Themes.
- No spoken Narrator/NVDA/VoiceOver result, native assistive-technology certification, formal WCAG certification, pixel-diff sign-off or independent human designer sign-off is claimed.
- Exact-head implementation PR #691 CI completed with **52 successes, 4 conditional skips, 0 failures**. Follow-up documentation PR #693 CI completed with **40 successes, 4 conditional skips, 0 failures**. Both PRs merged into `bluent-v3`; Issue #525 is closed / Project #5 Status is `Done`.
- No merge to Dev, main, stable or 2.x; no NuGet publication, tag or deployment.

This record documents an engineering review performed by the AI agent only.

## Post-merge reconciliation (2026-12-23)

- Implementation PR #691 final head `c73cf835ec1ead5ab72225ff9c4561f15e7f9a70` merged as `f3078dc6a0a5c73ba26f8272c7b2f9d6411eb184`; exact CI **52 success, 4 conditional skips, 0 failures**.
- Documentation PR #693 final head `64e367bafd740ebac974658d10824661efa2160a` merged as `856426939ca264f06a29a2106b499039465bf19`; exact CI **40 success, 4 conditional skips, 0 failures**. Issue #525 closed; Project #5 Status `Done`.
- Current checkout `ActionCardGroupRenderSemanticsTests`: **4/4**; Sass build passes. Historical full Release solution build **0 warnings / 0 errors**; full tests **888/888**.
- No post-merge diff in ActionCardGroup source, CSS, focused renderer tests, demo or Server probe. The original browser evidence remains **48/48** across four published browser/render-mode combinations.
- No native Windows Contrast Themes, spoken AT, human designer sign-off, pixel-diff or WCAG certification is claimed.