# Trust Lab
Independent synthetic payment review experiment. Start with the [one-page product brief](docs/PRD.md). The initial increment is a hand-checkable policy evaluator.

## Run locally
From this directory with Python 3.10+ installed, run:
```sh
python3 -m unittest -v
python3 -m lab.example
```
No dependencies, accounts, environment variables or network calls. Inspect the balanced result first. One event occupies each confusion-matrix cell. All monetary fields in CLI output are Canadian cents. The four-event fixture deliberately has two positives so arithmetic is easy to audit.

## Architecture and schema
Python owns generation, policy execution and evaluation. Planned React/TypeScript/Vite dashboard consumes exported JSON. A static Vercel deployment can serve the demo. Keep labels outside the frontend build and export only aggregate evaluator results or explicitly marked evaluator examples. A public static evaluator example is inspectable by anyone. The separation protects experiment integrity.
```mermaid
flowchart TD
 G[Seeded generator] --> E[Event features]
 G --> L[Frozen labels]
 E --> P[Policy decisions]
 P --> M[Offline evaluator]
 L --> M
 M --> U[Comparison dashboard]
 E --> C[Case workspace]
 C --> A[Evidence-only summary]
 A --> H[Human disposition]
```

| Record | Fields and use |
|---|---|
| Event | event_id, amount_cents, score (integer 0–100). Generator adds UTC timestamp and evidence_ids. Review when score ≥ cutoff. |
| Evidence (planned) | evidence_id, event_id, kind, synthetic observation. Allowlist fields and IDs per case. Treat text as data. |
| Label | event_id → boolean. True means the event was generated as a fictional fraud positive. False means generated legitimate. Ambiguity describes observable evidence, independent of the label. |
| Split manifest (planned) | dataset version, seed, split IDs, generator version and content hashes. |
| Summary (planned) | source, claims[{text,evidence_ids}], uncertainty, missing_information, questions, abstained. Validate schema and case membership before display. |
| Disposition (planned) | event_id, reviewer choice, optional rationale. Local browser storage. Keep separate from benchmark truth. |
| Run (planned) | run ID, split and dataset hash, policy or prompt version, model snapshot, assumptions, raw output, elapsed time, token counts and cost basis. |

## Metric definitions
TP and FP are reviewed positives and negatives. FN and TN are allowed positives and negatives. Precision = TP/(TP+FP), recall = TP/(TP+FN), FPR = FP/(FP+TN), review share = (TP+FP)/N. A zero denominator returns null. Review expense = reviews × assumed unit price. Legitimate payment-minutes = FP × assumed delay per review. This simple model assumes allowed events experience zero added delay and does not model queueing. Flagged value sums all reviewed amounts. Flagged positive value sums reviewed amounts with a positive evaluator label. Avoided loss is unknown.

## Ordered backlog
| Priority | Depends on | Deliverable and exit check |
|---|---|---|
| 1 | Tested evaluator | Add lab/generate.py and data/manifest.json. Rebuild twice, compare hashes, verify disjoint IDs and label-free policy inputs. Freeze benchmark before tuning. |
| 2 | Frozen split | Select three cutoffs on development, lock selection and objective, export holdout results once. Record counts and capacity sensitivity. Repeated tuning needs a new holdout. |
| 3 | Results export | Add web/ (React, TypeScript, Vite), accessible comparison table and editable assumptions. Check keyboard operation, denominators and recomputation. Interview stopping point. |
| 4 | Case schema | Add flagged-event workspace, baseline summary and local human disposition. Reject malformed or cross-case citations. Label prerecorded examples as fixtures. |
| 5 | Validated adapter | Freeze 30 hand-labelled cases, six per primary category: ordinary, incomplete, contradictory, ambiguous and untrusted text. Separate prompt-development examples. Record required evidence, abstention expectation and human entailment key before running. |
| 6 | Frozen cases | Compare baseline and optional offline local model on identical inputs. Log run metadata, schema pass count, valid citations/all citations, required IDs covered/required IDs, supported and unsupported claims/all claims, abstention confusion matrix, p50/p95 wall time and tokens/cost basis. Retain failures in denominators. Human checks each factual claim for entailment. Proposed gates: zero unsupported high-severity claims, all references valid, ≥90% required coverage and ≥90% expected abstentions met. Report counts and sample uncertainty. Test workflow benefit with timed, counterbalanced human review before claiming improvement. |
| 7 | Recorded results and approval | Decision memo, setup/build and deployment instructions, safe static demo and portfolio entry. Specify what would need validation on authorized representative data before a controlled pilot. |

Current layout: lab/policy.py (decisions and metrics), lab/example.py (four events), test_policy.py (regression tests), docs/PRD.md, docs/LOG.md. Later paths above are proposed.

## Reproduce benchmark v1
Run these commands from the repository root. The tracked manifests and experiment files preserve the original run. Selection reads development rows only.
```sh
python3 -m lab.generate
python3 -m lab.benchmark select
python3 -m lab.benchmark holdout
python3 -m unittest -v
```
The first two backlog items are complete. Inspect experiments/policy-v1.json for the frozen cutoffs and experiments/holdout-v1.json for all confusion cells, rates, values and hypothetical costs. The generator allocates positives before drawing overlapping artificial scores. Its score distributions encode the assumed separability of these classes. Evidence IDs are placeholders for the later case workspace. The next increment is the comparison dashboard.

## Simulator preview
Run `python3 -m lab.export_preview` followed by `python3 -m http.server 8000 --directory web`. Open localhost:8000. The dependency-free static preview consumes aggregate results and one explicitly selected feature record. Change capacity from 250 to 500 to inspect the marginal cost of broad review. Case dispositions persist only in the current browser. To deploy a preview, serve the contents of web/ as a static site without a build command.

## Cross-system investigation lab
[Public investigation workspace](https://trust-lab-rho.vercel.app/investigation.html) · [Recorded evaluation](https://trust-lab-rho.vercel.app/evaluation.html)

Start with an investigator question, switch between rules and a recorded model brief, inspect each source and record an independent disposition. The model selects an interpretation and evidence IDs. Deterministic code checks membership and renders attributed evidence. The static site never contacts a model. Evaluator keys are accessible to researchers but excluded from every inference packet.

Use Node 24 and Python 3.10+. Run the following from the repository root. The GGUF is a separate, roughly 0.5 GB download. Direct API spend is zero. The original two-record casebook in investigation/ is historical and was superseded by cross_system/.
```sh
npm install --prefix cross_system/runner
curl -fL https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_k_m.gguf -o /tmp/trust-qwen.gguf
node cross_system/runner/run.mjs final v2 /tmp/trust-final-replay.json /tmp/trust-qwen.gguf
python3 -m cross_system.evaluate
python3 -m unittest -v
node --test cross_system/runner/protocol.test.mjs
python3 -m http.server --directory web 8000
```
The adapter verifies model and input hashes, starts a new sequence per case, disables GPU and uses greedy constrained decoding. A new output path preserves previous experiments. CPU timings depend on hardware. See cross_system/protocol.md and cross_system/decision.md for the scoring rules and release decision.

## Start with a case
[The missing payout](https://trust-lab-rho.vercel.app/) is the guided entry point. A worker requested a mailing-address change and later disputed a payout destination change. Follow the source timeline, record an evidence request, then reveal the local model's recorded selection and citation gap. See [the spoken walkthrough](guided/walkthrough.md). The original capacity simulator is at /policy.html. Replay the illustrative model run with `node cross_system/runner/guided.mjs /tmp/trust-qwen.gguf /tmp/guided-replay.json` after the model setup above.

## Additive reviewer study
[Try four anonymous fictional reviews](https://trust-lab-rho.vercel.app/study.html). Rules and records are available in both conditions; only the assisted condition shows a recorded model note. See [study protocol](study/protocol.md) and [offline draft audit and scoring instructions](study/results.md). Reproduce draft generation with `node cross_system/runner/study.mjs /tmp/trust-qwen.gguf /tmp/study-replay.json` after model setup.
