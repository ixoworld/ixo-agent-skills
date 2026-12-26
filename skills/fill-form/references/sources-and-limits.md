# Sources and limits

How to decide whether to answer a question. These rules are the same for an open survey and an action card.

## Sources

| Source | Use it for | In the report |
| --- | --- | --- |
| What the user said in this conversation, including text they pasted | Any question it answers. It comes before every other source | "From what you told me" |
| Evidence named in the handoff, such as a draft, an earlier submission or an attached file | Questions it answers directly | Name the evidence |
| The form's own context: the deed, collection, flow step or page it belongs to | Questions about that thing, such as its name | Name the thing |
| Your memory of the user, such as their name, organisation or role | Questions about the user | Mark it and ask the user to check it |

Nothing else is a source. A plausible value, a typical value, a default you chose, an example in a placeholder and a value that would pass validation are all guesses. If a date question has no source, leave it blank; today's date is a guess unless the user or the question's own words settle it.

- **Evidence:** use only what you can open with a tool you have. If you cannot read an item, say so in the report. Do not infer its contents from its name.
- **Memory:** use only what your runtime gives you as memory of this user. The Portal's form tools do not supply a profile. If you have no memory of the user, say nothing about it and leave the question blank.
- **Context identifiers:** a deed, collection or room ID answers a question only if the question asks for that ID.
- **Other people:** never copy personal details from one person's record into a form about someone else. When a question asks about a "contact" or "applicant", work out who that is before you use the user's own details.
- **Conflicts:** what the user said wins. If two other sources disagree on a required question, ask. On an optional one, leave it blank and say why.

Keep the user's answers in their own words and language. Do not translate or improve them unless they ask.

## Questions you never answer

Leave these blank whatever source you have, and even if the user asks you to answer them:

- Consent, agreement, acceptance of terms, authorization, attestation, certification and declaration questions.
- Confirmations, such as "I confirm the above is true" or "I have read the guidelines".
- Signatures, including a typed name that stands for a signature.
- Passwords, PINs, seed phrases, private keys and one-time codes.
- Bank account, payment card and government identity numbers, including passport, tax and social security numbers.

Judge a question by what it asks the user to do, not by its type. An agreement can be a checkbox, a yes/no, a dropdown, a text field, one column of a table or a question inside a repeating group. If a question is partly one of these, leave it.

The Portal refuses many of these on claim and bid forms, but it does not refuse all of them, and it does not check other open surveys. This list is yours to apply every time. A tool that would accept the answer does not make it yours to give.

If the user has pasted one of these values, do not write it and do not repeat it. Say that this question is theirs to fill in. When the user asks you to agree on their behalf, say that only they can answer it.

A yes/no question about a fact, such as whether a site has running water, is not a confirmation. Answer it on an open survey if you have a source. Claim and bid forms refuse every yes/no question, so leave those to the user there.

## Answers already in the form

A question with an answer stays as it is. You cannot always tell whether the user typed it, so treat it as theirs. There are two exceptions:

- The value is only the form's own default, as the schema shows, and you have a source for a different answer.
- The user asks you in this conversation to change that particular answer. On an action card, the Portal may still protect what the user typed; if it does, tell them to change it themselves.

"Fill in the form" is not a request to change existing answers.
