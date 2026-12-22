---
name: asks-recipe-author
description: Create, extend, test and release a reusable IXO Asks Job Topic recipe (protocol/topic) with a dedicated protocol/deed, claim rules, decision oracle, manifest-generated Flow, action-linked instructions and domain cards. Use for designing a repeatable type of Ask, including new MCP dependencies. For posting or answering a single existing Ask use the Asks tools instead.
license: Apache-2.0
metadata:
  version: "0.1.0"
---

# Build an Asks recipe

Deliver a recipe another commissioner can install and run. Prove it by using the released recipe to complete a fresh Job with a distinct respondent. A draft, editor preview, signed transaction or registry listing alone cannot establish success.

## 1. Discover the work

Read supplied examples, approved Space materials and existing recipes first. Ask one consequential question at a time. Start with “What should the recipient be able to do with the completed work?” Walk one real case through the process. Avoid asking people to name a market, a protocol or an MCP.

Capture a short, editable agreement. Show assumptions and resolve those affecting eligibility, cost, privacy or acceptance before committing.

- **Outcome and scope.** Identify the commissioner, beneficiary, deliverable, intended use, exclusions, volume, time limits, completion event and reasons to cancel. Distinguish one submission, one Job and a series of Jobs.
- **Audience.** Separate who does the work, who consumes it and who evaluates it. Identify language, accessibility, equipment, qualifications, location, eligibility, recruitment and available support. Test a brief with a representative reader. Do not require specialist jargon from a general audience.
- **Capabilities.** For each task name what a person must actually do, what Qi can assist with and what the oracle can independently observe. Identify domain methods, skills, tools, authoritative sources, rights, costs and alternatives.
- **Quality.** Collect a passing example, an unacceptable example, an ambiguous case and an example where the requested outcome is negative but the work is valid. Define evidence per criterion, tolerance for errors, escalation, appeal and who resolves disagreement.
- **Terms.** Confirm open, invited or application-based participation, grant limits, expiry, reward basis, funding source, fees, currency, capacity, refund policy and payout evidence. A competition needs a selection rule distinct from report acceptance. Confirm visibility of each artifact, retention and consent.
- **Governance.** Identify the publishing home, network, controller, spending authority, oracle operator, reviewers, release approver and maintainer. Inspect actual signing and quorum rules. Ask which artifacts may be public. A public recipe can have private Jobs.

Write a respondent brief in their language. Include purpose, prerequisites, actions, evidence, worked example, time, reward, acceptance, privacy, support and dispute route. Keep internal review instructions separate. Ask the user to review the concrete example and maximum exposure before enabling execution.

## 2. Resolve dependencies and authority

Start with a private working directory outside this skill. Keep a run ledger of decisions, target network, IDs, versions, proofs, approvals, operation keys, receipts, observed results and remaining blockers. Keep secrets and participant evidence out of the ledger.

Read [governance and integrations](references/integrations.md). Inspect live tool schemas, host services and the target Portal's supported kinds before promising execution. Resolve required dependencies on both the participant and oracle sides. Guide installation and test each novel connector with a controlled case. A missing optional tool can have a tested alternative. A missing mandatory tool blocks the dependent path.

Use the installed versions of these procedures where available. If absent, use the target host's documented equivalent and verify identical results. Do not invent tool names or infer authority from a skill.

| Procedure | Responsibility |
|---|---|
| `ixo-topic-recipe-author` and `compose-topic` | Topic contract, Kind confirmation, exact Shape validation and release |
| `domain-author` | Stage the two protocol packages and governance documents within its draft boundary |
| `asks-evaluation-kit-builder` | Claim schema, rubric, evidence adapters and benchmark cases |
| `manage-flow` and `flow-agent` | Template authoring and runtime verification respectively |
| Available Asks creation, management, respondent and reporting skills | Market-specific previews, permissions, participation, submission and results |

## 3. Author the paired release

Follow [the release contract](references/release.md). Stage a specialised Deed protocol, a versioned claim protocol or verified reusable version, its form and rubric, and one Topic protocol with its editable Shape. Use a separate instance Deed and collection for each Job. Preserve prior version pins.

Create the authoritative Action Flow manifest. For each step identify actor, action or service, input source, expected output, authority, trigger, retry rule and receipt. Map action types to the installed registry. Bind specialised skills through `qi/agent.invoke` with `capsuleReference` equal to the exact `ixo-agent-skills` ID. Verify version, digest and output contract separately. Keep Job context in the approved prompt binding.

Generate one executable Flow from that manifest. **Author and install its instructions page as part of the Flow.** Follow [the instructions page method](references/instructions.md). Connect each instruction to the actual action in the editor. Include what to do, what success looks like and how to recover. Check links in an installed copy with the intended role. An external README alone is insufficient.

## 4. Test, release and prove usability

Use [the acceptance procedure](references/acceptance.md). Run static checks, isolated integration tests and a fresh end-to-end rehearsal on the approved test network. Fix failures at their source, repeat affected tests and preserve evidence. For public publication, get the applicable controller approvals and publish **both** protocol domain cards to the domain registry. Verify independent resolution and fresh installation. Respect private distribution when selected.

Never initiate real spending, invitations, governance changes, privileged grants or public writes merely to complete a test. Use the authorised account and environment. If a tool returns an approval request, wait for the real result. If access is unavailable, complete independent work, save the checkpoint and report the exact missing capability, owner and resume step. Resume from confirmed receipts.

Return links to both protocols, the exact recipe version, Flow and instructions, oracle and claim protocol, installed Job, test evidence and both registry entries when public. Report the strongest verified environment and any untested environments. Say **blocked** or **partially verified** whenever a required gate remains open.

## Local aid

From this skill directory, use Python 3.9+ with no dependencies. See [the example](examples/testing.json) and [the field guide](references/instructions.md). Replace the example with the actual release mapping. The helper can run without credentials.

```sh
python3 scripts/check_recipe.py mapping.json --page
python3 scripts/check_recipe.py mapping.json --readback flow-readback.json --instructions instructions.md
python3 scripts/check_recipe.py --self-test
```

The first command prints editable Markdown. The second compares the mapping, exported Flow and authored Markdown action markers. The last runs positive and negative controls. Programmatic use is `main(mapping=..., readback=..., instructions=...)` with file paths. Results cover structure only. Verify installed links and live execution separately.
