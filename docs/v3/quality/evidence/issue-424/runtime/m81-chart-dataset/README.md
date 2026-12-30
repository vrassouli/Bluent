# Issue #424 — M81 Chart Dataset current-source evidence

This folder retains a fresh revalidation of the existing M81 / Issue #509 child on the current Issue #424 source tree. It does not rewrite the historical #509 acceptance snapshots.

- Task branch: `v3/issue-424-migration-path`
- Task documentation head at capture: `25c2221e70e4fcf32cf6e505d22723275b7bbbc5`
- Last product-code-bearing baseline: `b88f254d8caba3f6cafa7e7426d411a2ffc9d66a`
- Browser: Microsoft Edge headless CDP; Debug Blazor WebAssembly host at `/components/charts`
- Result: **7/7**, zero JavaScript runtime exceptions. The JSON report records all assertions; PNG is captured at 320px.
- Full Release suite on the current tree: **1108/1108**. Full Release build: **0 warnings / 0 errors**. Focused Dataset + parent Chart composition tests: **14/14**.
- `Bluent.UI.Charts` and `Bluent.UI.Demo.Pages` Release builds: each 0 warnings / 0 errors. TypeScript/Vite build passed; `npm audit` found zero vulnerabilities.
- Integration reference: PR #674 merged as `2d301902ce10d0020589700a09dfc692c8f0c009`; completion Skill follow-up PR #675 merged as `c315fa9f83ae0bfdc7a01317d1c1336e0fda5592`. Issue #509 closed; Project #5 Status Done.

The source `Dataset.cs` has no post-merge diff. Later parent `Chart.cs` edits belong to #535/#530 and are tested by the current full suite; they are not attributed to M81. No production InteractiveServer Dataset matrix, native OS contrast, spoken AT, physical device, independent human designer sign-off or exhaustive pixel-diff is claimed.

See `m81-evidence-manifest.json` for the structured run summary.