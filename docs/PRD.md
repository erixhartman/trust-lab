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
