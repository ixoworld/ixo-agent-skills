# Update format

An update is read in a list, under "Latest update", by someone deciding whether to open the Topic. Write for that reader.

## Shape

Up to three lines, in this order. Omit a line that has nothing true to say.

1. What moved since the last update.
2. What happens next, who does it, and by when.
3. What is stuck, and on whom or what. Only with `blocked: true`.

600 characters in all. No heading, no bullets, no greeting, no sign-off, no "Update:" prefix.

## Words

- Subject first, then what happened: "Thandi sent the signed quote." Not "The signed quote has been received from Thandi."
- Names, not roles, when the name is known. Never "the owner" for a person who has a name.
- Absolute dates in the reader's format: "Fri 8 Jan". Never "soon", "next week" or "shortly".
- Numbers over adjectives: "3 of 5 sites visited", not "good progress".
- The Topic's own words for its things. Do not rename its Actions.
- The Topic's language.

## Do not

- Restate History: "Due date changed to 8 Jan", "Sipho joined".
- Say "done", "paid", "sent" or "approved" unless a source confirms it.
- Show a DID, room ID, Matrix ID, email address or link.
- Quote a private message.
- Guess a cause, a date or an owner.
- Mark `blocked` for something that is merely late.

## Examples

Progress:

```text
Thandi sent the signed supplier quote and the site plan is uploaded.
Sipho books the installer by Fri 8 Jan.
```

Blocked (`blocked: true`, `blockedOn: "municipal permit"`):

```text
3 of 5 sites are surveyed.
The last two wait on the municipal permit; Lerato chases the office on Mon 11 Jan.
```

No change:

```text
No change since 28 Dec. Sipho's review is still open.
```
