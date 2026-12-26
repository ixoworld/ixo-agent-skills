# States and modes

Portal names an action's state in several ways. Use this file to choose a starting mode and to judge what a state proves. A state name in a handoff or a sentence is where the action stood when the person asked. Read the current state before you state an outcome.

## Starting mode

| Mode | Flow step state | Topic action stage |
|---|---|---|
| Explain | `idle`, `pending`, `cancelled` | `explain` |
| Prepare | `awaiting_human` | `details`, `invalid`, `review`, `lookup`, `collectionSetup` |
| Verify | `running`, `retry_scheduled`, `awaiting_readback`, `needs_verification` | `verify` |
| Recover | `failed` | `failed` |
| Receipt | `completed` | `receipt` |

If the handoff's `intent` and `stage` disagree, start from `intent` and let what you read decide. For a state that is not listed, start in Explain if the action has clearly not been run, and in Verify otherwise.

Today's fixed sentences map the same way: "Explain this action" is Explain, "Guide me through the fields" and "Help me correct the fields" are Prepare, "Help me verify" is Verify, "check what went wrong" and "check why it failed" are Recover, and "understand the receipt" is Receipt. The person may be reading Portal in another language, so go by meaning.

## What a flow step state proves

| State | Meaning | Outcome |
|---|---|---|
| `idle`, `pending` | Not run yet, or queued | Not run. If the page shows an earlier attempt, check that attempt |
| `awaiting_human` | Waiting for a person | Not run |
| `running` | In progress | Cannot tell. Say it is still running |
| `retry_scheduled` | An attempt ended and the system will try again | Cannot tell for the earlier attempt, unless you read its result. Leave the retry alone |
| `awaiting_readback` | Sent, waiting for confirmation | Cannot tell |
| `needs_verification` | It may have run, and the result was not confirmed | Cannot tell |
| `failed` | The attempt ended in an error | Cannot tell from the state alone. No effect only if you read that it was refused or stopped before it was sent |
| `completed` | Marked done | Took effect if you can read a receipt or result. Without one, cannot tell: Portal also warns that a step marked done without a receipt needs checking |
| `cancelled` | The attempt was cancelled | If it was sent before it was cancelled, cannot tell. Otherwise not run |

## What a Topic action stage proves

`explain`, `details`, `invalid`, `review`, `lookup` and `collectionSetup` come before a run. `lookup` means accounts or options could not be loaded. `collectionSetup` means the Space needs a claim collection first; explain that, and leave creating it to the person.

`failed` and `verify` follow a run. A failed run stays with the person who ran it and is not posted to the Topic, so the Topic's thread will not show it. "Nothing was recorded in the topic" says only that: if their wallet had already signed, the transaction may still exist, and the outcome is "cannot tell".

`receipt` can mean two things. The person may want a receipt explained, or the receipt may not have reached the Topic. In the second case the run may have been interrupted, so the stage does not prove that the action took effect. Posting a receipt again posts only the receipt and does not repeat the action, but it is still the person's act.

## What an action card status proves

`get_action_card` returns one of these.

| Status | Card shows | Outcome |
|---|---|---|
| `draft` | Draft | Not submitted from this card. Use Prepare. `validation.issues` lists what is missing or wrong |
| `reserved` | Submitting | Cannot tell. It is being submitted, or a submission stopped partway |
| `outcome-unknown` | Outcome unknown | Cannot tell. This status does not resolve by itself, so waiting will not help |
| `observed` | Submitted | Took effect: the claim or bid was submitted, or the approved request reported a result. It does not mean the claim or bid was accepted, or paid |
| `partial` | Partial result | It ran and did not fully succeed. The status does not say how much landed, if anything, so without a receipt you can read, the outcome is "cannot tell". Do not suggest repeating the request |
| `cancelled` | Cancelled | See below |

`cancelled` covers three cases that the tool does not tell apart: the person cancelled the card, nothing was submitted, or the card was replaced because the step was submitted from its form or by a newer card. Look for the card's own explanation if the person can read it to you, or for a newer card for the same step in `chatCards`. Until one of them settles it, the outcome is "cannot tell".

`list_action_cards` may also show `expired`, for a draft or for a submission that never finished. Unless you can tell it was only a draft, the outcome is "cannot tell".

A question card is not an action that takes effect. If the person asks about one, say what it asks and whether it is answered.

## What the person can check

Point to one thing, and only if it fits the action. Labels change, so describe the place as well as the label, and prefer one you can see in the page text.

- **Flow step:** its events, its receipt or result, or Check status where the page offers it. Check status looks up the existing attempt and does not submit it again. It is the person's to press.
- **Claim:** Your claims on the flow step.
- **Bid:** the bid step, which shows the bid's status.
- **Topic action:** the action's Events, or the Topic's thread for a posted receipt.
- **Payment or other signed action:** the transaction's result in their wallet or an explorer, or the recipient or service that would have received it.
