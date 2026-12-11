# Decide whether to pay an invoice
| Actor | Inputs | Action | Output and advance condition |
|---|---|---|---|
| AP preparer | Invoice, PO and delivery record | Gather selected records, or attach them manually. | Indexed evidence pack. Log missing records and retain supplied ones. |
| Assigned evaluator | Indexed records | Compare supplier, currency, amount, order link, and accepted goods/services. | Recommend hold and request missing evidence, decline with a documented disqualifying mismatch, or approve when all criteria pass. Re-evaluate after new evidence. |
| Finance approver | Evaluation and cited pack | Inspect the reasons, request corrections or accept the determination for AP. | Only acceptance closes the Evaluation. It confers no payment execution. |
Optional accounting connector reads the selected invoice, PO and receipt at collection. No write or payment permission is needed. No external evaluator or paid service is bound.
