# ToolbarButton #522 — post-merge AI technical/design review

**Review date:** 2026-12-23
**Review type:** delegated AI technical, API, design and accessibility review
**Integration:** PR #686 merged to `bluent-v3`
**Final PR head:** `88ce99fb6b9a445e0407b6b3a66505f89b25e077`
**Merge commit:** `0d34d5e706f10a6a0121f5d245b5438385d33298`
**Issue / Project #5:** #522 closed / `Done`
**Exact-head hosted CI:** 62 success, 4 conditional skips, 0 failures.

## Scope and ownership

ToolbarButton is one command, native link, toggle or dropdown trigger inside the parent Toolbar. It composes the shared Button for the primary action and MenuItem when responsive Overflow relocates it. Toolbar owns roving focus, arrow/Home/End navigation, orientation and RTL; Overflow owns responsive measurement/relocation; Popover/MenuList own popup and menu traversal. ToolbarButton does not introduce a competing keyboard manager or menu role.

## Public API and compatibility

- The only additive direct component parameter is `Size : ButtonSize`, default `Medium`; it is forwarded to the primary Button only.
- Existing parameters and `ToolbarButtonAppearance` (`Default`, `Primary`, `Subtle`) remain unchanged. The Overflow MenuItem retains menu-owned row sizing/semantics.
- No new stylesheet family, private token, JavaScript module, package, icon asset or dependency was introduced by #522.
- The canonical compiled snapshot records 140 component types, 861 declared component properties, 204 methods, 8 shared public bases, 23 shared-base properties, 139 constructors and 13 CLR events. The size addition is protected by an exact signature regression.

## Verification evidence

- Focused `ToolbarRenderSemanticsTests`: **14/14** in the current checkout.
- Historical Release solution build: **13 projects, 0 warnings / 0 errors**; full solution tests **853/853**, 0 failed / 0 skipped.
- Exact-head PR #686 CI: **62 successes, 4 conditional skips, 0 failures**.
- Compiled CLR regression: **31/31**; Issue #418 additive API ledger: **8/8**; docs/Skill contracts and 528-file Markdown link validation passed; public API inventory passed.
- Sass build passed; existing legacy Sass import/function deprecation warnings remain.
- Browser matrix: **112/112** across Chrome/Edge × WebAssembly/production InteractiveServer. WASM 27/27 each; Server 29/29 each. All appearances and actual heights (24px Small / 32px Medium / 40px Large) verified. Both Server runs established SignalR WebSocket 101 and invoked the Save callback to update live status. QA runner cleanup: 11 owned / 0 remaining.
- Owned Penpot Page 112 anatomy/API, appearance/size/state, and accessibility/keyboard/RTL/responsive/theme boards were exported and inspected. This is an editable engineering proposal with delegated AI review, not human design sign-off or pixel-diff certification.

## Post-merge attribution

`ToolbarButton.cs` and `ToolbarRenderSemanticsTests.cs` have no post-merge diff. Later related changes are distinct work: PR #697 / Issue #528 adds shared `.bui-toolbar-button` focus-visible, dark-theme, forced-colors and reduced-motion styling; PR #687 changes demo size examples to interactive controls; PR #703 / Issue #529 adds ToolbarDivider demo material; PR #743 / Issue #421 adds component route/showcase coverage. None changes the `Size` API contract from #522.

## Residual limitations

No spoken Narrator/NVDA/VoiceOver acceptance, native Windows Contrast Themes, physical touch testing, independent human designer sign-off, pixel-diff certification or WCAG certification is claimed. Existing 2.x assets/docs/packages and stable `Dev`/`main` remain untouched; no NuGet release/deployment is authorized.

**Disposition:** M92 is audited and integrated. This closes only M92's contribution to Issue #424; PR #745 remains Draft.