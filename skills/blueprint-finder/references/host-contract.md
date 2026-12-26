# Blueprint finder host contract

This describes what the skill can expect from the host. It is not a grant of any capability. The tools offered in the current turn, and their live schemas, take precedence over this file.

## Two tool sets in one turn

The skill needs both of these together:

- **The sandbox and the agent runtime**, to run `ixo-jev-search`: `shell`, `search_gateway_authorize` and `sandbox_write_blob`.
- **The Portal's browser tools**, to hand candidates back to the flow, look up an entity's type and ask the person a question.

A host that offers only the sandbox can still search and report in chat. A host that offers only the browser tools cannot search. The skill then says so, and reports the failure to the flow when the handoff allows it.

The skills registry cannot declare that one skill needs another, so the host must make `ixo-jev-search` available with this one. `search_gateway_authorize` comes from the agent runtime, and the `ixo-jev-search` host contract describes it as a change that a runtime has to include. If it is missing, the search cannot be authorised. The person also needs to have allowed search in the Portal.

## The handoff

The envelope travels as `handoff` inside the message's fenced `ixo-context` block. `page` sits beside it in the same block.

| Field | Use |
|---|---|
| `id` | Names this handoff. `return_handoff_result` needs it |
| `intent` | `find` |
| `subject` | `{ kind: "flow-step", roomId, blockId, runId?, actionType?, title? }`. The step that asked. `actionType` says which kind of step: `qi/pod.domain-indexer-lookup` for the purpose step, `qi/pod.domain-single-selection` for the selection step. `title` is that step's own. An older Portal sends the first value for both |
| `ask` | The fixed sentence with the purpose in it |
| `returnTo` | `{ kind: "flow-step", roomId, blockId, expects: "entities", via?: "creator" }`. With `via: "creator"`, the result goes to the flow's creator for review, not straight into the step |
| `context` | `{ purpose, purposeStepId? }`. `purpose` is the purpose on its own. `purposeStepId` is the block id of the purpose step, sent when the selection step asks and exactly one purpose step comes before it. The search does not need it. The selection step's settings, such as a pinned blueprint, a list of allowed ones or a `filter`, are not sent |
| `evidence` | May refer to a receipt when a participant signed the purpose. A reference is not a permission to search and does not widen one |
| `constraints` | With `read-only`, report in chat and hand nothing back |
| `source` | Who wrote `ask`: `user`, `app`, `flow-author` or `system` |

`stage` has no value for a first or a repeated search, so the handoff cannot say which this is.

Three places send this handoff: Find Blueprints in Define Purpose, "Ask Qi to search again" in Select Blueprint, and the lookup a participant signs. The signed lookup asks for the purpose step, always has a `runId`, does not include the signed receipt, and is the only one that sends `via: "creator"`. Each of the three sends the plain sentence instead when the host cannot send a handoff, and an older Portal always does for the signed lookup. After a plain sentence, report in chat only.

**A pinned blueprint** normally means no handoff. When exactly one later Select Blueprint step has a valid pin, Define Purpose only saves the purpose, and the signed lookup only delivers the signed purpose to the flow's creator. Select Blueprint never asks when it is pinned itself. So a handoff that arrives is not pinned as far as the Portal could tell. That is not a guarantee: neither Define Purpose nor the signed lookup counts a pin when several selection steps follow, and an older Portal does not check in either place. A pin is never named in the handoff. If the person or something already read in this chat says one is pinned, say so and do not search. `read_page` can show the settings, but the first read asks the person for approval, so do not call it only for this.

**A restricted list** (`blueprintDids` in the Select Blueprint settings) is not applied by the Portal and is not in the handoff. The search still runs, and the results may include blueprints outside the list.

## Handing the result back

`return_handoff_result` is a Portal browser tool. It takes `{ id, result }` or `{ id, error: { message } }`, with exactly one of `result` and `error`. This describes it as read in the Portal's code before release, so an older Portal will not have it. Follow the live schema where it differs.

- It is offered only in the turn that carries a handoff with a `returnTo` other than `none`. A later message in the same chat, such as "search again" or an answer to a question, does not have it unless it carries a handoff of its own.
- `id` must be the current handoff's `id`.
- For `expects: "entities"`, `result` is an array of 0 to 50 objects. This skill sends up to 8. [candidates.md](candidates.md) has the fields and limits.
- An empty array is valid and means the search ran and nothing matched.
- `error` means the search or lookup itself failed. `message` is 1 to 500 characters after trimming.
- It takes no query or status.
- It succeeds once for each handoff, with a result or an error. The first one accepted stands.
- **An older Portal does not take `error`.** It rejects the call as an invalid argument or `invalid-result`. Do not retry with an empty array. Report the failure in chat and say the step was not updated.

| Code | Meaning | What to do |
|---|---|---|
| `invalid-result` | For a result, the shape or a length is wrong. The message names the first bad entry and its field, such as "Entry 3: name is longer than 200 characters." Entries count from zero, so that is the fourth. An older Portal gives only the limits | Correct that entry once, then stop. With only the limits, check every entry. For an `error`, do not call again |
| `invalid-result`, "Send exactly one of result or error." | Both were sent, or neither | Send the one that applies, once, then stop |
| `already-returned` | A result or an error for this handoff was accepted before | Do not call again |
| `WRONG_HANDOFF` | The `id` is not the current handoff's | Report in chat |
| `unknown-handoff` | The page no longer has this handoff open | Report in chat |
| `not-sent` | The Portal has not marked the handoff as sent | Report in chat |
| `unsupported` | The return target or format is not supported, for example `patch` or a form | Report in chat |

The Portal's tool wrapper adds its own codes: `TOOL_TIMEOUT`, `TOOL_EXECUTION_FAILED`, `BRIDGE_TRANSPORT_UNAVAILABLE` and `DUPLICATE_CALL_SUPPRESSED`, which is the answer to repeating a failed call unchanged. Report in chat for these too. After `TOOL_TIMEOUT`, say you could not confirm the hand-back, not that the step was not updated.

## What happens in the flow

The tool holds the outcome in the open browser page. If the page is reloaded before the Portal passes it on, the outcome is lost. That is why a successful call is "handed back" and not "shown". Where it goes next depends on `returnTo.via`.

### Without `via`: straight into the step

When the flow's room is open and connected in that page, the Portal writes the outcome to one shared map named `entities` and sets the map's query to `context.purpose`. A result sets the status to `ready`. An error empties the results and sets the status to `error`.

The skill never sets a status itself. What Select Blueprint shows on this path:

- **After candidates:** the list to choose from.
- **After an empty array:** "No matching blueprints were returned."
- **After an error:** "The blueprint search failed." Earlier candidates are gone. The step does not show `message`, so the chat reply is where the person learns why.
- **When the hand-back did not succeed:** no change. The step may still say that blueprints will appear when Qi returns them, or show an earlier search's candidates.

### With `via: "creator"`: to the creator for review

The participant's browser forwards the outcome to the creator's device as a private message. Nothing is written to the `entities` map at this point.

- **What is forwarded:** only the `did`, `name` and `summary` of each entry, in the order given. `description` is dropped. If the list is too large for the message (16 KB), a shorter list from the top is sent with the full count.
- **When:** only while the participant's signed request is valid, which is five minutes from signing, and only while they are still on the same flow, run and step with the same purpose. After that, nothing is forwarded.
- **What the participant sees under the step:** "Blueprints sent to the creator for review.", "The creator was told that the Blueprint search failed." or "Couldn’t send the Blueprint results to the creator."
- **What the creator sees after a result:** with the flow open on the device that received the signed request, "{name} sent N Blueprints", the names, and the buttons Dismiss and "Add Blueprints". A shortened list also says "Showing X of N". An empty array arrives as "sent 0 Blueprints".
- **When the creator chooses Add Blueprints:** only then are the candidates written to the map, with the status `ready` and the query set to the purpose. The creator sees "Blueprints added to this step."
- **What the creator sees after an error:** "{name}’s Blueprint search failed.", with Dismiss only. Nothing is written to the map, so earlier candidates in the step are not cleared. `message` is forwarded but not shown, so the chat reply is where the participant learns why.

The creator receives at most one outcome for each signed request. A successful call means only that the Portal holds the outcome and will try to send it. The skill cannot learn whether it arrived, or whether the creator added or dismissed it.

### On both paths

**There is one map per flow, not one per step or run.** A second search in the same flow, by another person or in another run, replaces the first one's candidates for everyone who has it open, and an error clears them. With `via: "creator"`, a search reaches the map only when the creator adds its candidates, and an error never does. The skill cannot prevent a replacement. Do not tell the person that a list is theirs alone, and if they report candidates that do not match their purpose, say another search may have replaced them.

**When no candidates were handed back,** do not say "choose one in Select Blueprint", because the list there is empty or old. The person can search again from the flow, or the template's author can pin a blueprint, which needs its DID: give the DID if they ask for it. Do not use flow or page editing tools to imitate the hand-back.

## Tools that exist

| Tool | Where | Use here |
|---|---|---|
| `return_handoff_result` | Portal browser tool, only in a turn whose handoff asks for a result | Hands back the candidates or the failure. See above |
| `getEntityProfileDomain` | Portal browser tool | Takes `did`. Returns `entityType`, `profile` and `error`. Reads one entity's type |
| `ask_question_card` or `ask_user_question` | Portal browser tool, whichever is offered | One question when there is no purpose. Without either, ask in your reply |
| `search_gateway_authorize`, `sandbox_write_blob` | Agent runtime | One fresh authorisation for each search, as `ixo-jev-search` describes |

## Limits of the search

- **Kind is filtered after the search.** The gateway can filter by type, but `ixo-jev-search` has no option for it. The skill filters at most 20 results, so a blueprint ranked below them is missed. An empty result means none was found, not that none exists.
- **Verification is not reported.** On mainnet the Portal's own blueprint list shows only verified ones from its network. This search neither filters by that nor returns it.

## Out of bounds

This skill does not use any tool that selects a blueprint, runs or completes a step, proposes or creates a domain, stages a domain card, edits a flow or page, requests or grants access, or navigates. Being offered one does not change this.
