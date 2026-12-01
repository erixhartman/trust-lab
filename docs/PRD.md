# Trust Lab | Interview MVP
Independent portfolio project. Product thesis and constraints supplied by Eric Hartman. Acceptance criteria and implementation drafted with AI for Eric’s review.

**Decision.** A trust PM has a finite review budget. Which of three policies captures the most synthetic positives within that budget, how many legitimate payments wait, and when does the choice change? An analyst should be able to inspect one referral and record an independent simulated disposition.

**Interview cut.** Ship the policy comparison first. Add one end-to-end case with a deterministic evidence summary if time allows. A live model comparison needs a separate benchmark and human scoring. Budget 6–10 focused hours as a planning estimate. Stop after the tested dashboard if interview preparation competes for time.

**Acceptance**
1. A fixed seed reproduces byte-identical events, evaluator labels and split manifest. Freeze hashes before tuning. Generate 10,000 fictional events with exactly 100 simulated positives and overlapping scores. Allocate 50 positives and 4,950 negatives to each of development and holdout. Only development informs policy selection.
2. Three fixed policies run on identical events. Every confusion matrix sums to the split size. Show counts beside rates, undefined ratios as unavailable, review cost in CAD and total legitimate payment-minutes of delay. Hand-computed tests cover the boundary and all four cells.
3. Keyboard users can compare a labelled results table, edit hypothetical unit cost, delay and capacity, and see feasible policies update. Show the feasible policy with most positives, breaking ties by fewer reviews. Show when none fits. Compare at least two capacities. Freeze the selection procedure before opening holdout.
4. For a selected reviewed case, show evidence and a separately recorded human disposition. Assistant input contains only case-scoped allowlisted evidence. Missing or conflicting material triggers explicit uncertainty. Show summary origin. Ground truth appears only in evaluator mode.
5. Publishable memo records assumptions, selection, sensitivity, failure cases and remaining evidence needs. Publication requires Eric’s approval.

**Boundaries.** Offline synthetic data only. No external payments, identity checks, operational fraud rules, automated interventions or public model calls. No claim of prevented loss. The synthetic score is an arbitrary ranking. A synthetic benchmark cannot establish analyst time savings or production effectiveness.

## Cross-system investigation milestone
The investigator needs to reconcile a specific payment reference across payment, registry, support, identity intake, history and policy records. An explainable score already communicates its own reasons. The proposed incremental value is finding which source matters, recognizing a conflict and knowing which record to request next. Domain and identity decisions remain with people.

The first release narrows this hypothesis to one auditable task with three reference types. Compare an explicit join plus narrative extraction and ambiguity rules against local model evidence selection and classification. Both produce a reviewable brief with attributable findings and an unresolved question. A recorded exhibit may show model errors for evaluation. Default investigator output follows the stronger supported method.

Acceptance requires a frozen casebook, reproducible paired outcomes, a diagnostic revision before final evaluation, direct access to source records, persistent independent reviewer disposition, three navigable product experiences and a public site with no inference endpoint. See cross_system/protocol.md for gates. The following milestone is independently scored factual grounding followed, only if justified, by a counterbalanced timed analyst study. No production decisioning or live customer data.
