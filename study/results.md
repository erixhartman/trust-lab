# Offline draft review and human study status
All four local model calls produced readable structured drafts. Each cited valid record IDs. Against the frozen two-source citation keys the model retrieved 0/2, 1/2, 1/2 and 2/2 required IDs respectively. Direct API charge CAD $0. The authoring assistant inspected the drafts; independent human scoring is pending.

| Case | Draft compared with original sources |
|---|---|
| Quarterly statement | Names the amount, destination and policy but omits the mailing-only request and handoff. |
| Travel reimbursement | Recognizes regular pay, omits that the worker specifically limited permission to the reimbursement, and fails to cite E5 for the regular-pay classification. |
| Rescheduled instalment | Identifies instalment one but omits that the worker authorized only instalment two, and fails to cite E5 for the item classification. |
| Replacement notice | Cites both expected records but leaves the notice-versus-payment distinction unstated. |

Keep the notes experimental. None explicitly explains the complete keyed mismatch in its observation. This is an author-side qualitative inspection of four selected positive examples. The drafts might prompt a careful reviewer to inspect the right evidence or distract them. Only human responses can answer that question.

Study participants use /study.html anonymously. Participant files stay in their browser. Collect voluntary JSON exports outside the public application. Use one export per person, including partial exports. Run python3 study/score.py exports/*.json --sheet blind-review.csv. Have an independent scorer fill the last column unaware of condition. Rerun with --scored blind-review.csv. Report small-sample limitations. No reviewer outcomes were recorded as part of launch.
