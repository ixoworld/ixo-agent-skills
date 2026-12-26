# Failure codes

Read this when you were given a failure code or a checker's reason. It covers every code in `ChainFailureCode`, traced from Portal's `signedChain.ts` and `actionAuthority.ts` (`develop` at `12355587e7`). If a code is not here, use its reason as written and do not work out a meaning from its name.

## How to use it

- **The reason decides, not the code.** Several codes cover more than one situation. Use the checker's sentence, put names in place of identifiers, and turn timestamps into plain dates. If a reason contains an identifier you cannot name, describe the role: "the person who signed it".
- **The checker stops at the first problem.** One code does not mean the rest checked out.
- **Two things are checked.** A *grant* gives someone permission. A *receipt* is the signed record of an action, with the grants behind it. A finished action is checked through its receipt. A blocked action is checked through the person's grants.
- **Two times are used.** A finished action is checked as of when it ran. A blocked action is checked as of now.
- "Creator" and "flow owner" are the same person: whoever created the flow's room.

## The codes by kind

### Could not check

The check did not reach an answer. Say so, and say nothing about permission either way.

| Code | Raised when | In plain words | Who can act |
|---|---|---|---|
| `REVOCATION_CHECK_FAILED` | The service that lists cancelled grants gave an error or did not answer | Portal could not confirm that the grant was not cancelled | The person: Check again |
| `NO_REVOCATION_CHECKER` | No such service is set up | The same, but trying again is unlikely to help | Whoever runs this Portal |
| `NO_OWNER` | The flow's creator is not known | Nothing in the flow can be checked without knowing who created it | The person: reload the flow, as it may still have been loading. Then whoever shared the flow |

`INVALID_SIGNATURE` belongs here too when its reason says the keys could not be looked up. See below.

The page shows Check unavailable for the first two only. It shows Not verified for an unknown creator and for keys that could not be looked up. In those cases say both: the page marks it Not verified, and the reason is that something could not be looked up.

### Cancelled

| Code | Raised when | In plain words | Who can act |
|---|---|---|---|
| `REVOKED` | A check as of now finds a cancelled grant in the chain | A grant behind this has been cancelled | Looking back: the flow owner reviews it. Looking ahead: the flow owner gives a new grant |

Do not call it expired. For a finished action with a recorded time, a later cancellation gives Verified at the time, not this code. If the page says the grant was cancelled when the action ran, you may repeat that as what the page says. The code alone does not show when the grant was cancelled.

### Out of time

| Code | Raised when | In plain words | Who can act |
|---|---|---|---|
| `EXPIRED`, "a grant in the chain had already expired" or "this grant has expired" | A grant's end date had passed | A grant had run out by then, or has run out now | The flow owner: reviews it, or gives a new grant |
| `EXPIRED`, "the recorded time is outside the time this receipt was signed for" | The time written in the record does not fit the receipt's own signed time | The recorded time and the signed time do not agree. This is not about a grant running out | The flow owner reviews it |
| `NOT_YET_VALID` | A grant's start date was still ahead | A grant had not started yet | Looking ahead: wait for the start date, or ask the flow owner. Looking back: the flow owner reviews it |
| `NO_TIME_ANCHOR` | Never raised today. The name exists, but the checker reports this as the status No time anchor, with no code | The proof does not establish when the action took place | The flow owner, if it matters |

### Not covered

| Code | Raised when | In plain words | Who can act |
|---|---|---|---|
| `EXCEEDS_PARENT` | The action, or a grant in the chain, is wider than what its signer had been given | The grants behind this did not include it | The flow owner |
| `CAPABILITY_NOT_COVERED` on a grant: "this grant does not allow..." | The grant is real but is for something else, for example another step | This grant does not include the action | The flow owner |

For a finished action, a grant that did not include it shows up as `EXCEEDS_PARENT`. `CAPABILITY_NOT_COVERED` there is about the receipt; see the last kind.

### The chain does not connect

| Code | Raised when | In plain words | Who can act |
|---|---|---|---|
| `NOT_ROOTED_AT_OWNER` | The chain starts with someone who did not create the flow | The grants do not lead back to the flow's creator | The flow owner |
| `BROKEN_LINK` | A grant is mentioned but not included, nothing was given to someone who signed, or the chain loops | A link between the creator and the person is missing. The reason says which | The flow owner |
| `WRONG_AUDIENCE` on a grant: "this grant was given to..." | The grant names another person | This grant was given to someone else | The flow owner |

### The proof is unreadable, or does not match

The first four mean the proof could not be used. The rest mean it was read and is for something else. None of them shows that anyone altered it; do not say so.

| Code | Raised when | In plain words | Who can act |
|---|---|---|---|
| `MISSING_CAR` | There is no signed copy | The record has no signed proof, so it proves nothing | The flow owner |
| `INVALID_FORMAT` | The signed copy cannot be read, or it is larger than the checker accepts. For a check as of now, it also covers an unexpected error in the checker | The proof could not be read. Use the reason | The flow owner |
| `INVALID_SIGNATURE`, "does not check out" or "verification failed" | The signature does not match the signer's keys | The signature does not check out | The flow owner |
| `INVALID_SIGNATURE`, "cannot look up the keys", "cannot resolve", "no signing keys on record" or "no keys found" | The signer's keys could not be found | The signature could not be checked, because the signer's keys were not found. Report as could not check | The person: reopen the step to check again. If the reason says the record keeps no key, that will not help, and the flow owner reviews it |
| `CID_MISMATCH` | The signed copy is not the one the record is filed under | The record points to a different signed proof | The flow owner |
| `FACTS_MISMATCH` | The receipt's signed details differ from the record: the run, or for the flow manager also the step, the attempt or the inputs | The receipt does not match what the record says happened | The flow owner |
| `WRONG_INVOKER` | The receipt was signed by someone other than the person recorded | The signer and the person recorded are not the same | The flow owner |
| `WRONG_AUDIENCE` on a receipt: "this receipt is addressed to..." | The receipt was made out to someone other than expected, normally the flow owner | The receipt is addressed to someone else | The flow owner |
| `CAPABILITY_NOT_COVERED` on a receipt: "this receipt is not for..." | The receipt is for another step or action | The receipt is for something else. This says nothing about what the person's grants included | The flow owner |

### Two that fit none of these

| Code | Raised when | In plain words | Who can act |
|---|---|---|---|
| `NO_EXPIRATION` | A check as of now finds no end date anywhere in the chain | The grant never expires, and grants must have an end date. It has not run out | The flow owner signs it again, with an end date |
| `UNAUTHORIZED` | Portal's validator refused for any reason that has no code of its own: an incomplete chain, a wrong address, a limit in the grant, a permission that does not match | The check refused it. Only the reason says why | The flow owner. Without a reason, say the cause was not given |

Both come only from checks as of now, so neither is expected on a finished action.

## Reasons that come without a code

A finished action can be Not verified with a reason and no code. Use the reason.

| Reason | In plain words |
|---|---|
| "We can't tell who created this flow, so nothing in it can be checked." | Could not check. Treat as `NO_OWNER` |
| "There is no signed proof of who did this step." | No proof was kept or found. It does not show that nobody was allowed |
| "The receipt this step points at is missing its signed copy." | Treat as `MISSING_CAR` |
| "The flow-manager's authority record could not be read." | The flow manager's proof could not be used |
| "The flow-manager acted under authority from..., who did not create this flow." | Treat as `NOT_ROOTED_AT_OWNER` |
| "The flow-manager did not act under the grant it recorded." | The flow manager's proof and its record do not agree |
| "The requester's signed request could not be read." | The request behind the action could not be used. The finding is about the request |
| "The signed lookup does not match this step." | The proof is for something else |

A reason that starts "The request the flow-manager acted on does not check out" may carry any code. It is about the person who asked, not the flow manager.

## Two more for a blocked action

These come from Portal's permission lookup, not from the chain checker.

| Code | In plain words | Who can act |
|---|---|---|
| `NO_GRANT` | The person has not been given this step in this flow | The flow owner |
| `NOT_A_FLOW_CAPABILITY` | What was asked for is not part of this flow | Whoever set up the step |

When a person holds several grants and none works, Portal reports one problem chosen by a fixed order. Fixing it may uncover another, so do not promise that one new grant is all it takes.
