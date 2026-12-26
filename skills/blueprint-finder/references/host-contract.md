# Blueprint finder host contract

This describes what the skill can expect from the host. It is not a grant of any capability. The tools offered in the current turn, and their live schemas, take precedence over this file.

## Two tool sets in one turn

The skill needs both of these together:

- **The sandbox and the agent runtime**, to run `ixo-jev-search`: `shell`, `search_gateway_authorize` and `sandbox_write_blob`.
- **The Portal's browser tools**, to hand candidates back to the flow, look up an entity's type and ask the person a question.

A host that offers only the sandbox can still search and report in chat. A host that offers only the browser tools cannot search. The skill then says so and hands nothing back.

The skills registry cannot declare that one skill needs another, so the host must make `ixo-jev-search` available with this one. `search_gateway_authorize` comes from the agent runtime, and the `ixo-jev-search` host contract describes it as a change that a runtime has to include. If it is missing, the search cannot be authorised. The person also needs to have allowed search in the Portal.

## The handoff

The envelope travels as `handoff` inside the message's fenced `ixo-context` block. `page` sits beside it in the same block.

| Field | Use |
|---|---|
| `id` | Names this handoff. `return_handoff_result` needs it |
| `intent` | `find` |
| `subject` | `{ kind: "flow-step", roomId, blockId, runId?, actionType?, title? }`. The step that asked. `title` is that step's, which may be the purpose step or the selection step. `actionType` is the same for both |
| `ask` | The fixed sentence with the purpose in it |
| `returnTo` | `{ kind: "flow-step", roomId, blockId, expects: "entities" }` |
| `context` | `{ purpose }`, the purpose on its own. It is free-form, so also look for `pinnedBlueprintDid`, `blueprintDids` and `filter`, which are the names the Select Blueprint step uses for its settings. The Portal does not send them today |
| `evidence` | May refer to a receipt when a participant signed the purpose. A reference is not a permission to search and does not widen one |
| `constraints` | With `read-only`, report in chat and hand nothing back |
| `source` | Who wrote `ask`: `user`, `app`, `flow-author` or `system` |

`stage` has no value for a first or a repeated search, so the handoff cannot say which this is.

Two places send this handoff: Find Blueprints in Define Purpose, and "Ask Qi to search again" in Select Blueprint. Both send the plain sentence instead when the host cannot send a handoff. The lookup a participant signs always sends the plain sentence, without the flow, the step or the signed receipt. After a plain sentence, report in chat only.

A pinned blueprint may therefore go unseen. Select Blueprint does not ask for a search when one is pinned, and ignores the map; Define Purpose can still ask. Use the step's settings if the handoff has them or you have already read them in this chat. `read_page` can show them, but the first read asks the person for approval, so do not call it only for this.

## Handing the result back

`return_handoff_result({ id, result })` is a Portal browser tool. This describes it as read in the Portal's code before release, so an older Portal will not have it. Follow the live schema where it differs.

- It is offered only in the turn that carries a handoff with a `returnTo` other than `none`. A later message in the same chat, such as "search again" or an answer to a question, does not have it unless it carries a handoff of its own.
- `id` must be the current handoff's `id`.
- For `expects: "entities"`, `result` is an array of 0 to 50 objects. This skill sends up to 8. [candidates.md](candidates.md) has the fields and limits.
- An empty array is valid and means nothing matched.
- It takes no query, status or error. **A failed search cannot be reported through it.**
- It succeeds once for each handoff. The first accepted result stands.

| Code | Meaning | What to do |
|---|---|---|
| `invalid-result` | The shape or a length is wrong. The message gives the limits but not which entry broke them | Check every entry, correct once, then stop |
| `already-returned` | A result for this handoff was accepted before | Do not call again |
| `WRONG_HANDOFF` | The `id` is not the current handoff's | Report in chat |
| `unknown-handoff` | The page no longer has this handoff open | Report in chat |
| `not-sent` | The Portal has not marked the handoff as sent | Report in chat |
| `unsupported` | The return target or format is not supported, for example `patch` or a form | Report in chat |

The Portal's tool wrapper adds its own codes: `TOOL_TIMEOUT`, `TOOL_EXECUTION_FAILED`, `BRIDGE_TRANSPORT_UNAVAILABLE` and `DUPLICATE_CALL_SUPPRESSED`, which is the answer to repeating a failed call unchanged. Report in chat for these too. After `TOOL_TIMEOUT`, say you could not confirm the hand-back, not that the step was not updated.

## What happens in the flow

The tool holds the result in the open browser page. When the flow's room is open and connected there, the Portal writes the result to one shared map named `entities`, sets its status to `ready` and sets its query to `context.purpose`. If the page is reloaded first, the result is lost. That is why a successful call is "handed back" and not "shown".

The skill never sets a status. The Select Blueprint step can show `searching` and `error`, but nothing in the Portal writes them:

- **After candidates:** the list to choose from.
- **After an empty array:** "No matching blueprints were returned."
- **After a failed search:** no change. The step may still say that blueprints will appear when Qi returns them, or show an earlier search's candidates. The chat reply is the only place the person learns that it failed.

**There is one map per flow, not one per step or run.** A second search in the same flow, by another person or in another run, replaces the first one's candidates for everyone who has it open. The skill cannot prevent this. Do not tell the person that a list is theirs alone, and if they report candidates that do not match their purpose, say another search may have replaced them.

**When nothing was handed back,** do not say "choose one in Select Blueprint", because the list there is empty or old. The person can search again from the flow, or the template's author can pin a blueprint, which needs its DID: give the DID if they ask for it. Do not use flow or page editing tools to imitate the hand-back.

## Tools that exist

| Tool | Where | Use here |
|---|---|---|
| `return_handoff_result` | Portal browser tool, only in a turn whose handoff asks for a result | Hands the candidates back. See above |
| `getEntityProfileDomain` | Portal browser tool | Takes `did`. Returns `entityType`, `profile` and `error`. Reads one entity's type |
| `ask_question_card` or `ask_user_question` | Portal browser tool, whichever is offered | One question when there is no purpose. Without either, ask in your reply |
| `search_gateway_authorize`, `sandbox_write_blob` | Agent runtime | One fresh authorisation for each search, as `ixo-jev-search` describes |

## Limits of the search

- **Kind is filtered after the search.** The gateway can filter by type, but `ixo-jev-search` has no option for it. The skill filters at most 20 results, so a blueprint ranked below them is missed. An empty result means none was found, not that none exists.
- **Verification is not reported.** On mainnet the Portal's own blueprint list shows only verified ones from its network. This search neither filters by that nor returns it.

## Out of bounds

This skill does not use any tool that selects a blueprint, runs or completes a step, proposes or creates a domain, stages a domain card, edits a flow or page, requests or grants access, or navigates. Being offered one does not change this.
