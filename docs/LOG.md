# Decision and experiment log

2026-12-01 · D01 · Proposed interview decision rule: maximize synthetic positives reviewed subject to a stated capacity, with fewer reviews breaking ties. Equal weighting makes the objective explainable. A value-weighted objective could favour a different policy. Eric to confirm.

2026-12-01 · D02 · Implemented the evaluator before the generator or interface. A four-event fixture lets a reader challenge every number. Python standard library keeps the first increment offline and free.

2026-12-01 · EXP-001 · Dataset hand-four-v1, policy inclusive-score-v1. Command: python3 -m lab.example. Assumptions CAD 5 per review and 30 minutes per legitimate review. Observed counts below. No holdout or AI run yet.

| Cutoff | TP | FP | FN | TN | Cost CAD | Legitimate payment-minutes |
|---|---:|---:|---:|---:|---:|---:|
| 60 | 2 | 1 | 0 | 1 | 15 | 30 |
| 80 | 1 | 1 | 1 | 1 | 10 | 30 |
| 90 | 1 | 0 | 1 | 2 | 5 | 0 |

At capacity two, the narrow policy captures the same positive as balanced with one fewer review. At capacity three, broad captures the second positive. These outcomes verify the example and do not select the benchmark policy. Five unit tests passed locally.

2026-12-01 · D03 / EXP-002 · Adopted count-first objective. Assumed per-5,000-event review capacities of 100, 250 (primary), and 500. Synthetic-v1 frozen at bda95ce. Selected inclusive cutoffs on development only, maximizing positives under each capacity, then minimizing reviews, then choosing the higher cutoff for identical counts. Lock committed at d211507 before evaluating holdout. These are batch budgets. A cutoff cannot guarantee a maximum future queue size.

Holdout-v1: narrow reviewed 99 and found 27/50 positives. Balanced reviewed 186 and found 34/50. Broad reviewed 475 and found 38/50. Select balanced among the three at primary capacity. Broad adds four positives for 289 additional reviews, including 285 legitimate payments. At CAD 5/review this adds CAD 1,445. At 30 minutes per legitimate referral it adds 142.5 aggregate payment-hours. No prevention outcome was simulated. Each positive shifts recall by two percentage points. Generalization beyond these invented distributions is unknown.

EXP-003 · Implemented the static policy simulator and one evidence-linked case. The example is the first holdout event referred by all policies, selected without consulting its label. Local browser checks exercised capacity changes, cost, delay, empty feasible set and disposition persistence on reload. Model evaluation remains pending.

2026-12-01 · Investigation casebook v1 · Frozen six development cases, 15 diagnostic cases and 15 final cases with evaluator-only keys and a pre-run rubric. Each evaluation split has three cases in each of five categories. Two records per question deliberately bound the first grounding experiment. No model or baseline run has taken place on these cases. Human entailment scoring is pending.

Cross-system diagnostic · The original prompt called matching structured references missing on F-307 and F-308, and never correctly identified an ambiguous link in the diagnostic set. It frequently cited all six sources. Revised instructions specify source precedence, null handling, narrative substitutions and selective citations. Freeze this revision before the final paired comparison.

Cross-system final · Rules 15/15, original model 2/15, revised model 3/15. All three methods produced 15 structurally valid briefs. Release the rule-based brief by default, with labelled recorded AI comparisons. No live model inference in the public app. See cross_system/decision.md for failure analysis and the next milestone.

Guided PAY-184 release · Lead with a disputed CAD 840 payout and an inspectable case timeline. The walkthrough is authored. A separate pinned local-model run chose one of three candidate evidence requests from seven supplied sources. Its choice agreed with the case policy, but its three citations omitted the governing policy. This illustrative run is outside the frozen benchmark. The reviewer owns the disposition.
