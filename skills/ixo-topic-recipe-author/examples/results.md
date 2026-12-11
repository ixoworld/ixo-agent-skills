# Authoring skill acceptance · 11 December 2026

A fresh authoring session used the workspace skill to produce the [client update](client/flow.md) and [invoice decision](invoice/flow.md) fixtures. Each folder contains draft Shape and card bytes, a proposed Flow, parser observations and modeled case outputs. All identifiers are local test fixtures.

| Check | Result |
|---|---|
| Skill structure and scope | Bundled quick validator passed. The portfolio reference contains three ranked jobs for each of 11 kinds. |
| Portal compatibility | Tested Portal b3d8b88a0323199bf13089a7e7e950176fe61472 and @ixo/topic-protocol 1.0.0-rc.7. Both cards and Shapes resolved, editable briefs survived canonical pin reload, and altered file bytes failed with digest_mismatch. |
| Flow binding and recovery | For each case, a disposable signer signed a three-action snapshot built from its proposed Flow. The Portal selected the binding, verified the signature and restored the authored action content. With a room but no signed revision, the creation hook dispatched “This recipe names a live template. Ask its publisher to release a signed template revision.” The Draft remained intact in the harness. |
| Client update walkthrough | With a missing source, the modeled first action requests pasted or attached notes. With note A, the result cites Tuesday's completion, the outstanding signoff and Ana's Friday follow-up. The account owner reviews the draft before any delivery. |
| Invoice walkthrough | Invoice 701 and PO 14 both show 400. Missing accepted delivery leaves a specific evidence request. Supplier, currency and invoice-to-order linkage also need verification. In the complete synthetic case the evaluator recommends approval and the finance approver retains acceptance. Neither case supplies a payment receipt. |
| Test coverage | 68 existing Portal tests passed across recipe journey, installation, release, template signature, modal, Flow section, registry, loader and card suites. Six generated-fixture checks passed across the independent author and verifier harnesses. |

The connector fallback and business outcomes were exercised as local design simulations. Signatures were generated in memory. The stored draft Shapes intentionally have no released Flow binding. The runtime preflight reported unconfigured authority, resolver and publisher. Governed protocol validation, independently reviewed release, registry listing, and an authenticated production create-to-close journey remain open for each production recipe.
