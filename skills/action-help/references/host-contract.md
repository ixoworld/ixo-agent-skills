# Action help host contract

This describes what the skill can expect from the Portal host. It is not a grant of any capability. The tools offered in the current turn, and their live schemas, take precedence over this file.

## The handoff

The planned handoff is a `handoff` object inside the message's fenced `ixo-context` block. The skill reads:

| Field | Use |
|---|---|
| `intent` | `explain`, `prepare`, `verify`, `recover` or `receipt`. Picks the starting mode |
| `subject` | A `flow-step` (room, block, run, action type) or an `action-card` (reference). The only field that identifies the action |
| `stage` | Refines the mode |
| `evidence` | References to a run, receipt, transaction or draft, to be read with tools |
| `constraints` | `read-only`, `no-retry`, `no-execute`, `no-submit`. The skill behaves as if all four are set |
| `page` | Where the person is |
| `ask` | The person's own words |

Portal does not send this object yet. The `ixo-context` block exists today, but carries only references the person attached and a composer mode. Until the handoff ships, the skill receives one of these:

- **From a flow step:** the action type's display name and one fixed sentence. No step title, flow, run or error.
- **From a flow run's recovery panel:** a sentence with the action's and the flow's names. No run.
- **From a Topic action:** a sentence with the action's name, plus `actionHelp { actionType, stage, requiresReview }` inside a `compose_topic` context call. That call may name the Topic, but not the run.

A reference in the handoff says what to read. It is not evidence of an outcome.

## Tools that exist

Names, inputs and results as found in Portal's browser tools. A tool may still be missing from a turn.

### `get_action_card`

Takes `cardRef`. Returns `kind`, `cardRef`, `revision`, `status` and `allowedOperations`. A draft whose form or display is available also has `validation` (`valid` and `issues`) and `inputSchema`; a question card has `answered` and `answer`.

When an approval card runs, Portal posts its result into this chat as a message. That message is evidence you can read; the card's status alone is less precise.

The tool does not return the error, the reason a card was cancelled, the receipt or the answers already filled in. An `issues` entry asking to open the step's form means the answers could not be checked, not that they are wrong.

A result with `success: false` carries a `code` and often a `hint`. It says nothing about whether the action took effect. For `invocation_required`, `authentication_required` or `unauthorized`, ask the person to confirm it's them on the card. For `expired` or `not_found`, say the card can no longer be read.

### `list_action_cards`

Takes nothing. `chatCards` lists the cards in this chat, newest first, each with `cardRef`, `kind`, `title`, `status` and `createdAt`, and sometimes `executionRef`. The list is also empty when it could not be read, so an empty list does not prove there are no cards. `cards` lists targets a card could be prepared for; this skill does not prepare one.

### `present_action_card`

Takes `cardRef` and `surface` (`inline`, `panel` or `auto`). Shows a card that already exists. It creates and runs nothing. Useful when the person needs to read the card's own explanation.

### `read_open_page`

Takes nothing. Returns the page's title and address, and its visible text, up to about 12,000 characters. For a chat or thread it returns the last 50 messages instead. A `betterTool` field names a tool that reads that page more fully.

It works only while the person shares the page. It leaves out what is typed in fields, hidden parts, and content inside an editable document, so a flow open for editing may return little or nothing. It never reads settings pages. It returns text, not run data: it can show an outcome only if the page prints one. If the step's status or receipt is not in the text, you have not seen it.

### `read_page`

Takes an optional `roomId`. Returns the open page or flow template as Markdown, with each IXO block's settings as JSON. The first read in a conversation asks the person to approve it. Use it in Explain and Prepare to see how a step is set up.

It reads the document, not the run. Do not take an outcome from it.

### `read_open_topic` and `read_topic`

`read_open_topic` takes nothing and reads the Topic the person asked about from its editor. `read_topic` takes `topicId` or `editSessionId`, and may ask the person to approve the read. Both return the Topic's current draft, revision and people. Neither returns action runs or receipts.

### `list_open_surveys`

Takes an optional `includeSchema`. Returns the forms open on screen with their questions, validators and current answers, except forms that belong to an action card. Useful in Prepare when a step's form is open. Its partner `fill_open_survey` writes answers and is out of bounds here.

### Asking

`ask_question_card` or `ask_user_question`, whichever is offered, asks one question and ends the turn. Without either, ask in your reply.

## Topic conversations offer less

While Topic action help travels through the Topic composer's context call, the turn is limited to asking, identity lookups and Topic tools. `read_open_page` and the action card tools are not offered, so no tool can establish the outcome of a Topic action. Answer "cannot tell" for any run, unless the message itself carries the evidence, and name what the person can check. The Topic tools offered there include ones that stage changes; do not use them to answer a question about an action.

## Proposed tools

None of these exist yet. Use them only when the host exposes them, by the schema it gives.

| Tool | Would give |
|---|---|
| `get_flow_step_run` | One step's run: state, attempts, error, read-back, next attempt time |
| `get_action_receipt` | A receipt by reference |
| `get_transaction` | A transaction's result by hash |
| `describe_action_type` | What an action type does, changes and needs |

They should return only what the signed-in person can already see. With them, "took effect" comes from a completed read-back, a receipt or a successful transaction, and "no effect" from a run that records a refusal before submission. An error with no such record is still "cannot tell".

Without `describe_action_type`, explain an action from the setup and page text you read. Do not fill gaps from the action type's name, above all for cost, permanence or who is affected.

## Out of bounds

This skill does not use `prepare_action_card`, `update_action_card`, `fill_open_survey`, `stage_topic_changes`, `request_access`, `grant_assistant_access`, `navigateToEntity`, or any other tool that prepares, writes, stages, signs, submits, grants access or navigates. Being offered one does not change this.
