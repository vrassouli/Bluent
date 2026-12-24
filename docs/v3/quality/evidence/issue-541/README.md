# Issue #541 — MdiTabToolbarItem evidence

## Scope

Implementation source commit: `aedeff75c14e0f9849a0cc28f68a90f4e0ca9911`.

The existing MDI document toolbar adapter is being independently documented and verified. The implementation preserves the existing public API and uses the shared `ToolbarButton`'s `MenuLabel` for icon-only accessible naming and the More-menu title.

## Design artifact

Owned editable Penpot design: [Bluent v3 Design System — MdiTabToolbarItem · Page 102](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=e930738c-cbbf-8074-8009-1edf254ce230).

- Page: `e930738c-cbbf-8074-8009-1edf254ce230`
- Board 01 — Anatomy/API: `e930738c-cbbf-8074-8009-1edf785cec75`
- Board 02 — Command states/themes/overflow: `e930738c-cbbf-8074-8009-1edf7edc322c`
- Board 03 — Accessibility/RTL/lifecycle: `e930738c-cbbf-8074-8009-1edf88508e9a`

These are editable AI-authored engineering/design proposals, not human designer sign-off or pixel-diff certification.

## Source and test scope

- `src/Bluent.UI.Utilities/MdiTab/MdiTabToolbarItem.razor(.cs)`
- `src/Bluent.UI.Demo.Pages/Pages/Mdi/Doc2.razor.cs`
- `tests/RegexSampleGeneratorTest/MdiTabToolbarItemRenderSemanticsTests.cs`
- `tests/RegexSampleGeneratorTest/MdiTabRenderSemanticsTests.cs`

The focused test command is:

```bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter 'FullyQualifiedName~MdiTabToolbarItemRenderSemanticsTests|FullyQualifiedName~MdiTabRenderSemanticsTests'
```

## Verification log

| Check | Result |
|---|---|
| Focused MDI toolbar + MDI lifecycle HtmlRenderer tests | 11/11 passed |
| Full Release solution build/tests | Build: 0 warnings / 0 errors; tests: 999/999 passed |
| V3 docs / Skill / Markdown / public inventory checks | Docs: 0 findings; Skills: 0 errors; Markdown: 621 files; public inventory: 66/66 |
| Production Chrome InteractiveServer acceptance runner | 16/16 passed; icon-only More label, manager replacement, command activation, 320px no-horizontal-scroll, tab overflow and Escape restore |
| Exact-head hosted CI | PR #713 merged; 48 successful / 6 skipped / 0 failed |

Production browser report: `runtime/chrome-production-interactive-server-report.json`; screenshots: `runtime/chrome-production-mdi-toolbaritem-overflow.png`, `runtime/chrome-production-mdi-toolbaritem-after-escape.png`, `runtime/chrome-production-mdi-desktop.png`, and `runtime/chrome-production-mdi-mobile-320.png`. The runner published `Bluent.UI.Demo.SSR` in Release/Production and exercised `/compatibility/mdi-server` in headless Chrome via CDP. It passed 16/16 assertions with no uncaught JS, console or HTTP errors. The #541 assertion specifically verifies that the icon-only Increase command is rendered as a visible `role=menuitem` titled “Increase Value” in the shared Toolbar More menu. The same run verifies document and command-manager replacement, continued command activation, narrow viewport tab overflow and Escape focus restoration for the MDI tab More menu.

The 320px check covers the MDI tab list and the continued availability of the toolbar More trigger; it does not claim a separate full-width mobile rendering of every command. HtmlRenderer output verifies static semantics; the production browser run covers actual Overflow/Popover behavior. No native OS Contrast Themes or spoken screen-reader result is claimed. RTL/Light/Dark and Edge remain outstanding runtime cells.

## Branch and release boundary

All task work belongs to `v3/issue-541-mdi-tab-toolbar-item`; PR target is `bluent-v3`. No `Dev`/`main`/stable/2.x source, docs, packages, deployment or release is changed by this task.

## 2026-12-24 — Hosted merge closeout

PR #713 is merged into bluent-v3 as 2c2ad004ef3506863b68bcf45e2af1acbf0e0956 from final PR head d5a3ab10d796d8fe189f502d6a296612e7527859. Exact hosted CI: **48 success / 6 skipped / 0 failures**. Issue #541 is closed and Project #5 Status is Done. Earlier “pending after push” language above was a pre-merge checkpoint and is superseded by this closeout. The documented browser limitations (Chrome-only, no RTL/Light/Dark/native contrast/spoken AT) remain unchanged.