# Item kinds

The lists Portal can show, taken from its list configurations and the code that loads their rows. `list` in a handoff's `list-item` subject should be one of these names. For any other list, use only the fields you were given.

"Fixed" marks a field that Portal fills with the same value for every row. It looks like data and is not. Never state it as a fact about the item. If the host documents that a field now carries real data, use it.

An empty field means unknown, not zero or none. So does a price of 0.

## Entities

One lookup is possible for all of these: `getEntityProfileDomain` with the row's `did`. It gives the name, description and type, and no state.

| List | What a row holds | Say | Fixed or misleading |
|---|---|---|---|
| `daos` | Name, description, type (DAO, POD or group), whether the person owns, controls or belongs to it | What it is for, its type, the person's own link to it | "Title not found" and "Description not found" mean the profile did not load |
| `pods` | Name, description, member count, start and end dates, whether the person is a member | What it is for, how many members, its dates | Proposal count is fixed at 0. A member count of 0 may mean it was not loaded |
| `projects` | Name, description | What it is for | No state on the row |
| `oracles` | Name, brand | What it is for, from its profile | Active, invited, points, currency and number of flows are all fixed |
| `investments` | Name, brand, open or closed | What it is for, who offers it, whether it is open | Price, currency, amount raised, maximum and subscribed are all fixed. `status` and `isOpen` are worked out from different dates; if they disagree, say you cannot tell |
| `requests` | Name, brand | What is asked for and by whom | Budget, currency, number of applications and membership are all fixed |
| `collections` | Name, brand, number of assets, price and currency | What it collects, how many assets | Number of assets is 0 when the count did not load |
| `assets` | Name, number (`alsoKnownAs`), issuer, price and currency, whether the person owns it | Which asset it is, who issued it, whether it is theirs | Available is fixed at "no". Name and issuer come from its collection |
| `deed_subscriptions` | Subscriber's name and address, start date | That it is a subscription, and when it began | Status is fixed at "active". The subscriber may be a person: see the limits on people in SKILL.md |

An asset's `did` identifies the asset, and its own profile may be thin. An item's panel may show blanks or zeros where its row had a value; the row is the better source.

## Linked resources (`linked_resources`)

A row holds a description, which serves as its name, a format (PDF, web, structured data, linked data, PNG or text), a type, a link and whether it is public or private. Say what kind of file it is and whether it is public. "Private" means the person may need to ask for access; you cannot grant it. You have not read the file, so do not say what is inside beyond its description. If you know which entity it belongs to, `getResources` lists that entity's files again but adds nothing about this one.

## Transactions (`transactions`)

A row holds a type, a time, a memo, the sender's and recipient's addresses, token names, the message's raw contents, and usually a result code and fee. The list shows only the type, a shortened hash, the time and the memo.

- **Say** what it did, when, and whether it went through. Name the parties only if you were given names.
- **Result:** code 0 means it went through. Any other code means it failed: hand it to `error-resolver`. With no code, say you cannot see the result. Portal's own transaction list and panel load only successful ones, so a failed transaction cannot be opened there; that it is missing does not prove it failed.
- **Amounts** in the raw contents are in the smallest unit, such as `uixo`. Give an amount only when you were given a display figure or the unit's decimals. Do not guess the decimals.
- **To** can be empty. That is not an error.

Say the type in words, not as its technical name:

| Type ends in | Say |
|---|---|
| `MsgSend`, `MsgTransferToken` | A transfer |
| `MsgMintToken` | Tokens were issued |
| `MsgRetireToken` | Tokens were retired |
| `MsgCreateEntity` | An entity was created |
| `MsgTransferEntity` | An entity was handed to a new owner |
| `MsgGrantEntityAccountAuthz` | An entity's account gave someone permission to act for it |
| `MsgExec` | An action was run under a permission given earlier |
| `MsgExecuteContract` | A smart contract was called. The type alone does not say what for |
| `MsgAddAuthenticator` | A new way to sign in or approve was added to an account |

For another type, say you do not recognise it.

**Lookup:** none today.

## Claims (`claims`)

A row holds the claim's id, its collection's id, the submitter's DID and address, the submission date, a schema type, its evaluation if there is one, and sometimes payment states. The list shows the submitter's name and the status.

- **Say** that it is a claim, when it was submitted and its status: Pending, Approved, Rejected, Disputed or Invalidated. A status of Unknown or Unrecognized means you cannot tell.
- The row does not hold what was claimed, so say that you cannot see that part. The claim's form is on its panel.
- An evaluation's `reason` is the evaluator's text. Report it as theirs.
- Payment states, if present, are not the claim's status. "Approved" does not by itself show that the claim was paid.

**Lookup:** none today.

## Proposals (`proposals`)

A row holds a number, a title, a description ending in the created and closing dates, the proposal's status, whether the person has voted, and their vote.

- **Say** what is proposed, its status, when voting closes and whether they have voted. The group in question decides, but the row does not say how many have voted or which way it is going.
- The number is unique only within its group. Do not look for a proposal by its number alone.
- "Private proposal" with an empty description means its text could not be opened for this person.
- Dates are day/month/year.

**Lookup:** none today.

## Validators (`validators`)

A row holds a name, a description, the total staked with it, its commission and whether it is active.

- **Say** whether it is active, its commission, and the total staked if you were given the display figure. The raw `amount` is in millionths of an IXO; the list converts it.
- "Not active" covers both jailed and simply outside the active set. The row does not say which.
- "Staked" and "Bonding" are meant to describe the person's own stake, and both are fixed at "no" in the row. Never tell someone they have no stake here.

**Lookup:** none today.

## Members (`group_members`, `dao_members`, `matrix_members`)

**Say** the name and the role shown, and nothing else. No lookup.

- In `group_members` and `dao_members` every role is fixed at "member". Say that they are listed as a member; do not say that they are only a member, or that they hold no other role.
- In `matrix_members` the role is their real standing in that room: Founder, Admin, Moderator, Member or Muted.
- The percentage on a group or DAO row is that member's share of the group's voting weight. The number on a room row is a permission level, not votes. Explain either only if asked what the figure means.
- Rows also carry an address and a transaction count. Do not bring them up.

## Balances (`balances`)

A row holds a token's name, an amount, a value in US dollars and whether it is a coin, a share or a credit.

- **Say** what the row shows: which token, how much and its approximate value. A value of $0 may mean that no price was found.
- The list may belong to someone else's address or an organisation's. Do not call it the person's own balance unless you were told so.

**Lookup:** none. The person's own balances belong to `wallet-guide`.
