# CardFloatingAction #516 — delegated AI review record

> Review type: **AI-performed engineering review**. This record does not claim human maintainer approval, human designer sign-off, pixel-diff approval, native Contrast Themes acceptance or spoken assistive-technology acceptance.

## Exact review target

- Pre-rebase review commit: `da847229dba32e0b53b1ea19f7dafb7b89cb9e82`; its hosted checks completed with 52 successes and 4 intentional skips after transient retries. Those results apply only to the pre-rebase commit.
- Exact-head hosted GitHub Actions: **52 successful checks, 4 intentionally skipped, 0 failures, 0 pending**. Two transient failures were re-run successfully: Button RTL AX probe and LabelInfo Chrome/fa-IR browser startup.
- Rebased candidate HEAD: `0fbbdf5f2d5e61ad1ee96b6cc49e27bac44fe9a0`, based on the updated `bluent-v3` commit `f3078dc6a0a5c73ba26f8272c7b2f9d6411eb184` (ActionCardGroup #525).\r\n- After rebase, full `Bluent.sln` Release build passed with 0 warnings / 0 errors and full solution tests passed 895/895 (0 failed / 0 skipped).\r\n- Exact-head hosted CI for the rebased candidate is pending push/re-run; do not treat the pre-rebase 52-check result as validation of this new SHA.
## Reviewed scope and decision

- Issue: [#516 — CardFloatingAction](https://github.com/vrassouli/Bluent/issues/516)
- Parent family: [#452 — Card](https://github.com/vrassouli/Bluent/issues/452)
- Branch: `v3/issue-516-cardfloatingaction`
- Target integration: `bluent-v3` only.
- API decision: preserve the existing direct `ChildContent : RenderFragment?` parameter and inherited Bluent base surface. The child remains a presentational wrapper; no new public behavior, tokens, JavaScript, localization resource, or dependency is introduced.

## Design review

Reviewed the owned Bluent v3 Design System Penpot page 117 and its four editable boards:

- Anatomy and API boundary.
- Parent-controlled variants and placement.
- Interaction, accessibility and responsive behavior.
- Size, orientation and precise offsets.

The design documents the parent Card as the positioning and interaction owner, including the exact 4px logical offsets. RTL mirrors the physical corner without reordering the fragment or keyboard sequence. The design is an AI-authored, editable engineering proposal; no independent human design approval or pixel-diff sign-off is represented.

## Source and API review

- Confirmed the Razor component root remains one plain `div.card-floating-action` around `ChildContent`.
- Confirmed the code-behind declares exactly one direct `[Parameter]`, `RenderFragment? ChildContent`, default null.
- Confirmed inherited `Id`, `Class`, `Style`, `AdditionalAttributes` and Tooltip members remain inherited.
- Confirmed the wrapper does not generate a role, tab stop, action callback, keyboard handler, focus manager or independent ARIA widget state.
- Confirmed Card owns relative positioning, child overlay placement, z-index, surfaces, sizes, appearances, orientation and whole-card semantics.
- Confirmed that floating independent controls must be composed inside the static/composite Card variant, not nested inside a whole-card action, selection or link.
- Confirmed the child native Button/Link owns its own accessible name, focus, keyboard/pointer/touch behavior, and disabled/pressed states.

No public API or runtime component implementation change was needed: the task's source-backed contract already matched the intended composition. Work is therefore concentrated on regression coverage, examples, documentation, design and verification.

## Findings and remediation

| Severity | Finding | Resolution |
|---|---|---|
| High (demo correctness) | The previous Cards showcase put a CardHeader contextual More action and a floating Pin action in the same corner; the real browser measured a 24 × 15.5px overlap. | Removed the conflicting contextual action from that particular composite example; the CardHeader contextual-action pattern remains independently demonstrated by the focused CardHeader page. Added a browser assertion preventing the collision from reappearing in this fixture. |
| Medium (demo ARIA) | The initial Boolean interpolation emitted an empty `aria-pressed` attribute instead of explicit string state. | Changed the example to emit `"true"` / `"false"` and retained a real click-state assertion. |
| Test harness | Initial HtmlRenderer assertions were too strict about HTML encoding and parent root markup. | Decode text for the Persian assertion and match the real Card class output; all focused tests now pass. |
| Test harness cleanup | Windows initially kept a browser profile file handle open during direct removal. | Runner cleanup now terminates the process tree it launched and retries deletion of its own profile. |

No production Card, CardHeader or CardFloatingAction source/CSS behavior was changed in this issue.

## Verification completed

See [the retained evidence README](../evidence/issue-516/README.md).

- Focused renderer tests: 7/7.
- Release builds for Bluent.UI, Demo.Pages and Demo.SSR: each 0 warnings / 0 errors with warnings treated as errors.
- Sass build, v3 docs contract, v3 Skill contract, source inventory audit and Markdown links (545 files): passed.\r\n- Full `Bluent.sln` Release build with warnings as errors: 0 warnings / 0 errors.\r\n- Full Release solution tests: 891/891 passed, 0 failed / 0 skipped.
- Real-browser CDP matrix: Chrome/Edge × WebAssembly/production InteractiveServer, 48/48 assertions, zero runtime errors and zero failed network responses.
- Runtime assertions cover positioning, parent semantics, wrapper semantics, descendant native control, pointer update, sequential Tab, disabled state, horizontal layout, RTL, 320px viewport, browser-emulated forced-colors/reduced-motion, and no overlap in the existing Cards composite sample.

## Remaining evidence limits / gates

- Native OS-level Windows Contrast Themes were not run.
- Spoken Narrator/NVDA/JAWS/VoiceOver output was not tested.
- The design review is AI-performed; no independent designer sign-off or exact pixel-diff acceptance is claimed.
- Exact-head hosted CI on rebased HEAD and PR integration are the remaining delivery gates. Native OS contrast, spoken AT, independent design sign-off and exact pixel-diff acceptance remain explicitly unclaimed.

## Decision

The component's existing API and source behavior are consistent with the documented parent-owned composition model. The discovered demo-level overlap and ARIA state issue have been corrected and are guarded by browser assertions. This review can advance only after the remaining solution-level checks and exact-head CI are confirmed; it does not by itself mark the issue Done or authorize any stable-branch merge/release.
