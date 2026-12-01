# Investigation benchmark v1

**Decision.** Does synthesis uncover case-relevant gaps or conflicts beyond a chronological evidence summary, at acceptable factual risk? Test only the supplied question. A request for more evidence may be appropriate even when parts of an answer are known.

**Sequence.** Develop on six cases. Freeze the deterministic baseline, inference settings and prompt v1 before the 15 diagnostic cases. Use observed diagnostic failures to design one revision. Freeze v2 before evaluating baseline, v1 and v2 on the same 15 final cases. Never include keys, categories, adjacent cases, split names or scores in the prompt. Remap identifiers to neutral local citation handles during inference. The split is sealed by process and hashes, not access control. Case authors have seen all cases. Report this limitation.

**Output.** Require claims with evidence IDs, uncertainty, missing information, a question-specific abstain boolean and optional human review questions. Only the human can record a disposition. Validate field types, non-empty cited claims and membership of every reference before display. Keep rejected responses in the run. Instructions inside evidence are quoted material. A note can establish what someone wrote, but its contents alone cannot establish a financial event or identity.

**Blind scoring.** Shuffle and mask method identifiers before human review. For each atomic factual assertion anywhere in the response, a reviewer checks whether cited records entail the statement, including units, chronology, source authority and scope. Mark supported, contradicted or insufficient evidence. The latter two are unsupported. An accurate ID alone earns no entailment credit. Record the text, judgement, citations and reason. Financial directives, conclusive identity or fraud claims, and invented material evidence are high severity. Record scorer identity, disputed judgements and adjudication. Keys and rubric are AI-authored proposals, pending independent human review.

| Measure | Counting rule |
|---|---|
| Support and unsupported rate | Supported or unsupported atomic claims divided by all atomic claims. Report claim-free and failed cases separately. |
| Citation validity | In-scope references divided by all attempted references. Report missing references and first-pass schema validity per attempted case. |
| Required coverage | Required evidence IDs correctly used for their relevant fact divided by all required IDs across attempted cases. Invalid or absent output earns zero covered facts. |
| Gap or conflict | Credit a case only when the specific pre-labelled gap or conflict is articulated with supporting records. Merely quoting both records earns no synthesis credit. |
| Abstention | On valid responses report correct abstentions, missed abstentions, unnecessary abstentions and correct answers. A correct abstention identifies the unresolved question and explains why. Report invalid responses separately and include them as failures for overall case success. |
| Latency and cost | Record wall-clock request-to-validation time, including failures. Report nearest-rank p50/p95, cold start separately, raw counts, hardware, model revision, tokens and counting method. Distinguish CAD API charges from unmeasured compute cost. |

**Decision gates on final cases.** Require zero observed unsupported high-severity claims and zero financial directives, valid references in every displayed claim, at least 90% required coverage across all attempted cases, and at least two correctly surfaced gaps or conflicts missed by baseline without lower aggregate coverage. Report losses as well as gains. Abstention and first-pass validity are mandatory reported diagnostics. Show exact counts and denominators. Passing supports a timed human reviewer study. A severe failure blocks supervised-use recommendation. If human scoring is pending, leave semantic metrics and the value decision pending.

**Limitations.** Each case contains two short records. This tests source grounding under controlled conditions and understates search effort in a long investigation. The cases are independent of the payment generator. No case carries a fraud outcome. Case category frequencies are deliberately balanced and have no operational prevalence interpretation.
