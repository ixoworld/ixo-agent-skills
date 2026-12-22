# Pair the protocols and generate the Flow

Use the deployed network's serializers and currently accepted schemas. The letters below are labels, never literal IDs. Record exact receipts and hashes in the working directory. Apply the same structure to any use case.

| Object | Required relationship |
|---|---|
| T, one `protocol/topic` per specialised recipe | Direct `linkedEntity` to S of type `protocol/deed`. One domain card, versioned Shape and manifest. |
| S, dedicated `protocol/deed` | Class is the network's approved Asks Deed protocol. Direct `service` entry for its default claim oracle, link to C and optional versioned completion and synthesis templates as separate `linkedResource` entries. |
| C, reusable `protocol/verifiableClaim` version | Published rubric and bound form. Share only when rules and input schema are the same. |
| D, individual `deed/request` | Class S. Own published terms, claim protocol link and frozen provenance. The commissioner controls this instance. |
| K, individual collection | Entity D and protocol C. Own rights, funding, deadlines and claims. |

## Prepare and resolve

1. Inspect existing versions and controllers. Use a new domain for a distinct recipe. For a version update reuse the same pair and retain all old resources. Verify the required parent classes directly on this network. Read the direct IID document, since merged index views can include inherited resources.
2. Use the evaluation kit to bind the form (`#vct`) and rubric (`#rub`). Verify where the engine resolves the form, including an inherited form on a separate protocol. Use the expected proof format for each resource. For the current Asks rubric use HTTPS and a lowercase 64-character SHA-256 hex proof. Bind authoritative per-Job parameters to D's `#done` resource of type `DoneMeans`. Ensure the oracle actually resolves these terms from the collection's Deed. A respondent cannot supply authoritative acceptance rules.
3. Define allowed fields, defaults, bounds, privacy, units and validation. Qi may narrow requirements inside the published bounds. New evaluation logic requires a new governed claim protocol version and recipe release. Keep old claim protocols resolvable. Reject silent fallback to generic rules.
4. Stage S and T, their profiles and card drafts. Where supported use `propose_domain_creation` with distinct stable request keys. Wait for the actual creation receipts. Use the approved IID update path to install the direct links and service. Creation alone does not imply these were written. Use a supported relationship vocabulary. Proposed names such as `deedProtocol`, `#flow-01` and `#job` need explicit host support. Do not substitute a campaign relationship.
5. On S set a service such as `{id}#oracle` of type `EvalOracleAPI` with the verified endpoint. Resolve the worker DID, supported C version and evaluator account. Check actual service access, availability, fee policy, authority and expiry. Listing an endpoint does not grant evaluation rights. Freeze the selected oracle identity on issuance. Fail closed on unexpected changes.
6. For each Job persist a restricted binding from network, Topic ID and run key to D, K, C, signed revision, policy, audience, oracle and receipts. Anchor the release reference, terms proof and manifest digest through supported protected or public resources as appropriate. Resolve duplicate requests from the binding before writing. Never append all instances to S.

## Build the release

- Confirm the target Job Kind through the Portal publishing procedure. Check its persisted base kind, profile, accepted base recipe and discovery flags. Job may be a custom Task profile with a project base recipe. Do not invent a Kind or force an incompatible Ask context. If the live creation path cannot install this Flow on a Job, report the incompatibility.
- Author the Topic Draft with intent, outcome, definition of done, scope, exclusions, assumptions, missing information and recovery path. Bind real owners and acceptance authority at installation. Set `creates` to `draft`, recipe ID to T and version to the intended immutable release. Include the versioned Shape, code and explicit inferred record policy. Keep a Project-only block out of a Job.
- Author `flow.json` as the only editable workflow source. Include stable step IDs, role, action type, typed defaults, reference bindings, conditions, triggers, output evidence, skill pins, service dependencies and failure policy. Group repeated work by claim or respondent, separately from one-time setup. Keep service observations distinct from registry actions. Reject undeclared action types and missing host adapters.
- Generate the supported BaseUcanFlow plan from the manifest. Map registry types to actual `can` values, inputs to `nb`, intended audience to `aud`, expiry to the supported limits and output references to declared fields. Use declared events for automatic triggers and conditions for gating. List order alone cannot enforce dependencies. If a necessary event is unavailable, implement the approved adapter or mark the step blocked. Do not invent a `dependsOn` field.
- Inspect the target editor first via `read_flow`. For an existing template preserve IDs, unknown configuration and current work. A failed or unexpectedly null read blocks modification. Use `setup_flow` with the appropriate strategy for a new, changed or rebuilt template. Avoid merging a full plan as additions. Install the [instructions page](instructions.md) with the generated action blocks. Read back after the write and compare actual steps, audiences, configuration, triggers, instructions and dependencies against the manifest.
- Generate a real signed Flow revision through the publisher. Bind its exact room, protocol, update, publisher, timestamp, signature and digest in the single `flows` entry. Independently verify the signature. Pin the manifest, instructions and skill versions by digest in the supported release package. The source manifest cannot include its own output digest. A changed source requires a newly generated release. If the host drops the associations, stop before listing.

## Publish through the controller

Follow the installed `compose-topic` recipe publishing reference, including its Kind confirmation key. Validate the exact Shape bytes with its pinned validator from that skill directory.

```sh
node scripts/validate-recipe.mjs shape.json --did "$TOPIC_DID" --version "$VERSION" --kind "$SUPPORTED_KIND" --json
```

Keep the canonical recipe digest and file-byte digest distinct. Use `write_domain_files` preflight and receipt, then the actual signed `publish_recipe_release` path. A validated dry run is not a write. Require the approved workspace, scope and controller. Never regenerate the bytes between validation and signing.

For public distribution, publish S's `#dmn` domain card through the domain-card composer or `propose_domain_card`. Publish T's `#dmn` using its recipe release path. Check for an existing card before writing and preserve unrelated fields. Avoid a second card when the release already created it. Give each its own accurate title, purpose, publisher, version and visibility. T's `credentialSubject.topicRecipe` points to its immutable `#top-nn` topicShape with version, digest, media type, VFS locator and access. Check any relayer verification and shelf approval required by the target registry.

Read both signed records back and verify **both DIDs independently in the domain registry** from a fresh audience session. Verify the Topic shelf and create a fresh Job. A successful card submission with a missing listing is pending. If the second card fails, preserve the first receipt and repair only the missing step. Private distribution needs authorised access and a negative outsider check instead of a public listing.
