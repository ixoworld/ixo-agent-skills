# Access help host contract

What this skill can expect from the Portal host. It is not a grant of any capability. The tools offered in the current turn, and their live schemas, take precedence over this file.

## The handoff

The handoff is a `handoff` object inside the message's fenced `ixo-context` block, and the same object is in the turn's metadata as `qiHandoff`. In the block, `page` sits beside `handoff`, not inside it. Portal attaches this skill by default when `intent` is `access` and `subject.kind` is `flow` or `flow-step`.

| Field | Use |
|---|---|
| `intent` | `access` |
| `subject` | `flow` (`roomId`, `title`) or `flow-step` (`roomId`, `blockId`, and sometimes `runId`, `actionType`, `title`). A `topic` subject is possible, but does not attach this skill by itself |
| `stage` | None of its values means "checked" or "blocked". Do not expect it to say which question is asked |
| `ask` | The request in words |
| `source.kind` | Who wrote `ask`: `user`, `app`, `flow-author` or `system`. `system` marks a result from Portal, not a new request |
| `evidence` | A list. A `ref` item points to a `run`, `action-card`, `receipt`, `transaction` or `draft`. An `inline` item carries disclosed text of an `error`, `form-answers` or `draft` |
| `context` | Free-form extra detail |
| `constraints` | Any of `read-only`, `no-execute`, `no-retry`, `no-submit`, `review-first`. Behave as if `no-execute`, `no-retry` and `no-submit` are always set |
| `page` | The title and address of the page |

The contract has no field for a permission check. If a page sends one, look for it in `context` or in an inline `error`. The page itself holds `status`, `failureCode`, `reason`, `source`, who acted, who asked, the chain and the time. Use only those that arrive. An `evidence` reference says what could be read; it is not a finding.

There is no constraint for "do not request access". That wish arrives in the sentence, as "leave any request or approval to me".

## Without a handoff

The access buttons do not send a handoff yet. They send one sentence:

| From | Sentence | What it does not tell you |
|---|---|---|
| Who was allowed, when the check is unavailable | "A completed flow action is recorded, but its authority check is unavailable. Help me verify the recorded permission without repeating the action." | The action, the flow, who acted, the reason |
| Who was allowed, when it is not verified, including Grant cancelled | "A completed flow action is recorded, but its proof did not verify permission. Help me understand what to check without repeating the action." | The same, and whether a grant was cancelled |
| A flow run's Access view | "Help me resolve access for [action] in the flow [flow]." | Whether the check failed or access is missing, whose access it is, who the owner is |
| A Topic, to request an action | "Help me understand what access is needed to request "[action]" on this Topic. Leave any request or approval to me." | The reason the Topic panel shows |
| A Topic, to connect a flow | "Help me connect a flow to this Topic and explain what access it needs. Leave any approval to me." | Which flow |

The person may use Portal in another language, so go by meaning. In the Access view, Ask Qi appears when access could not be checked or when Portal cannot message the owner, so expect to know little.

Read the page. Then say what you still cannot establish: usually the reason for a failed check, or who the owner is. Do not fill it in.

## Tools that exist

Names and results as found in Portal's browser tools. A tool may be missing from a turn.

### `read_open_page`

Takes nothing. Returns the page's title, address and visible text, or a chat's last 50 messages. It works only while the person shares the page, and never reads settings pages. The Who was allowed panel and the Access view print a status, names and buttons, but not the checker's reason or its code. A `betterTool` such as `read_page` reads the flow's document, not a permission check.

### `draft_chat_message`

Takes `text` and `chat` (a name, or a `roomId` this tool returned). Shows the message as a card with Edit and Send. Nothing is sent until the person presses Send. With `chat` empty it uses the chat, thread or Topic open beside you. It reaches only chats the person is already in, and does not start one.

- `shown-as-a-card`: check that the chat it returned is the owner's.
- `chat-not-found`, `no-chat-open`: give the text in your answer.
- `several-chats`: ask which one, then call again with its `roomId`.
- `read-only-chat`: the person cannot write there.

It is offered only where the host shares the open page.

### `request_access`

Asks for access for you, the assistant in this conversation. It cannot name anyone else. Takes `kind`, `reason`, and `app` for an app.

- `document_write`: the document the person has open. Shows a card and waits for the answer.
- `app`: one of the person's connected apps, for this conversation only. Not available in shared rooms. It may return `awaiting_approval` at once, or `directory-opened` when the app must be connected first.

Other results: `granted`, `already-granted`, `declined`, `timeout`, `cancelled`, `busy` (another request is open), `unavailable`, `invalid`, `failed`. Only the first two are access.

### `grant_assistant_access`

Asks for write access for you to the document the person has open, in a dialog rather than a card. It refuses any other document and any other assistant. If the person says no, the result has `success: true` with `granted: false`. Read `granted`, not `success`. `insufficient_user_power` means the person cannot give it, and only an owner of the document can.

Both document routes invite you to the document if needed and let you edit it until someone removes you. Neither asks for reading access; `read_page` and `read_topic` ask for their own approval.

### `connect_plugin`

Switches on one of the person's apps, with their approval. Use `request_access` instead, because it carries your reason.

### Asking

`ask_question_card` or `ask_user_question`, whichever is offered.

## Topic conversations offer less

While a Topic question travels through the Topic composer, the turn has only asking, identity lookups and Topic tools. `read_open_page`, `draft_chat_message`, `request_access` and `grant_assistant_access` are not offered. Answer from the sentence and what the Topic tools return, and say what you cannot see.

## Proposed tools

Neither exists yet. Use them only when the host exposes them, by the schema it gives.

| Tool | Would give |
|---|---|
| `get_step_authority` | One step's permission check: status, whether the check was unavailable, reason, code, who acted, who asked, the chain and the time |
| `describe_action_access` | What an action needs, whose access it is, who the owner is, and what the signed-in person can do about it |

They should return only what the signed-in person can already see. They read; they do not grant, request or run.

## Out of bounds

No tool that grants, revokes or requests access between people, approves a flow, assigns a person, or prepares, submits or runs an action. No browser automation to press Approve flow, Grant access, Manage access, Retry or Check again: those are the person's.
