# Form tools

What the Portal's form tools take and return. The live tool schemas come first if they differ. None of these tools submits, signs or approves.

## If a tool is missing

The Portal withholds some tools from some runtimes. If you do not have the tool a path needs, say that you cannot fill in this form from here. Do not use editor or block tools instead: they change a page or a form's design, not these answers. You may offer the sourced answers in the chat for the user to enter, naming personal questions without their values.

## Open survey

**`list_open_surveys`** returns `surveys`, and `actionCardForms` when claim or bid forms are bound to an action card. It includes the full schema unless you pass `includeSchema: false`; keep the schema when you are about to fill. Each survey has:

- `id`, `title`, `readonly`, and `context`, such as the deed, collection, block and page it belongs to.
- `questions`, each with `name`, `type`, `title`, `description`, `isRequired`, `visible`, `readOnly` and, where they apply, `inputType` and `choices` as `{ value, text }`.
- `currentAnswers`, as they stand now. They do not say who entered them.

Entries in `actionCardForms` have only `surveyId` and `title`. You cannot read their questions here.

**`fill_open_survey`** takes `surveyId` and `answers`: one JSON string of an object keyed by question `name`, not by title. It writes into the open form at once. It returns:

- `applied`: what was written. Count from this.
- `rejected`: `{ field, reason }` for each answer it did not write. The others were still written.
- `validation`: messages from the form's own checks, including required questions that are still blank.

If a survey is `readonly`, do not write to it. Say that it is open for viewing only.

### Writing each type

| Question | Write |
| --- | --- |
| Text, comment | A string. For a number, date, email or phone `inputType`, use that format |
| Single choice | The choice's `value`, not its `text` |
| Multiple choice | A list of choice values |
| Rating | One of the rating's own values |
| Repeating group or table | The whole structure under the outer question's name, using the nested names from the schema. If part of it has no source or is never yours to answer, leave that part out and say so |
| File, signature | Nothing |

If `choicesByUrl.loaded` is false, the choices have not arrived. List the form once more; if they are still missing, leave the question to the user.

If an answer controls whether others are visible, write it first, list the form again, then answer what appeared.

## Action card

**`list_action_cards`** returns `cards`, the steps you can prepare, each with a `targetHandle`, `kind`, `title` and `description`. It also returns `chatCards`, the cards already in this chat, each with a `cardRef`, `kind`, `title` and `status`.

Match the form to a step by its title: the open form's title usually contains the step's title. If two steps could match, ask. Never pick by position in the list.

1. **Look for an existing draft.** If the handoff's subject is an `action-card`, use its `reference` as the `cardRef`. Otherwise look in `chatCards` for a draft of this step. If there is one, read it with `get_action_card` and go to step 3.
2. **Prepare the draft.** Call `prepare_action_card` with the `targetHandle`, a new UUID as `requestId`, and `values`, one JSON string keyed by question name. You usually do not know the question names yet. In that case pass `"{}"`; never guess names. The result has `cardRef`, `revision`, `status`, `validation` and the form's `inputSchema`.
3. **Propose the answers.** Read the questions in `inputSchema`, decide each one, then call `update_action_card` with the `cardRef`, a new UUID as `requestId`, `expectedRevision` set to the latest `revision`, and `patch`, one JSON string of the answers.
4. **Check the result.** Report from the last successful call. `validation.issues` lists what the form still needs.

If a draft exists but no result gives you its `inputSchema`, use `present_action_card` to show it again. If you still cannot see the questions, say so; do not guess names.

The card does not tell you what the user has already typed into its form. The Portal protects those answers: it refuses the whole call and names the question. Leave that question out and send the rest.

`newClaim: true` starts another claim on a step that already has a submitted one. Set it only when the user asked for another claim. Never set it to retry, or because a prepare was refused.

## When a call fails

| Result | Do |
| --- | --- |
| `ACTION_CARD_BOUND` | You are on the wrong path. Switch to the action card |
| `rejected` names a question | Report it. The other answers were written |
| A card call says a question cannot be pre-filled, or to preserve an existing answer | Nothing in that call was written. Remove that question and send the rest with a new `requestId` |
| `stale_revision` | The card changed. Read it with `get_action_card`, then try once more with its current revision |
| `already_submitted`, `not_a_draft` | Nothing was filled. Tell the user what the result says. Do not prepare another card |
| `invocation_required`, `authentication_required`, `unauthorized` | Ask the user to confirm on the card, then wait |
| `outcome: "unknown"`, or a timeout | The write may have landed. Read the form or card again before you do anything else, and do not repeat the call blindly |
| The survey is no longer open | Ask the user to open it again |
| Any other failure with a `hint` | Follow the hint. If it says not to retry, stop and tell the user |

Use a new `requestId` for each different write. Reuse one only to retry exactly the same call.

## Asking the user

You have one of two ask tools, `ask_question_card` or `ask_user_question`, depending on the runtime. Use it for the one question that blocks you: which form, or which of two sources. After `ask_question_card`, end your turn; the answer arrives as a later message. With neither tool, ask in the chat. Never ask the user to give you an answer from the never-answer list.
