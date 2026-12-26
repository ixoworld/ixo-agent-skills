# Blueprint finder host contract

This describes what the skill can expect from the host. It is not a grant of any capability. The tools offered in the current turn, and their live schemas, take precedence over this file.

## Two tool sets in one turn

The skill needs both of these together:

- **The sandbox and the agent runtime**, to run `ixo-jev-search`: `shell`, `search_gateway_authorize` and `sandbox_write_blob`.
- **The Portal's browser tools**, to return candidates to the flow, look up an entity's type and ask the person a question.

A host that offers only the sandbox can still search and report in chat. A host that offers only the browser tools cannot search. The skill then says so and finishes at `error`.

The skills registry cannot declare that one skill needs another, so the host must make `ixo-jev-search` available with this one. `search_gateway_authorize` comes from the agent runtime, and the `ixo-jev-search` host contract describes it as a change that a runtime has to include. If it is missing, the search cannot be authorised. The person also needs to have allowed search in the Portal.

## The handoff

The envelope travels as `handoff` inside the message's fenced `ixo-context` block. `page` sits beside it in the same block.

| Field | Use |
|---|---|
| `intent` | `find` |
| `subject` | `{ kind: "flow-step", roomId, blockId, runId?, actionType?, title? }`. Which flow the results belong to |
| `ask` | The purpose, or today's fixed sentence with the purpose in it |
| `returnTo` | `{ kind: "flow-step", roomId, blockId, expects: "entities" }` |
| `context` | A free-form object. Look for `pinnedBlueprintDid`, `blueprintDids` and `filter`, which are the names the Select Blueprint step uses for its settings |
| `evidence` | May refer to a receipt when a participant signed the purpose. A reference is not a permission to search and does not widen one |
| `constraints` | With `read-only`, report in chat and do not write |
| `source` | Who wrote `ask`: `user`, `app`, `flow-author` or `system` |

`stage` has no value for a first or a repeated search, so the handoff cannot say which this is.

Write only to a room the handoff names. Report in chat only when `subject` has no `roomId`, when `returnTo` names a different room from `subject`, or when `returnTo` is `none` or expects something other than `entities`.

At the time of writing, the three places that ask for blueprints still send a plain sentence: Define Purpose, "Ask Qi to search again" in Select Blueprint, and the lookup a participant signs. None of them sends the flow, the step, the settings or the signed receipt, so the skill reports in chat only.

A pinned blueprint may therefore go unseen. Select Blueprint does not ask for a search when one is pinned, and ignores the map; Define Purpose can still ask. Use the step's settings if the handoff has them or you have already read them in this chat. `read_page` can show them, but the first read asks the person for approval, so do not call it only for this.

## The entities map

The next step reads one shared map named `entities` on the flow's document:

| Key | Value |
|---|---|
| `query` | The query being run. Shown while searching |
| `results` | The candidates, best first. See [candidates.md](candidates.md) |
| `status` | `idle`, `searching`, `ready` or `error` |
| `updatedAt` | An ISO timestamp, set on every write. The step uses it to tell a new search from an old one |

What the step shows:

- `searching`: a spinner with the query, and no button to search again. A search left there blocks the step.
- `ready` with no results: "No matching blueprints were returned."
- `error`: "The blueprint search failed." Earlier results are hidden, though they stay in the map.
- `ready` with results: the list to choose from.

**There is one map per flow, not one per step or run.** A second search in the same flow, by another person or in another run, replaces the first one's candidates for everyone who has it open. Two at once can show one search's query with the other's outcome. The skill cannot prevent this. Do not tell the person that a list is theirs alone, and if they report candidates that do not match their purpose, say another search may have replaced them.

## Writing the map

No tool that writes this map exists in the Portal. The Portal only reads it, and none of its browser tools writes it. The flow and page editing tools change blocks and steps, not this map: do not use them to imitate a write.

`return_handoff_result` is a proposed tool that would take the result by handoff `id`, with the Portal checking its shape and writing the map. It is not in the Portal's handoff code. Use it, or another tool that states it writes a flow's blueprint candidates, only when the host exposes it, by the schema it gives.

- If the tool can report progress, write `searching` first. If it takes only a final result, return the final one.
- Send `query` and `updatedAt` if the tool accepts them.
- For `error`, leave `results` as they were unless the schema requires them.

**Without a write tool, the flow cannot show the result.** Report the candidates in chat and say the step was not updated. Do not say "choose one in Select Blueprint", because the list there is empty or old. The person can describe the purpose again when the connection exists, or the template's author can pin a blueprint, which needs its DID: give the DID if they ask for it.

## Tools that exist

| Tool | Where | Use here |
|---|---|---|
| `getEntityProfileDomain` | Portal browser tool | Takes `did`. Returns `entityType`, `profile` and `error`. Reads one entity's type |
| `ask_question_card` or `ask_user_question` | Portal browser tool, whichever is offered | One question when there is no purpose. Without either, ask in your reply |
| `search_gateway_authorize`, `sandbox_write_blob` | Agent runtime | One fresh authorisation for each search, as `ixo-jev-search` describes |

## Limits of the search

- **Kind is filtered after the search.** The gateway can filter by type, but `ixo-jev-search` has no option for it. The skill filters at most 20 results, so a blueprint ranked below them is missed. An empty result means none was found, not that none exists.
- **Verification is not reported.** On mainnet the Portal's own blueprint list shows only verified ones from its network. This search neither filters by that nor returns it.

## Out of bounds

This skill does not use any tool that selects a blueprint, runs or completes a step, proposes or creates a domain, stages a domain card, edits a flow or page, requests or grants access, or navigates. Being offered one does not change this.
