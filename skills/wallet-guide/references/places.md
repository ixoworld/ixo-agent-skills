# Wallet places

What each part of the wallet gives you to read, what that lets you say, and the steps to give when it gives nothing. Taken from the wallet page's code. Labels are the English ones; the person may see them in another language, so describe where a thing is when a label may not match.

`read_open_page` returns the summary as JSON in `text`. Where a place writes none, `text` is empty and the result says nothing on the page can be read as text.

| Place | `place` | Suggested question | Summary |
|---|---|---|---|
| Activity, and the wallet's first page | `usage` | What used my credits in the loaded activity? | Yes |
| One receipt | `receipt` | What was this transaction for? | Yes |
| One coin | `coin` | How much of this coin can I send? | Yes |
| One agent's contract | `agent` | What can this agent still claim? | Yes |
| Budgets, the list of contracts | `budgets` | How do I review an agent contract? | None |
| Holdings, the list of coins | `holdings` | How do I check a coin's available balance? | None |
| Top-up | `payment` | How can I check a pending top-up? | None |

The place names are the ones the wallet uses for its suggested questions. The page's address reaches you only as `/wallet`, so it does not tell you the place.

## Activity

```
{ scope, from, untilExclusive, available, count, signedCredits, usage }
```

- `scope` is always "Loaded, filtered credit usage only". Say it in plain words.
- `count` is the number of credit charges that match the search and filters. Top-ups, subscriptions and coin transfers are not counted.
- `signedCredits` is their sum. Charges are negative, so give the amount without the minus: "1,860 credits used".
- `from` and `untilExclusive` are the period. The second is the moment after it ends, so name the day before when it falls at midnight in the person's time zone. By default the period is the last 30 days.
- `available: false` means usage was not read. It may be loading or have failed, or the filters may show only coins. Say it could not be read here, and ignore `count`, which may be 0.
- `available: true` with `count` 0 means no loaded charge matches the filters. It does not mean no credits were used.
- `usage` is a link inside the wallet. Do not show it.

It leaves out the split by service, the single charges, the credits left, and whether more activity exists beyond what is loaded.

For the split, the person can look at Activity itself: each charge in the list shows its service, and opening one shows its receipt. **View usage** shows only charges, with a chart of the last 30 days. Typing a service's name in **Search activity** narrows the list to charges that mention it; if they ask you again, the count and total then cover only those. **Export statement** or **Export loaded rows** saves the rows as a file.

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
{ state, allowances: [{ claims, perClaimCap: [{ denom, amount }] }], expiry, blockers }
```

- `state`: `active` is an open contract, `expired` has ended, `stopped` is no open contract, `disputed` has a dispute open, `paused` needs a deposit. Use these words, not the codes.
- `allowances[].claims` is how many more claims the agent can submit. This is the answer to "What can this agent still claim?" Give each allowance. A count of 1,000,000,000 or more is shown on the page as unlimited, so say unlimited.
- `allowances[].perClaimCap` is the most it may ask for one claim. Its `amount` is in the coin's smallest unit and its `denom` is a raw identifier, so never state or convert it. Point to **Claims left** on the page, which shows the cap. An empty cap means the collection's own rates apply.
- `expiry` is when the contract ends. When it is missing, say no end date is given.
- `blockers` can hold `dispute`, meaning an open dispute must be settled first, and `deposit`, meaning the agent's deposit is below what is required. Name each one. While there is a blocker, or the contract has expired, the agent cannot submit claims, whatever count is left.

This is a number of claims, not a budget per month and not an amount left to spend. Do not turn it into one.

It leaves out the agent's name, what it was paid, the claims approved, waiting or rejected, deposit amounts, reserved amounts and the number of disputes. The page shows these, so point there.

On the page, **Top up** adds to an open contract and **Contract again** starts another when it has ended. Neither shows while there is a blocker. The person does this; you only say where it is.

## Budgets, the list

No summary. The steps:

1. On the wallet's first page, open **Budgets**.
2. Choose the agent. Search and the status filter narrow the list.
3. Look at **Claims left**, **Contract** for the end date, and **Disputes** and **Deposit** for anything blocking it. **Payments** shows what it was paid.

With one agent open, you can read its contract, so offer that.

## Holdings

No summary. The steps:

1. On the wallet's first page, open **Coins**.
2. Choose the coin. The large figure is what they hold.
3. **Available**, below it, is what they can send, not including the network fee.

With one coin open, you can read both figures, so offer that.

## Top-up

No summary. To check one that is on its way:

1. Go to the wallet's first page. While a payment is being credited, a **Top-Up** line there says it arrives in about a minute. The line goes away by itself, so its absence does not prove the credits arrived.
2. Under **Activity**, open the filter and choose **Top-up** under **Type**. A top-up that has arrived is listed there. Its receipt may say "Status unavailable".
3. If it is in neither place, do not pay again. Check the card statement, and contact support if it was charged.

To top up, the person presses **Top-Up** on the wallet's first page, chooses an amount and a card, checks the price and the card fee, and pays. Not every wallet has this button. Where top-ups are off, this address shows the wallet's first page and its usage summary instead; do not use that to answer about a top-up.

## When the outcome is unknown

The wallet's own words: "The wallet could not determine whether this transaction was sent. Check recent activity or your signing app before repeating it. Contact support if you cannot verify the outcome." Its general message for money that did not finish is to make sure it didn't go through before trying again.

Some messages say to try again to check the status before signing. Then the wallet looks up the earlier transaction first. You may say that is what the message describes; do not turn it into advice to send again.

"The chain rejected the transaction" is a known outcome: it did not go through. Why is for `error-resolver`.
