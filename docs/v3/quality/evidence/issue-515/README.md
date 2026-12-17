# Issue #515 — CardPreview evidence

## Scope

Independent documentation, design, runnable demo and verification for the existing CardPreview composition component. Work is isolated to `v3/issue-515-cardpreview`, targeting `bluent-v3`.

## Design provenance

- Penpot file: Bluent v3 Design System (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`).
- Page 114: `9496bca2-43d8-8054-8009-1b383265fd75`.
- Board: `9496bca2-43d8-8054-8009-1b38566a3f86`.
- Status: editable engineering proposal reviewed for source/API parity. No independent human design sign-off or pixel-diff certification is claimed.

## Source-derived contract

- Two direct parameters: nullable ChildContent and Logo.
- Plain `div.card-preview`; ChildContent precedes optional `div.logo`.
- Parent Card owns chrome, size, appearance, orientation, interaction, focus and keyboard semantics.
- Preview media is constrained and clipped within its viewport; no default aspect ratio or object-fit is imposed.
- Historical #411 is parent Card-scoped, not an independent Preview semantics defect.

## Verification ledger

| Gate | Result | Notes |
|---|---|---|
| Focused HtmlRenderer/reflection | Pass — 12/12 | API, optional slots, attribute forwarding, parent semantics and variant ownership |
| Bluent.UI / Demo.Pages / Demo.SSR Release builds | Pass | Included in full solution Release build with warnings as errors |
| Full Release solution build | Pass | 0 warnings, 0 errors |
| Full solution tests | Pass — 869/869 | `dotnet test Bluent.sln -c Release --no-build` |
| Sass build | Pass | Existing upstream Sass/Bootstrap deprecation warnings only |
| Docs / Skill / Markdown | Pass | Docs: 0 findings; Skills: 7 reviewed files, 0 errors; 538 Markdown files checked |
| Production InteractiveServer — Chrome | Pass | Published app launched with publish directory as content root; dedicated probe and showcase routes loaded |
| Production static assets | Pass | Component CSS 200 / 210,211 bytes; app scoped CSS 200 / 250 bytes; computed Segoe UI styles confirmed |
| Responsive / RTL spot check | Pass | Chrome viewport 320 × 800; Persian RTL section present and rendered |
| Browser diagnostics | Pass | No console errors or page exceptions in the checked Chrome session |
| WebKit / macOS / production InteractiveServer D2-D5 | Pass | 35 assertions passed, 0 errors; job 154078273799 on run 49905269944; retained trace/screenshots/server diagnostics artifact linked below |
| Hosted Chrome/Edge browser matrix | Pass | Exact-head PR CI: Chrome and Edge, Server and WebAssembly cells passed; local-only coverage remains narrower than hosted coverage |
| Native contrast / physical touch / spoken AT | Not run | Not claimed |
| Exact-head hosted PR CI | Pass | All required PR checks passed on `888b41fb461a7ec2d30d4923d8126f7e8245eb94`; see PR check links below |

The first published-host attempt was invalid because the process used the repository directory as its content root. Re-running the published DLL from `C:\Temp\Bluent-515-publish` fixed static asset resolution; this was a test-host launch correction, not a product-code defect.


## Exact-head hosted CI evidence

- PR: [#690](https://github.com/vrassouli/Bluent/pull/690), reviewed head `888b41fb461a7ec2d30d4923d8126f7e8245eb94`.
- The required exact-head PR checks all passed, including [Chrome/Edge browser compatibility matrix](https://github.com/vrassouli/Bluent/actions/runs/49905269708), [WebKit / macOS / InteractiveServer D2-D5](https://github.com/vrassouli/Bluent/actions/runs/49905269944), [baseline quality](https://github.com/vrassouli/Bluent/actions/runs/49905269744), [Component Lab](https://github.com/vrassouli/Bluent/actions/runs/49905269671), [interaction source](https://github.com/vrassouli/Bluent/actions/runs/49905269651), [Firefox portal](https://github.com/vrassouli/Bluent/actions/runs/49905269683), [local package boundary](https://github.com/vrassouli/Bluent/actions/runs/49905269682), [token contract](https://github.com/vrassouli/Bluent/actions/runs/49905269729), [Skill routing](https://github.com/vrassouli/Bluent/actions/runs/49905269721), and [documentation contract](https://github.com/vrassouli/Bluent/actions/runs/49905269637).
- WebKit result: **35 passed, 0 errors** against the production-published InteractiveServer host on macOS. The workflow run is attempt 3; earlier orchestration attempts were cancelled before the probe step. [Retained WebKit artifact](https://github.com/vrassouli/Bluent/actions/runs/49905269944/artifacts/17083739254) (trace, screenshots and server diagnostics).
- The WebKit D2-D5 probe validates shared Popover/Dialog/portal ownership, theme and RTL context, focus and route teardown behavior. It is shared platform evidence, not a CardPreview-specific visual parity test.
- CI browser emulation and Chromium/WebKit accessibility inspection do not establish native operating-system contrast acceptance, physical-device touch acceptance, spoken screen-reader acceptance, pixel-diff certification or WCAG certification. These remain unclaimed.
