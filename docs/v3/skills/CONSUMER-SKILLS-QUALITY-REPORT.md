# Bluent 3 Consumer Skills — Quality and Evidence Report

**Skill bundle:** `1.0.0`
**Bluent baseline:** immutable tag `v3.0.0` (`1886403f11e4c547d9b394b0d269e743c15f3dd5`)
**Status:** deterministic quality gates pass; independent AI-agent evaluation and Penpot export review remain pending.

## Source and API evidence

- The route ledger contains 141 compiled source records across 67 retrieval families.
- Exactly 107 entries are public consumer components: 103 have dedicated routes and direct API verification; four are owner-composed consumer contexts.
- The 107 component entries in the manifest exactly match the route ledger public-candidate set. There are no missing, partial, embedded-only or unresolved consumer routes.
- The other 34 compiled entries have explicit non-standalone dispositions: 13 host/runtime infrastructure, 18 internal-path/render helpers, two owner-composed internal children and one abstract base.
- Eight shared base contracts, one framework base contract, 65 enums, 12 consumer services and 21 public data types are cataloged.
- The 107 components are documented across 101 component-reference files. The bundle contains 17 application/composition pattern references, five service-reference files and seven foundation-reference files.
- Static validator result: **0 errors, 0 warnings**. The validator checks manifest/schema consistency, route mapping, reference completeness, links, metadata and compiled-contract names/types.

## Build evidence

- The independent .NET 10 consumer fixture uses published Bluent NuGet `3.0.0` package references; it does not use project references to the Bluent source tree.
- `dotnet restore` passed.
- Release build with warnings treated as errors passed with **0 warnings and 0 errors**.
- The fixture compiles its included consumer examples. It is not evidence that every illustrative snippet in all 101 component-reference files has been compiled.
- The bundle generator produced 139 deterministic files. Two consecutive ZIP builds produced the same SHA-256: `7bcee6f73e718b67dd5b98fcbef0612c311ce3c9deee3c631c82c93545db0691`.
- The ZIP contains 139 entries; all 132 manifest reference paths resolve inside it. No absolute paths, `bin`/`obj`, `node_modules` or Python cache artifacts were packaged.
- Project-scope installer smoke test for the shared Codex/Cursor `.agents/skills` destination and Claude `.claude/skills` destination passed.

## GitHub Actions evidence

- Consumer Skills Quality run `53185813069` on PR head `073a513b5e7e52eb55b2f3df342c7f62271c8daa`: **success**.
- Repository Quality run `53185813134` on the same PR head: **success**, including solution build/tests, canonical task examples, Consumer Skill coverage, release tooling, package validation, Markdown links, workflow YAML, basic accessibility and whitespace checks.
- Repository Release packages run `53185813080`: **success**. NuGet publication and GitHub Release creation were skipped because this PR does not create a release tag.
- The dedicated Consumer Skills release-tag workflow has not been run; no Skill release tag has been created.

## Runtime evidence

No end-to-end browser/runtime verification of every component example was performed as part of this Consumer Skills workstream. The component route ledger is source/API and route-mapping evidence, not a runtime navigation test. Do not infer runtime, accessibility or visual acceptance from the static validator or compile fixture.

## Visual/design evidence

The editable system-flow board was created in the owned VHD-Penpot file:

- File: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page: `5a14943d-f381-8047-8009-2fe1f9974e61`
- Board: `5a14943d-f381-8047-8008-2fe2258c939d`

The board documents the version boundary, client installation, progressive component discovery, decision and retrieval flow, quality gates, release boundary and pending evaluation. Exported visual inspection is not yet recorded. This is an AI-authored editable artifact, not a human designer sign-off.

## AI evaluation evidence

- Prompt suite: 15 scenarios.
- Scorer unit tests: 12 passed.
- Curated reference fixture: 15/15. This validates the scorer against authored reference answers; it is **not** an AI model run.
- No independent fresh Codex, Claude Code or Cursor run is recorded. The Dev workspace has no `codex`, `claude`, `cursor-agent` or `gemini` CLI installed. The agent evaluation remains an acceptance blocker until raw responses, exact client/model/version, context usage and consumer-build evidence are retained and scored.

## Release gate

Do not mark the Epic complete or publish the Skill release as fully accepted until the independent agent run is complete, the Penpot board has been visually inspected, the final PR/CI evidence is green, and the remaining issue acceptance criteria are verified. The Skill release tag is separate from NuGet versioning; the `v3.0.0` tag must remain immutable.
