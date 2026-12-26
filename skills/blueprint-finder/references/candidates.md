# Candidates

How to read the kind of a search result, and what a candidate carries.

## Read the saved response

`ixo-jev-search` prints a summary without the kind of each result, and shortens long titles and descriptions. It saves the full gateway response at the path it prints as `savedTo`. Read that file. Replace `<savedTo>` and keep the quotes:

```bash
node -e '
const { response } = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
console.log(JSON.stringify(response.results.filter((r) => r.disclosure !== "redacted").map((r) => ({
  did: r.identity?.did ?? null,
  name: r.title,
  types: [...new Set([r.metadata?.domainType, ...(r.metadata?.labels ?? [])].filter(Boolean))],
  tier: r.ranking?.relevanceTier ?? null,
  description: r.summary ?? ""
})), null, 2));
' '<savedTo>'
```

For a result from the domain indexer, `metadata.labels` lists the entity's types. `metadata.domainType` is set only when there is exactly one. A result can have neither, and then its kind is unknown.

## Types that count

Keep a result when any of its types is in this table. Ignore letter case.

| Type | What it is |
|---|---|
| `protocol/dao` | A blueprint for a DAO. Some indexer documentation writes it `dao/protocol`; accept both |
| `protocol/pod` | A blueprint for a POD, which is a kind of DAO |

Everything else is dropped. Three groups are easy to mistake:

- `dao`, `dao/pod`, `pod` and `organization` are organisations that already exist, not blueprints for one.
- `protocol/project`, `protocol/design`, `protocol/deed`, `protocol/oracle`, `protocol/verifiableClaim` and `protocol/verifiableCredential` are blueprints for something other than a DAO.
- `protocol/claim`, `protocol/topic`, `protocol/flow` and `protocol/impact` are not blueprints for a domain.

Judge by type, never by a title or summary that contains the word "blueprint". The Portal also shows its own names for these types, which each portal can change, so do not match on display names.

## Look one up

For a result with no type, call `getEntityProfileDomain` with its `did`. `entityType` is the type recorded on the chain. If `error` is set, the kind is still unknown. Look up only results that would otherwise make the list.

`findEntity` is not a substitute. It takes a name, and searches only what this session has loaded and the person's bookmarks. `getOntology` returns display names for types and says nothing about one entity.

## What a candidate carries

| Field | Limit | Value |
|---|---|---|
| `did` | Required, starts with `did:`, up to 200 characters | The result's DID, exactly as returned |
| `name` | Up to 200 characters | The result's title. Without a name, the step falls back to the DID |
| `description` | Up to 2,000 characters | One or two sentences on what the blueprint is for, from the result's summary |

**When `returnTo.via` is `"creator"`,** send `summary` in place of `description`, up to 500 characters. The creator's device receives only `did`, `name` and `summary`, so put what the creator needs to read there, still only from the result's summary.

Send only these fields. Without `via`, leave `summary` out: the tool accepts it, but the step shows it only when there is no `description`. The tool drops any other field, such as `types` and `tier`.

Cut a `name`, `description` or `summary` that is too long, at a word. Never cut or change a `did`: drop the candidate if it is missing, too long or does not start with `did:`. When a field has no value, leave it out. A `null` rejects the whole call.

Leave any DID out of `description` and `summary`: the step hides a description that contains `did:`.

A step's `filter` setting is a word such as "finance". The handoff does not carry it, and results have no field to match it against. If the person mentions it, use it to judge fit when you read the titles and descriptions, and say that you did.
