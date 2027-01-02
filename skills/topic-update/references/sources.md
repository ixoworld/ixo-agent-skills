# Sources

What counts as evidence for a progress update, strongest first. A claim needs at least one source from rows 1 to 5.

| # | Source | `kind` | `ref` | Counts as evidence of |
| --- | --- | --- | --- | --- |
| 1 | Action state and Flow runs from the Topic read | `action`, `flow` | Action or run id | What is done, what waits, and on whom |
| 2 | The Topic's Discussion | `discussion` | Matrix event id | What members said they did, will do, or need |
| 3 | Files and links on the Topic | `file` | File id or name | That a deliverable exists, and its date |
| 4 | Gmail | `gmail` | Message id | Commitments, deliveries and replies from people outside the room |
| 5 | Slack | `slack` | Channel id and message timestamp | The same, from a connected workspace |
| 6 | Agent memory | `memory` | Memory id | Nothing on its own. Use it to know where to look |

## Reading rules

- The Topic read is the authority on state. When an email says "done" and the Action is still open, report the work as done and the Action as not yet marked; do not say the Action is complete.
- Prefer the later and more direct source. A person's own message outranks a third party's summary of it.
- A forwarded or quoted message is evidence of the original only when the original's sender and date are visible.
- An automated notification (a calendar invite, a CI mail, a bot post) is evidence that the event occurred, not that a person agreed to anything.
- Match on the Topic's title and keywords, then confirm by people: a result that mentions the title but none of the Topic's people is usually another matter. Leave it out.
- Never widen a search to the whole mailbox or workspace. If the planned query returns nothing, report nothing.

## Privacy

- Keep only the reference, the date, the sender's name and a paraphrase. Do not keep message bodies in the result.
- The evidence record stores a hash of each reference, so a source can be proven later without publishing it.
- Never include in the draft anything from a source marked confidential, legal, HR or personal.
