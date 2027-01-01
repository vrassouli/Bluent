# Bluent v3 Branch Isolation and Release Policy

> **Status: mandatory for all tasks under [Epic #416](https://github.com/vrassouli/Bluent/issues/416).**
>
> **Version 2.x is frozen with respect to pre-GA v3 work. The post-GA policy below governs Epic #786 and later post-GA work.**

## Post-GA policy (Bluent 3.0+; Epic #786 and later)

This policy is authoritative for work created after the stable Bluent 3.0.0 release. The branch topology and issue flow below are retained as the historical pre-GA Epic #416 process; they do not govern post-GA Consumer Skills work.

- **Immutable baseline:** create post-GA task branches from tag `v3.0.0`, commit `1886403f11e4c547d9b394b0d269e743c15f3dd5`. Never move, recreate or amend this tag.
- **Task branch:** use `v3/issue-<number>-<topic>` based on the exact tag, not the historical `bluent-v3` branch.
- **Integration:** open the task PR against `dev`, the post-GA integration branch anchored at the GA commit. Do not target `bluent-v3`; it is the pre-GA integration history.
- **Protection:** keep the `main` freeze and all repository rulesets intact. Integrate only through the protected `dev` PR flow; do not force-push or bypass branch protections.
- **Independent Skill release:** use a distinct `bluent-consumer-skill-v<version>` tag and GitHub Release assets. Skill bundle versioning is independent of Bluent NuGet versioning; documentation/Skill work must not publish or modify NuGet packages.



## Branch topology

- **Protected baseline**: `dev` and current 2.x release lines remain untouched by work relating to v3.
- **Long-lived v3 integration branch**: `bluent-v3`, created from the historical 2.x baseline on 2026-10-09. Current branches diverge by one dev-only Pages workflow commit; merge through the approved final PR.
- **Isolated task branches**: create each task branch from the current `bluent-v3` head, e.g. `v3/issue-417-css-architecture` or `v3/issue-428-button`.
- **Pull requests**: target `bluent-v3`, never `dev`/stable. After review, squash/merge task PRs **only into `bluent-v3`**.
- **Penpot, documentation, Skills, CSS/token pipeline, demo, tests, code and migration samples** all follow this policy; no exception for “documentation-only” work.
- **Do not cherry-pick or forward-merge any v3 work into v2 branches** while the epic is underway.
- **Avoid reverse merging v2 work into v3 unless required, separately reviewed, and performed by an explicit integration task**. Keep branch movement intentional.

## Operational workflow

1. Before coding, verify the local workspace/working tree and run `git status --short`. Never discard unrelated uncommitted changes.
2. Fetch `bluent-v3` and create a new `v3/issue-<number>-<topic>` branch from it, or use a dedicated worktree if the existing checkout has unrelated work.
3. PR base must explicitly be `bluent-v3`, and PR descriptions must link Epic #416 and the corresponding implementation issue.
4. CI/tests/demos run on v3 branches and the integration branch; production/stable package publishing from v3 commits is **disabled by policy** unless separately authorized for an explicitly marked prerelease.
5. v3 work is complete only when the audited inventory, Penpot designs, code, docs/Skills, comprehensive demo/tests, migrations and release gates are satisfied and the maintainer explicitly approves the final integration.
6. At that point **plan and approve a separate v3 integration/release PR** into the chosen production/default branch. Nothing merges back solely because a component/phase issue is Done.

## Guardrails / evidence

- The default branch stays `main` during v3 development.
- Existing stable NuGet package(s) and demo(s) must remain available; do not retarget stable CI deployments to v3.
- Target-branch reviews are mandatory in the manual workflow. **Server-side GitHub repository rulesets (current topology verified 2026-12-30):**
  - [**main freeze: ruleset #24813649**](https://github.com/vrassouli/Bluent/rules/24813649) — active; exactly `main`; `update`, `deletion` and `non_fast_forward` restrictions; **no bypass actors**. This blocks all pushes and PR merges into `main` ; no change to this protection is required for GA integration into dev.
  - [**v3 PR-only integration: ruleset #24813657**](https://github.com/vrassouli/Bluent/rules/24813657) — active; exactly `bluent-v3`; requires a PR with all review conversations resolved, blocks deletion and force pushes, and presently requires **zero formal approving reviews** to avoid deadlocking an individual repository owner. Manual review and explicit task readiness requirements still apply.
  - These rulesets were confirmed using GitHub's effective branch rules endpoint; main and bluent-v3 report `protected: true`. They do not imply that release workflows are disabled; independent release/deployment verification remains part of #427.
- **When v3 is complete**, obtain explicit maintainer approval, record it in #416/#427, then integrate into dev through a separate PR. Keep the main freeze ruleset intact; do not remove, bypass or weaken repository protections.
- A manual exception needs the maintainer's explicit approval, documented in the relevant issue, with rationale and rollback plan.

## Project workflow

The existing approval gates still apply: **Backlog → Analysis → Ready → In Progress → Review → Done**, and Analysis must never be auto-processed.

References: Epic #416, foundation #417–#425, release planning #427.
