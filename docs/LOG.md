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
