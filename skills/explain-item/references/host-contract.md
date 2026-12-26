# Explain item host contract

This describes what the skill can expect from the Portal host. It is not a grant of any capability. The tools offered in the current turn, and their live schemas, take precedence over this file.

## How the skill is chosen

Portal has a table that picks a skill from a handoff's intent and subject. **It has no entry for this skill.** Until it does, a handoff loads this skill only when its caller names it in `handoff.skill`. Otherwise it is chosen from its description, as with any typed message.

Recommended entries: `explain` with `list-item`, `explain` with `entity`, and `explain` with `transaction`. `resolve-error` with `transaction` already goes to `error-resolver` and should stay there.

## The handoff

A `handoff` object inside the message's fenced `ixo-context` block. The same envelope travels as turn metadata named `qiHandoff`.

| Field | Use |
|---|---|
| `intent` | `explain` |
| `subject` | `list-item` with `list`, `id` and optional `title`; `entity` with `did` and optional `title`; or `transaction` with `hash` and optional `network` |
| `ask` | The words shown to the person as their message, if the caller wrote any |
| `context` | A free object. The row can travel here |
| `evidence` | Items of kind `ref` (a run, action card, receipt, transaction or draft) or `inline` (an error, form answers or a draft, as text). There is no kind for a row |
| `source` | Who wrote the request: `user`, `app`, `flow-author` or `system`. An app's `ask` is the app's text, not the person's |
| `constraints` | Behave as if `read-only`, `no-execute`, `no-retry` and `no-submit` are set, whether or not they are listed |

`page` (`title`, `address`) sits beside `handoff` in the block. It says where the person is, not which item they chose.

The contract sets no key for the row. Recommended: `context.row`, holding the fields the list shows, and `context.question`, holding `what`, `status`, `role`, `compare` or `news`. A code must not go in `ask`, because Portal shows `ask` as the person's message. Accept a row under another key if it is plainly this item's. If the row's id differs from the subject's, ask which is meant.

A handoff can arrive without a row. An id and a list name still say which item is meant, so do not ask; look it up if a tool can, or say what you cannot see.

## What arrives today

No list sends a handoff yet. A press sends plain text:

- **A list item's panel:** a fixed English sentence. Transactions put in the hash or the technical type; DAO members and linked resources a name; subscriptions the subscriber's name when there is one. The rest say "this claim", "this DAO" and so on, or ask something general.
- **An entity's page:** "What's new with …?" and a request for insights, facts or background, each with the entity's name and no id. For the second, give what the profile says; do not add background from general knowledge as fact.

A message may also carry `page` in its `ixo-context` block when the person shares the page.

## Tools that exist

Names, inputs and results as found in Portal's browser tools. A tool may still be missing from a turn.

| Tool | Input | Returns | Limits |
|---|---|---|---|
| `findEntity` | `name` | `candidates` (`did`, `name`, `entityType`, `bookmarked`), `needsUserChoice`, `found` | Matches part of a name, among entities loaded in this session and the person's bookmarks only. Not found does not mean it does not exist. A single candidate may still be a different entity whose name contains the words; check it |
| `getEntityProfileDomain` | `did` | `entityType`, `entityName` (this portal's word for the type, per language), `profile` (name, description, brand, location and so on) or `null`, `error` | No status, dates, members or activity |
| `getResources` | `did` | `resources`, grouped by format, with description, type, link and access | Leaves out files in other formats, so a count is not a total. Use it only when they ask for the documents |
| `getOntology` | nothing | `entityNames`: this portal's words for each type, singular and plural, per language | Names only, not explanations |
| `read_open_page` | nothing | The page's title, address and visible text | See below |
| `ask_question_card` or `ask_user_question` | one question | The person's answer | Use whichever is offered. Without either, ask in your reply |

**Always pass `did`.** Without it, `getEntityProfileDomain` and `getResources` read the entity whose page is open. For a list item that is usually the list's owner, not the item.

`getResources` and `read_open_page` are not offered while a Topic is being composed.

### `read_open_page` does not give the selected row

It works only while the person shares the page. It skips the list an open item was chosen from, anything inside an editable document, and what is typed in fields. A list block sits inside a document, so while that document can be edited its rows are missing. Where rows do appear, they are plain text with nothing to mark the selected one, cut at about 12,000 characters.

Use it only when the person has told you a name or detail to look for in that text. It then counts as your one lookup. Never pick a row from it yourself.

## Proposed tools

Neither of these exists. Use them only when the host exposes them, by the schema it gives, and do not mention them otherwise.

| Tool | Would give |
|---|---|
| `get_selected_item` | The row selected now. Mainly for a follow-up after the person selects something else |
| `get_chain_record` | One transaction, claim, proposal or validator by kind and id |

When `get_chain_record` is offered, it is the one lookup for those kinds. Nothing gives an entity's dated activity, so "What's new?" has no source until the host exposes one.

## Out of bounds

This skill does not use `navigateToEntity`, `draft_chat_message`, `request_access`, `grant_assistant_access`, `fill_open_survey`, any tool that prepares or updates an action card, any tool that stages, writes or publishes, or any other tool that changes something or moves the person. Being offered one does not change this.
