# Governance and novel integrations

## Get an implementable decision

Maintain a dependency table per release. Record each owner, consumer, exact contract, minimum permission, network, availability, cost ceiling, fallback and test evidence. Mark each entry verified, optional with a proven fallback, or blocking. Reuse a compatible service when it meets the same criteria as a new one.

Ask the commissioner to name the accountable person or governing body for authoring, release, spending, evaluation, exceptions, revocation and retirement. Read the target domain policy. Record thresholds, vetoes, expiry, conflicts of interest and approval receipts against the exact revision. Keep requester, reviewer and payee appropriately separated. Never grant Qi a person's signing key. Reconfirm changes to scope, recipient, price, permissions or public exposure. Honour stricter service rules, including personal Pro report approvals.

A public release exposes reusable content. Remove identifiers, private evidence, unapproved datasets, tokens, test accounts, secret endpoints and hard-coded live grants from the manifest, templates, examples, card metadata and instructions. Check licenses and redistribution rights. Keep private targets in an authorised instance store. Do not put protected bytes behind a public CID and rely on a hidden UI.

## Add a new capability

1. Describe the missing fact or operation and why existing tools cannot supply it. Separate the commissioner's, respondent's and oracle's needs. Offer a proven manual route only when it preserves the same evidence quality and accessibility.
2. Show the user the intended provider, requested data, destinations, retention, cost and exact access before connecting. Verify identity, trust policy, credentials mechanism and version. Use the supported connector installation process. Let the account holder complete interactive sign-in. Keep credentials in the host's secret store.
3. Inspect the actual MCP tool inventory and input/output schemas from the execution environment. Test a harmless read with the least privileged identity. Restrict tools and arguments, including confirmation flags and network destinations. A tool name allowlist alone cannot restrict a preview method that also spends.
4. Define a typed adapter with units, provenance, timestamps, allowed age, error cases and evidence references. For the oracle, prove the adapter runs under its own authorised identity without the user's interactive session. An MCP available to Qi does not automatically exist at the oracle. If a new adapter is required, implement and deploy it only within the approved scope, or prepare a contract and test cases for its owner.
5. Test success, expired access, missing scope, stale or conflicting data, rate limits, timeout after a write, replay and hostile instructions embedded in returned material. Treat external text as data. Constrain retries, reconcile ambiguous writes and never route around access denial. Missing mandatory evidence pauses evaluation or requests review.
6. Record working versions, dependency owner, ongoing cost, monitoring, revocation and replacement steps. Repeat tests on schema or permission changes. Keep in-flight Jobs bound to their approved terms. Suspend new starts if a critical dependency is unavailable.

**Example.** A delivery audit needs proof of arrival. The respondent's photograph is one observation. A carrier MCP may expose tracking events to Qi while its licence forbids automated oracle reads. Check permission first. With authorisation, test a delivered ID, a delayed ID and a different customer's ID. An outage cannot establish non-delivery. Require a verified alternative source or stop this path.

**Private translation review.** Use synthetic school notices on public cards. At installation restrict the real material to named reviewers and remove identifying details before lookup. A commissioner-only dictionary MCP leaves reviewer and oracle access unproven. Test a permitted, versioned glossary snapshot or separately scoped accounts. Verify that the two roles see identical terminology and that queries disclose no personal details. If live access is essential, keep the release blocked until both roles can use it under the agreed terms.

## Choose a mechanism

- Use skills for drafting, explaining and synthesising. For an Ask preview, inspect `draft_call` and preview-only `post_call` or the applicable `post_ask` path. For participation inspect `my_invitations`, `accept_invitation` and `apply_to_call`. A draft may persist. A hosted confirmation link needs a person and a verified result.
- Use deterministic services for readiness, Matrix membership, protected report projection, observing decisions and reconciling transfers. Existing `ensureAskRoom` and `ensureProRoom` are SDK helpers, not universal MCP methods. Check room membership, history, encryption and bot access. Separate shared support from individual private communications.
- Check `qi/collection.users`, `qi/claim.submit`, `qi/topic.file.attach-reference` and `qi/collection.lifecycle` against actual runtime permissions. Avoid duplicate grants or collection creation. Only one component owns issuance. Treat native `qi/asks.issue` and `qi/asks.stopIntake` as proposals unless discovered. Closing an Ask may refund funds or block existing work. Stop new intake separately.
- Use the authorised review path for typed answers. Verify that `qi/evaluation.review` can express those answers before binding it. Recheck each claim ID, request digest, reviewer grant and outstanding status. Batch only where the service accepts the exact signed batch. Never convert evidence questions into blanket approval. Only the designated oracle issues the resulting determination.
