# Issue #657 — retained acceptance evidence

## GitHub integration

- PR #732 merged into bluent-v3 on 2026-12-20 at 14:18:49 UTC.
- Final PR head: 84dba327331f31940327de61e4d60bf893b1f8c5.
- Merge commit: 976b2a2b47b838c2f5a729f83d2e818dcc7a5c0f.
- Issue #657: Closed. Project #5 Status: Done.
- Hosted checks: 69 total; **62 success / 7 conditional skips / 0 failures / 0 pending**. The seven skips are conditional jobs for unrelated component matrix entries.

## Release and renderer tests

- Hosted Release job 156238425786 / run 50633795220: **1,089 passed, 0 failed, 0 skipped**.
- Release build: 0 warnings / 0 errors.
- Current #424 worktree DialogContainerTests: **18/18** passed. The PR's original focused suite recorded 17/17 on its task head; current worktree includes one additional test.
- PR gates: Docs Contract 0 findings; Skill Contract 8 reviewed / 0 errors; 670 Markdown files checked; Node syntax check of probe_v3_dialog_issue657.mjs passed; git diff --check passed.

## Dedicated browser matrix

All four dedicated GitHub Actions jobs passed:

| Browser | Render mode | Feature probe | Browser runtime errors |
|---|---|---:|---:|
| Chrome | Production InteractiveServer | 31/31 | 0 |
| Chrome | WebAssembly | 31/31 | 0 |
| Edge | Production InteractiveServer | 31/31 | 0 |
| Edge | WebAssembly | 31/31 | 0 |

Each job retains a JSON report and the associated screenshots as GitHub Actions artifacts. The probe uses CDP pointer events against the actual uncovered sibling Overlay, not a direct invocation of the component handler. It checks the default-enabled close path, the disabled per-instance overlay path, surface-click isolation and the continued explicit header-close action. Seven companion Dialog baseline checkpoints are also run per cell.

The InteractiveServer job logs contain a "Failed to determine the https port for redirect" diagnostic. This did not fail the jobs or produce browser-side runtimeErrors, but it is retained here rather than silently presenting the logs as diagnostic-free.

## API / design boundary

DialogConfiguration.CloseOnOverlayClick is init-only and defaults to true; DialogConfigurator.SetCloseOnOverlayClick(bool enabled = true) configures service-created instances. No Dialog component parameter or IDialogService signature was added. Built-in DialogContainer owns the sibling Overlay, and its click handler checks the captured active context, Modal and the per-instance setting before closing that exact DialogReference. Custom Overlay hosts must implement the setting themselves.

The option affects only Overlay pointer dismissal. It does not affect surface clicks, explicit close, the independent #418 Escape path, or non-modal Dialogs (which have no Overlay). Consumers opting out must preserve an explicit reachable close path.

Owned Penpot page 79 / issue board 7a328fe9-730b-808a-8009-202bc71c4029 documents both dismissal states and overlay/surface ownership. It is an AI-created/AI-reviewed design artifact, not human designer sign-off or pixel-diff proof. No native OS contrast or spoken AT verification is claimed.

Full review: docs/v3/quality/reviews/issue-657.md. Canonical API guidance: docs/v3/components/dialog.md.