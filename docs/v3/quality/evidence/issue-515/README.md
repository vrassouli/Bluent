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
| Chrome/Edge WebAssembly matrix | Partial | Edge and WebAssembly cells not completed in this local session |
| Native contrast / physical touch / spoken AT | Not run | Not claimed |
| Exact-head hosted PR CI | Pending | Required before Review |

The first published-host attempt was invalid because the process used the repository directory as its content root. Re-running the published DLL from `C:\Temp\Bluent-515-publish` fixed static asset resolution; this was a test-host launch correction, not a product-code defect.
