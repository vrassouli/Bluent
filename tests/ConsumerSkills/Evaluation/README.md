# Bluent 3 Consumer Skills — Evaluation

scenarios.json contains 15 reproducible consumer prompts. Each scenario defines required components/services, verified API allow-lists, forbidden APIs, required limitations, a context-file budget, and expected references.

responses.reference.json is a manually curated reference-answer fixture used to test the scorer. report.reference-fixture.json is a deterministic rubric/scorer check only. Neither file is an AI model run or evidence of fresh-agent capability.

## Deterministic checks

~~~powershell
python -m unittest tests.ConsumerSkills.Evaluation.test_score_responses -v
python tests/ConsumerSkills/Evaluation/score_responses.py --responses tests/ConsumerSkills/Evaluation/responses.reference.json --execution-kind reference-fixture --report tests/ConsumerSkills/Evaluation/report.reference-fixture.json
~~~

## Actual agent evaluation

Use a clean, independent consumer project with the Bluent 3.0.0 NuGet packages. Install only the standalone bluent-v3-consumer Skill; do not give the agent this repository, prior development history, or other Bluent developer Skills. Start a fresh supported client session and submit every prompt in scenarios.json. Preserve raw model responses and record the exact client/model/version, Skill version, NuGet version, context files opened, selected components/services, APIs used, and build evidence.

Save response records in the same JSON shape as responses.reference.json, then run:

~~~powershell
python tests/ConsumerSkills/Evaluation/score_responses.py --responses tests/ConsumerSkills/Evaluation/responses.agent-run.json --execution-kind agent-run --client Codex --model "model name" --model-version "exact model version" --independent-fresh-agent --report tests/ConsumerSkills/Evaluation/report.agent-run.json
~~~

The scorer rejects unknown components/services, APIs outside each scenario's verified allow-list, missing required APIs/limitations, forbidden API tokens, invalid reference paths, excessive context loading, and missing scenario responses. It is a deterministic rubric, not a semantic substitute for reviewing raw answers.

## Current execution status

No independent fresh-agent run is recorded. The local environment did not expose Codex, Claude Code, or Cursor CLI executables during this implementation pass. Do not interpret the reference-fixture score as an AI evaluation result. The independent run remains an acceptance item for issue 792.
