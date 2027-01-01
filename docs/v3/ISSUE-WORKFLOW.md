# Bluent v3 — GitHub Issue Lifecycle

**Mandatory** for every issue under [Epic #416](https://github.com/vrassouli/Bluent/issues/416). The **Status field in [Bluent Project #5](https://github.com/users/vrassouli/projects/5)** is the authoritative issue workflow state (not labels, branch names, nor GitHub open/closed alone).

## Post-GA issue flow (Epic #786 and later)

For post-GA work, including the Consumer Skills workstream, use the immutable `v3.0.0` tag (`1886403f11e4c547d9b394b0d269e743c15f3dd5`) as the task-branch base. Create `v3/issue-<number>-<slug>` from that exact tag and open the PR against `dev`, the post-GA integration branch. Do not base new post-GA work on or target the historical pre-GA `bluent-v3` branch. Keep `main` protected and do not change the immutable GA tag.

The required VHD-Penpot artifact for a design/documentation workstream is part of its deliverable. Record the exact owned file, page and board IDs, the authored design decisions, and the review status. Do not claim design acceptance until the editable artifact is actually created and inspected.

A Skill bundle release uses its own `bluent-consumer-skill-v<version>` tag and GitHub Release assets. It is independent of NuGet publication. Keep the actual AI-agent evaluation distinct from static contract tests and curated reference fixtures.

The pre-GA Epic #416 workflow below remains unchanged for historical #416 tasks only; it does not govern post-GA Epic #786 work.

## Design-first gate: VHD-Penpot is mandatory

**Every Epic #416 task must use a verifiable editable artifact in the owned Bluent v3 Penpot file through the VHD-Penpot plugin/MCP integration**, per [PENPOT-WORKFLOW.md](PENPOT-WORKFLOW.md). Figma is not an approved design tool or fallback unless the maintainer explicitly reauthorizes it. If VHD-Penpot cannot access the correct editable file, record the concrete technical blocker and keep the task Blocked; do not switch tools. Design-dependent implementation follows Penpot design review. Review/Done require a concrete Penpot file/page/board and evidence of design-to-code parity. For a library-creation task, the Penpot artifact is the deliverable rather than a prior prerequisite. Existing Figma artifacts in older issue records are historical provenance only and must not be extended or treated as the current source of truth.

## Normal flow

```text
Backlog → Ready → In progress → Review → Done
```

Each step is **explicit**. Do not skip directly from Backlog to In progress/Done. Keep an item in its prior state until the next transition gate is met.

| Status | Meaning | Transition gate |
| --- | --- | --- |
| **Backlog** | Known scope, not yet approved for implementation | New open issues begin here, automatically via GitHub Project where configured; ensure every v3 issue appears in Project #5 |
| **Ready** | Approved and independently implementable | Acceptance criteria, priority/scope, known dependencies and required Penpot design/architecture work are sufficiently clear; no outstanding approval questions or real blockers |
| **In progress** | Implementation/design/docs task actively underway | Must come from Ready; create `v3/issue-<number>-<slug>` task branch from `bluent-v3`, identify owner; record meaningful work |
| **Review** | Ready for acceptance | PR targeting **`bluent-v3`** open and reviewable, tests/CI and the real Penpot design references/decision record, design parity evidence, required component documentation, demo, Skills, migration coverage and known limitations attached (as applicable) |
| **Done** | Accepted and integrated | Review accepted, design-tool/code parity accepted, required checks/DoD satisfied, PR merged **into `bluent-v3` only**, Epic #416 checklist updated; then close issue and mark Done |

## Exceptional states

- **Analysis** — optional for questions that genuinely require analysis/maintainer decisions. **Never autonomously process, promote, or resolve an issue already in Analysis; only do so after a new explicit request from the maintainer.** Return to Backlog or Ready only with documented results/approval.
- **Blocked** — use only when a real technical/external dependency prevents progress. Include the blocker, evidence, owner/next action and the prior workflow stage. On resolution return to that prior stage (or re-check its gate); do not silently claim Done.
- If review requests changes, move **Review → In progress**, revise the task PR, then **In progress → Review** again.
- Superseded/duplicate/unplanned closure must record traceability, `not_planned` or equivalent reason, and not claim that an unfixed defect was completed.

## Delegated AI review and acceptance ownership

When the maintainer delegates a Bluent task to an AI implementation agent, that agent is also the responsible reviewer for the complete acceptance pass. The agent must independently inspect the source and diff, check every acceptance criterion, audit the API and behavior against Microsoft Fluent 2 and Bluent conventions, review the owned design artifact and implementation parity, evaluate accessibility and responsive/RTL/theme states, run the relevant tests and real-browser checks, inspect documentation/demo/Skill/migration coverage, and fix all blocking findings it can address. **Do not require the maintainer to repeat the instruction or recruit a human reviewer for work the agent can perform.**

CI success alone is not a design or product acceptance decision. The agent records the exact reviewed commit, criteria, findings/severity, evidence, remediation and remaining limitations in the PR/issue. The review must be labelled accurately as AI-performed; never claim a human approval or a test/design/AT result that did not happen. When this delegated review is complete and all Review-gate evidence is present, the agent may record the task as reviewed and advance the actual Project Status according to the normal workflow. Do not mark Done until the required integration into `bluent-v3` has actually occurred. If a protected-branch permission, GitHub reviewer rule, or truly human-only product decision remains, finish every other available review and remediation step and identify only that narrow external gate.

## Role permissions / automation contract

- **Groomer:** inspect **Backlog** to clarify requirements and promote only truly actionable items to **Ready**. If an item needs decisions, stop or flag it; **do not auto-run Analysis**. Never write implementation commits or close completed tasks.
- **Implementation worker:** only pull issues already in **Ready**, then set **In progress** when actual work starts; target PRs to `bluent-v3`, set **Review** when evidence is ready, and set **Done** only after review and successful merge.
- **Maintainer:** resolves approval questions and explicitly authorizes any Analysis processing and exceptional transitions. Approval of a v3 task is **not** approval to merge into `Dev` or release stable packages.
- Automation must use the real **GitHub Projects v2 Status field** via GitHub API/CLI and verify the resulting field value; don't simulate it using labels or infer from issue closure.
- Each transition should be traceable through Project history, PR and issue comments. Do not claim a status change without verifying it.

## Branch/release guardrail

Everything including docs and agent Skills remains isolated under `bluent-v3` until final explicit approval. Follow [BRANCHING.md](BRANCHING.md). The existing `Dev` branch remains frozen by [Ruleset #24813649](https://github.com/vrassouli/Bluent/rules/24813649); `bluent-v3` is PR-protected by [Ruleset #24813657](https://github.com/vrassouli/Bluent/rules/24813657).

## Project initialization baseline

Verified on **2026-10-09**: existing Project #5 already exposes `Backlog`, `Ready`, `In progress`, `Review`, `Done`, `Blocked`, `Analysis`. Before work began on workflow issue #496, all **78** open v3 issues were present in Project #5 and classified `Backlog`; the older closed issues were already `Done`. New issues should be checked for automatic addition and `Backlog` assignment.