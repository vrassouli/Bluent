# Bluent v3 DataPager — task Skill (#476)

> **Status:** implementation in progress on `v3/issue-476-datapager`; unreleased. The existing [2.x DataPager reference](../../../docs/components/data-pager.md) remains authoritative for released consumers. Do not use this task Skill as evidence of a released v3 package/API.

## Source of truth

1. [Canonical v3 DataPager reference](../../../docs/v3/components/data-pager.md) — exact public parameters, behavior, localization and ownership.
2. [Design/API contract](../../../docs/v3/design/DATAPAGER-DESIGN-AND-API-CONTRACT.md) — editable Figma boards, decisions and parity criteria.
3. [Issue #476](https://github.com/vrassouli/Bluent/issues/476) — scope and acceptance.
4. [Issue evidence](../../../docs/v3/quality/evidence/issue-476/README.md) — reviewed checkpoints and explicit evidence limits.
5. Figma fallback file **Bluent v3 Design System**, file `JfxkDgSbNr8W0ppUZPQPHc`, page `0:1`; editable boards [anatomy/API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=491-204), [states/responsive](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=491-312), and [accessibility/ownership](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=491-447). Penpot's supplied workspace URL opened its login page; Figma is the documented fallback. These boards are AI-authored/reviewed proposals, not a human designer sign-off or pixel-diff certificate.

## Branch and ownership boundaries

- Work only on `v3/issue-476-datapager`, created from `bluent-v3`; the PR base is `bluent-v3` only.
- Never merge to `Dev`, `main`, stable/2.x, publish NuGet, or deploy from this task.
- Preserve the 18 direct public parameters and their existing types/defaults. Consult the canonical reference instead of adding an imagined page-size, total-records, fetch, loading, empty/error or virtualization parameter.
- DataPager owns the bounded page-number window and navigation controls. The consuming page/DataGrid owns querying, data acquisition, page size, cancellation, refresh, counts and result-state presentation.

## Public and behavioral contract

Direct parameters: `ButtonShape`, `ShowFirstPage`, `ShowPreviousPage`, `ShowNextPage`, `ShowLastPage`, `FirstPageText`, `PreviousPageText`, `NextPageText`, `LastPageText`, `NextButtonIcon`, `PreviousButtonIcon`, `FirstButtonIcon`, `LastButtonIcon`, `PageCount`, `Page`, `PageChanged`, `MaxPageButtons`, `PageQueryParameter`.

- Empty/whitespace `PageQueryParameter` selects callback mode. With `PageChanged`, the parent owns `Page`; await the callback and do not mutate the parameter. Without a callback, local navigation state is allowed while `Page` remains input-only.
- A non-empty `PageQueryParameter` selects URL mode. Use that exact query key, preserve unrelated/repeated pairs and fragments, keep native anchors for active navigation, and do not invoke `PageChanged`.
- In URL mode, a disabled first/previous/next/last boundary must remain a native disabled button (not an anchor without a usable href). The shared Button implementation enforces this when `disabled` is present.
- Non-positive `PageCount` renders no navigation landmark. Positive page counts normalize the current page into `1..PageCount` without changing the parent parameter.
- `MaxPageButtons` is clamped to `1..100`; compute using wide arithmetic so `int.MaxValue` page counts cannot overflow. Backfill the visible window at either end.
- The root is a named native `nav`; preserve consumer `aria-label` / `aria-labelledby`. Exactly one page control has `aria-current="page"`. Icon-only boundary buttons receive localized names; visible text is retained.
- Use existing Button/ButtonGroup behavior, native keyboard activation and focus, visible shared focus styles, wrapping layout, logical RTL composition and mirrored directional icons. Do not add a roving-tabindex/arrow-key model.
- Embedded localizer resources cover English and `fa-IR`; keep them embedded in `Bluent.UI` and verify through the actual resource manager as well as renderer doubles.

## Verification commands

```sh
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~DataPagerRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj -c Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/generate_v3_component_lab_queue.py --check
python scripts/quality/check_v3_component_lab.py
```

Run the full Release solution build and tests, then local Chrome/Edge × WebAssembly/production-published InteractiveServer checks on the same source head. Record deep-link/history, keyboard, RTL/LTR, 320/390/768/1440px, theme, browser forced-colors emulation, JS/console diagnostics and cleanup. Browser media emulation is not native Windows Contrast Themes. Do not claim screen-reader speech, native OS high contrast, or WCAG certification without actually running those environments.

## Acceptance rule

The focused HtmlRenderer suite (20/20 at the initial implementation checkpoint) and library/demo builds are useful local evidence only. The task is not accepted until the full solution suite/build, real four-cell browser/runtime matrix, exact-head hosted CI, Figma-to-code parity review, public API/docs/Skill/migration checks, AI technical/accessibility acceptance and an open PR with evidence are complete. Never count #476 as a 19th shared #421 representative pilot; keep `taskEvidence` separate from the shared 18-pilot/16-browser-specimen counters.
