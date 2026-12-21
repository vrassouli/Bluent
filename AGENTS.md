# AGENTS.md

## Mandatory Bluent v3 issue workflow

Use the **actual Status field** in [Bluent Project #5](https://github.com/users/vrassouli/projects/5) and read [`docs/v3/ISSUE-WORKFLOW.md`](docs/v3/ISSUE-WORKFLOW.md) before processing any issue under Epic #416. The normal sequence is **Backlog → Ready → In progress → Review → Done**. Do not begin work on Backlog issues: a task must first satisfy and enter Ready. Move to In progress only when implementation begins, to Review only when the `bluent-v3` PR and evidence are ready, and to Done only after all criteria are satisfied and the PR is accepted/merged into `bluent-v3`. **Analysis must never be processed or promoted without the maintainer's explicit request**; Blocked requires evidence of a real blocker. Never simulate these statuses using labels. Do not move work directly to Done just because a PR exists.

## Delegated AI review, acceptance, and quality ownership

When the maintainer delegates implementation or completion of a Bluent task to the AI agent, the agent owns the **entire delivery loop**, including independent technical review, design review, accessibility review, acceptance verification, evidence, and remediation. Do not ask the maintainer to find a human reviewer, repeat this instruction, or perform routine review work that the agent can complete.

The agent must review against **Microsoft Fluent 2 principles and Bluent's own architecture, tokens, component conventions, API contracts, accessibility requirements, and documented product decisions**. A green build or CI run is necessary evidence, not acceptance by itself. At minimum, inspect the actual diff and source behavior; verify the public API and compatibility; compare the implemented UI with the real owned Penpot/Figma artifact; assess semantics, keyboard/focus behavior, RTL, responsive behavior, themes, forced colors and reduced motion as applicable; inspect localization, lifecycle/disposal, docs, demos, migration, Skills and retained evidence; run focused and solution tests plus relevant real-browser/runtime checks; and investigate and fix every blocking finding that can be resolved.

The agent must produce and retain a concrete review record: criteria checked, evidence and exact commit, findings with severity, decisions, fixes, and any residual limitation. Resolve blocking findings before reporting acceptance. Record delegated review honestly as an **AI-performed review**; never fabricate a human review, maintainer approval, designer sign-off, native assistive-technology result, or test that was not performed.

Do not stop at “ready for human review” when the user has delegated acceptance to the agent. Complete every review and acceptance activity available to the agent, update the real project/PR/issue records, and proceed through the repository workflow. If a platform permission, protected-branch rule, genuinely human-only product decision, or external action is the sole remaining gate, finish all other work first and report that exact narrow limitation rather than handing off the review itself.

## Mandatory design-first workflow for Bluent v3: Penpot primary, Figma fallback

**Every Epic #416 task must be designed or documented in an actual design tool**. Penpot is preferred when the **correct Bluent v3 file** is connected; when Penpot is unavailable or attached to another project's file, **Figma is an explicitly authorized fallback**. Apply [`docs/v3/PENPOT-WORKFLOW.md`](docs/v3/PENPOT-WORKFLOW.md); record the authoritative Penpot or Figma file/page/node, design decisions, and implementation parity in each issue/PR. This includes foundations, components, charts/diagrams, app patterns, demos/docs/Skills and migration. The third-party Microsoft Fluent 2 Community Figma kit is **read-only reference**, not the v3 working file. Design/review precedes related UI implementation, and Review/Done require genuine parity evidence. Do not modify an unrelated Penpot file, invent design URLs or claim approval based solely on source code/screenshots. Keep v2.x and its released design intact.

## Mandatory Bluent v3 branch isolation

**All work associated with Epic #416 must be performed on the separate `bluent-v3` integration branch or a task branch created from it (`v3/issue-<id>-<topic>`). All task PRs target `bluent-v3`, never the existing default `Dev`, `main`, stable/release branches or v2.x. Do not merge, cherry-pick, publish or deploy any v3 work into existing 2.x branches/releases before explicit final v3 approval. Read [`docs/v3/BRANCHING.md`](docs/v3/BRANCHING.md) before any v3 change. Existing 2.x code, docs, NuGet and deployments must remain intact. The final integration is a separate, maintainer-approved operation; completing an individual issue never authorizes merging into `Dev`.**

This file provides repository-wide instructions for coding agents working on Bluent.

## Project

Bluent is a Blazor-native toolkit for modern business applications. The current project phase prioritizes documentation, reliability, presentation, adoption, and AI readiness.

Read these sources before making changes:

1. `.bluent/HANDOFF.md`
2. `.bluent/PROJECT.md`
3. the active sprint plan under `.bluent/sprints/`
4. `.bluent/QUALITY.md`
5. `VISION.md`
6. `ROADMAP.md`
7. `CONTRIBUTING.md`
8. `docs/README.md`
9. the nearest scoped `AGENTS.md`
10. the documentation page for the affected package or component

Use `.bluent/BACKLOG.md` for unscheduled and future work. Do not silently pull backlog items into the active sprint.

## Guardrails

- Do not add new product components or features without explicit maintainer approval.
- Preserve public API consistency across packages and component families.
- Avoid breaking changes unless necessary, approved, documented, and accompanied by migration guidance.
- Do not invent support claims, components, parameters, events, namespaces, render modes, or static assets.
- Treat current source and verified examples as evidence; report documentation/source mismatches.
- Do not describe a demo page as validation unless its behavior was actually built or run.
- Apply the evidence definitions and completion rules in `.bluent/QUALITY.md`.
- Keep changes focused and reviewable.
- Update `.bluent/PROJECT.md`, the active tracking issue, and the pull request when completing project work.

## Repository map

- `src/Bluent.Core` — shared abstractions and base functionality; NuGet package `Bluent.UI.Core`
- `src/Bluent.UI` — main component library and services; NuGet package `Bluent.UI`
- `src/Bluent.UI.Charts` — chart components; NuGet package `Bluent.UI.Charts`
- `src/Bluent.UI.Diagrams` — diagram components; NuGet package `Bluent.UI.Diagrams`
- `src/Bluent.UI.Utilities` — higher-level application utilities; NuGet package `Bluent.UI.Utilities`
- `src/Bluent.UI.Demo` — Blazor WebAssembly demo host
- `src/Bluent.UI.Demo.SSR` — Blazor Web App/static SSR host
- `src/Bluent.UI.Demo.Pages` — shared demo pages; follow its scoped `AGENTS.md`
- `docs` — canonical product documentation
- `.bluent` — project state, handoff, backlog, quality policy, and sprint execution plans

Package IDs and project directory names are not always identical. Verify the project file before writing installation instructions.

## Canonical setup facts

For the main package:

```razor
@using Bluent.UI.Components
@using Bluent.UI.Extensions
```

```csharp
builder.Services.AddBluentUI();
```

```razor
<Containers />
```

```html
<link href="_content/Bluent.UI/bluent.ui.theme.default.min.css" rel="stylesheet" />
<link href="_content/Bluent.UI/bluent.ui.components.min.css" rel="stylesheet" />
```

Do not use `@using Bluent.UI` as the component import. Do not add a global base-package script tag; current base interop uses the packaged ES module.

Blazor WebAssembly is the verified onboarding path. Other interactive render modes remain under validation in Issue #366.

## Build and validation

Run from the repository root:

```bash
dotnet tool restore
dotnet restore Bluent.sln
dotnet build Bluent.sln --configuration Release
dotnet test Bluent.sln --configuration Release --no-build
```

For package work, also pack the affected projects in Release configuration and inspect the resulting package metadata, dependencies, README, license, and static assets.

Do not claim that validation passed unless the command actually ran successfully. Record commands, configuration, relevant environment, and failures. Follow `.bluent/QUALITY.md` for runtime, visual, documentation, package, and deployment evidence.

## Documentation rules

- Use `docs/components/TEMPLATE.md` for public component references.
- Update `docs/components/inventory.md` when component coverage changes.
- Link to canonical setup pages instead of duplicating instructions.
- Include package, namespace, minimal verified example, parameters, events, assets, hosting notes, limitations, and verification evidence.
- Mark source verification separately from runtime verification.
- Update `llms.txt` when canonical documentation is added, moved, or removed.
- Add migration guidance for public API, behavior, asset, hosting, or dependency changes.

## Component changes

When changing a public component:

1. Identify inherited public parameters and behavior.
2. Check sibling components for naming and event consistency.
3. Preserve binding conventions and generic constraints.
4. Review localization, RTL, accessibility, and keyboard effects.
5. Review JavaScript module loading and disposal.
6. Update or add a runnable example.
7. Update canonical documentation and the coverage inventory.
8. Add an `Unreleased` changelog entry when user-visible.

## Packages and dependencies

- `Bluent.UI`, Charts, and Diagrams directly reference Core.
- Utilities directly references `Bluent.UI`.
- Prefer aligned versions for directly installed Bluent packages.
- Applications normally should not install Core directly.
- Keep package metadata and dependency relationships accurate.

## Source style

Follow existing .NET and Razor conventions in the affected project. Prefer clear public API names and explicit behavior over clever abstractions. Avoid broad mechanical rewrites in focused documentation or fix pull requests.

## Pull requests

A pull request should state:

- user-visible outcome
- affected packages/components
- source and documentation changes
- build/test/pack commands actually run
- runtime, visual, deployment, and render modes actually tested
- breaking changes and migration steps
- remaining risks or unverified behavior

Never hide failed or skipped validation.

## Task-branch cleanup after completion

After a task branch's pull request has been successfully merged and the final repository/project status has been verified, clean up its task branch as part of the same completion workflow. Perform these steps from the workspace checkout used for that task:

1. Confirm the working tree is clean and identify the current branch before switching.
2. Switch to the correct long-lived integration branch (bluent-v3 for v3 work; otherwise the repository's designated integration branch) and update it from its matching remote.
3. Delete the completed local task branch only after confirming its PR is merged and its changes are present in the integration branch.
4. Delete the matching remote task branch only when its PR is merged and no other open PR or active work depends on it.
5. Prune stale remote-tracking references and verify the final branch list and working-tree status.
6. Never delete or rename long-lived/protected branches such as Dev, main, or bluent-v3; never delete unmerged, open-PR, or otherwise active task branches. If merge status or ownership is uncertain, leave the branch and report it rather than guessing.

This cleanup is mandatory for every completed task; do not wait for the maintainer to request it.
