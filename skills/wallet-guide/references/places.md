# Wallet places

What each part of the wallet can give you to read, what that lets you say, and the steps to give when it gives nothing. Taken from the wallet page's code. Labels are the English ones; the person may see them in another language, so describe where a thing is when a label may not match.

`read_open_page` returns the summary as JSON in `text`. When there is none, `text` is empty and the result says nothing on the page can be read as text. That happens while a list, coin or contract is loading or could not be read, so it never means there is nothing there. When a coin, agent or receipt is open, you get that item's summary, not the list's. Any field below may be missing; [host-contract.md](host-contract.md) says why.

| Place | `place` | Suggested question | Summary holds |
|---|---|---|---|
| Activity, and the wallet's first page | `usage` | What used my credits in the loaded activity? | Charges, total and split by service |
| One receipt | `receipt` | What was this transaction for? | That receipt |
| One coin | `coin` | How much of this coin can I send? | Held and available |
| One agent's contract | `agent` | What can this agent still claim? | Claims left, cap, end date and blockers |
| Budgets, the list of contracts | `budgets` | How do I review an agent contract? | Each contract's state, claims left and end date |
| Holdings, the list of coins | `holdings` | How do I check a coin's available balance? | Each coin's held and available, sometimes an estimated total |
| Top-up | `payment` | How can I check a pending top-up? | Whether one is in progress or completed |

The place names are the ones the wallet uses for its suggested questions. The page's address reaches you only as `/wallet`, so it does not tell you the place.

## Activity

```
{ scope, from, untilExclusive, available, count, signedCredits, byService?: [{ service, count, signedCredits, services? }], usage }
```

- `scope` is always "Loaded, filtered credit usage only". Say it in plain words.
- `count` is the number of credit charges that match the search and filters. Top-ups, subscriptions and coin transfers are not counted.
- `signedCredits` is their sum. Charges are negative, so give the amount without the minus: "1,860 credits used".
- `from` and `untilExclusive` are the period. The second is the moment after it ends, so name the day before when it falls at midnight in the person's time zone. By default the period is the last 30 days.
- `available: false` means usage was not read. It may be loading or have failed, or the filters may show only coins. Say it could not be read here, and ignore `count`, which may be 0, and `byService`.
- `available: true` with `count` 0 means no loaded charge matches the filters. It does not mean no credits were used.
- `byService` splits the same charges by service, the most credits first. This is the answer to "What used my credits?" Give the top few with their credits, and say it covers only the charges loaded and filtered on screen.
- Up to ten services are listed. Any more are added into one last entry, `other`, whose `services` says how many it holds. Mention it: "3 other services used 40 credits between them". You cannot say which they are.
- An entry named with the page's own word for usage, "Usage" in English, is charges that name no service. Say that; do not give it as a service. A service name is cut at 100 characters.
- `usage` is a link inside the wallet. Do not show it.

It leaves out the single charges, the credits left, and whether more activity exists beyond what is loaded.

Without `byService`, say you can't see the split from here. The person can look at Activity itself: each charge in the list shows its service, and opening one shows its receipt. **View usage** shows only charges, with a chart of the last 30 days. Typing a service's name in **Search activity** narrows the list to charges that mention it; if they ask you again, the count and total then cover only those. **Export statement** or **Export loaded rows** saves the rows as a file.

For credits left, point to **Available credits** at the top of the wallet's first page.

## Receipt

```
{ source, kind, amount, unit, status, at, service? }
```

- `kind` is the page's own word: Usage, Top-up, Subscription, Received, Sent, Self-transfer or Adjustment.
- `amount` has a minus when it left the wallet. A self-transfer is 0.
- `status` is Confirmed, Paid, Pending, Failed, No payment or Status unavailable. Give it as it stands. "Status unavailable" does not mean it failed or is pending.
- `at` is in UTC. Give it in the person's time zone when you know it, or say it is UTC.
- `service` is there only for credit entries, and not always. It is cut at 100 characters. Without it, say the receipt does not say what it was for.
- `source` is `billing` for credits and `chain` for coins.

It leaves out the other party, the reference or hash, the network, the fee, and the estimate in another currency. Some of these are on the receipt itself, so point there when the person asks.

Coin receipts are always Confirmed, because Activity lists only transfers the network has already recorded. A send with an unknown outcome has no receipt to read.

If a receipt cannot be found, the page says "This receipt is unavailable for this wallet." and writes no summary.

## Coin

```
{ coin, network, available, held, upgradeRequired, feeEstimate }
```

- `held` is what is in the wallet. Staked coins are not part of it.
- `available` is the page's Available figure, the most its Send form accepts.
- `feeEstimate` is always "unavailable". The Send form says the same: a network fee, paid in IXO, applies, and the estimate is not available there.
- `upgradeRequired: true` means part of the coin needs an upgrade before that part can be sent. What is in `available` can go now. If `available` is 0, the upgrade comes first. The upgrade is on this page; the person does it.

It leaves out the reason held and available differ, amounts still on their way back from an upgrade, staking, price and value. Give both figures and do not explain the gap. The one reason you may give is a needed upgrade, when `upgradeRequired` is true, and even then do not say it accounts for the whole gap.

**Send** shows only when some of the coin is available and the wallet holds some IXO for the fee. If the person has no Send button, say those are the two things to check.

A coin the person does not hold gives no summary.

## One agent's contract

```
{ state, allowances: [{ claims, perClaimCap: [{ denom, amount, displayAmount?, displayUnit? }] }], expiry, blockers }
```

- `state`: `active` is an open contract, `expired` has ended, `stopped` is no open contract, `disputed` has a dispute open, `paused` needs a deposit. Use these words, not the codes.
- `allowances[].claims` is how many more claims the agent can submit. This is the answer to "What can this agent still claim?" Give each allowance. A count of 1000000000 or more is how an unlimited contract is written here. The page shows it as unlimited, so say "unlimited" and never read the number out.
- `allowances[].perClaimCap` is the most it may ask for one claim. State it only from `displayAmount` and `displayUnit`: "up to 5 credits per claim". `amount` is in the coin's smallest unit and `denom` is a raw identifier, so never state or convert them. Without the display fields, point to **Claims left** on the page, which shows the cap. An empty cap means the collection's own rates apply.
- `expiry` is when the contract ends. When it is missing, say no end date is given.
- `blockers` can hold `dispute`, meaning an open dispute must be settled first, and `deposit`, meaning the agent's deposit is below what is required. Name each one. While there is a blocker, or the contract has expired, the agent cannot submit claims, whatever count is left.

This is a number of claims, not a budget per month and not an amount left to spend. Do not turn it into one, and do not multiply the claims by the cap.

It leaves out the agent's name, what it was paid, the claims approved, waiting or rejected, deposit amounts, reserved amounts and the number of disputes. The page shows these, so point there.

On the page, **Top up** adds to an open contract and **Contract again** starts another when it has ended. Neither shows while there is a blocker. The person does this; you only say where it is.

## Budgets, the list

```
{ scope, count, truncated, contracts: [{ name, state, claimsLeft?, expiry? }] }
```

- It covers all the contracts, even when the person has searched or filtered the list. What they see may be shorter; say so if it matters.
- `count` is how many there are. `contracts` holds the first 20 in the list's order, open ones first. `truncated: true` means there are more, so say you can see only the first 20.
- `name` is the agent's name. An agent without one appears as a shortened address; call it "an agent with no name" and tell it apart by its state or end date.
- `state` has the same words as one contract, above.
- `claimsLeft` is a number, or the word "unlimited". When it is missing, there is no open contract. Only an `active` contract can use its claims now, whatever count is left.
- `expiry` is when the contract ends or ended. When it is missing, no end date is given.
- `count` 0 means there are no budgets.

It leaves out the cap on each claim, what blocks a contract beyond its state, payments, deposits and services. For these, ask the person to open the agent.

The question is how to review a contract, so give the steps too. Without a summary, give only the steps:

1. On the wallet's first page, open **Budgets**.
2. Choose the agent. Search and the status filter narrow the list.
3. Look at **Claims left**, **Contract** for the end date, and **Disputes** and **Deposit** for anything blocking it. **Payments** shows what it was paid.

With one agent open, you can read its contract, so offer that.

## Holdings

```
{ scope, count, truncated, coins: [{ coin, held, available, upgradeRequired? }], estimatedTotal?, estimateIsPartial? }
```

- It covers every coin in the list, even when the person has searched it.
- `count` is how many there are. `coins` holds the first 20. `truncated: true` means there are more, so say you can see only the first 20, and do not say a coin is not held because it is not among them.
- `held`, `available` and `upgradeRequired` mean the same as for one coin, above, with the same limits: no network fee, and no reason for a gap.
- `estimatedTotal` is the page's Estimated value for all the coins, already in the person's currency. Repeat it as it stands and call it an estimate at current prices. It has no split by coin, so never work out what one coin is worth.
- `estimateIsPartial: true` means some coins have no price and are not in the total. The page calls it a partial total.
- `estimatedTotal` is there only while the Portfolio panel shows. On a phone, or with Qi beside the page, it is missing. It can also be missing because no coin has a price. Say you have no estimate here, and point to **Coins** on the wallet's first page, which shows one when there is one.

It leaves out single prices, staking, the network and the credits. What a person holds is not a reason to advise on what to hold.

Without a summary, give the steps:

1. On the wallet's first page, open **Coins**.
2. Choose the coin. The large figure is what they hold.
3. **Available**, below it, is what they can send, not including the network fee.

With one coin open, you can read both figures, so offer that.

## Top-up

```
{ place: "Top-up", available, topUp?: { status }, subscription?: { status } }
```

- `topUp.status` `inProgress` means a top-up paid on this page is on its way and its credits have not been seen to arrive. Do not say it has arrived, and do not promise when.
- `completed` means the credits for the payment made on this page have arrived.
- No `topUp` means the page is not following a top-up. The page stops looking after a while, so this does not prove that none was made or that one failed. Give the steps below.
- `subscription.status` `processing` means a subscription payment is being processed. The page shows the same "on its way" notice for it and offers no payment form meanwhile. It is not a top-up: do not call it one. Say the subscription payment is being processed and that a top-up can be made once it is done.
- A summary without `subscription` may come from an older Portal, where `topUp.status` `inProgress` could also mean a subscription being processed. If the person says they made no top-up, say it may be their subscription.
- `available` is whether a top-up by card can be made here. It is not an amount and says nothing about a payment.

It leaves out the amount, the balance and everything about the payment, so never state one.

To check one that is on its way, with or without a summary:

1. Go to the wallet's first page. While a payment is being credited, a **Top-Up** line there says it arrives in about a minute. The line goes away by itself, so its absence does not prove the credits arrived.
2. Under **Activity**, open the filter and choose **Top-up** under **Type**. A top-up that has arrived is listed there. Its receipt may say "Status unavailable".
3. If it is in neither place, do not pay again. Check the card statement, and contact support if it was charged.

To top up, the person presses **Top-Up** on the wallet's first page, chooses an amount and a card, checks the price and the card fee, and pays. Not every wallet has this button. Where top-ups are off, this address shows the wallet's first page and its usage summary instead; do not use that to answer about a top-up.

## When the outcome is unknown

The wallet's own words: "The wallet could not determine whether this transaction was sent. Check recent activity or your signing app before repeating it. Contact support if you cannot verify the outcome." Its general message for money that did not finish is to make sure it didn't go through before trying again.

Some messages say to try again to check the status before signing. Then the wallet looks up the earlier transaction first. You may say that is what the message describes; do not turn it into advice to send again.

"The chain rejected the transaction" is a known outcome: it did not go through. Why is for `error-resolver`.
