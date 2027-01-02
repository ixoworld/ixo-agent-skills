import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { checkUpdate, planSourceSweep, prepareUpdatePost } from "../src/handlers.ts";
import type { QiContext } from "../src/types.ts";

const ROOT = new URL("../", import.meta.url);
const WINDOW = { since: "2026-12-28T08:00:00Z", until: "2027-01-02T12:00:00Z" };
const SOURCE = { kind: "gmail", ref: "msg-18c2", observedAt: "2027-01-02T09:14:00Z", by: "Thandi" };
const DRAFT = {
  text: "Thandi sent the signed supplier quote.\nSipho books the installer by Fri 8 Jan.",
  blocked: false,
  claims: [{ kind: "done", claim: "Supplier signed the revised quote", sources: [SOURCE] }],
  window: WINDOW
};

function context(capabilities: string[] = []) {
  const saved: string[] = [];
  const ctx: QiContext = {
    ipfs: {
      save: async (data) => {
        saved.push(String(data));
        return `bafy-test-${saved.length}`;
      },
      get: async () => Buffer.from("")
    },
    log: { info: () => {}, warn: () => {}, error: () => {} },
    ucan: { capabilities, issuer: "did:ixo:issuer", audience: "did:ixo:audience" }
  };
  return { ctx, saved };
}

const codes = async (draft: object) => {
  const result = await checkUpdate(draft, context().ctx);
  return (result.data.findings as { code: string; severity: string }[]).filter((one) => one.severity === "error").map((one) => one.code);
};

test("plans a search for each connected source and names the rest", async () => {
  const result = await planSourceSweep(
    { topic: { topicId: "ixo:topic:1", title: "Solar install", keywords: ["inverter"], people: ["Thandi"] }, window: WINDOW, connected: ["GMAIL"] },
    context().ctx
  );
  const planned = result.data.planned as { source: string; query: string; readOnly: boolean }[];
  assert.deepEqual(
    planned.map((one) => one.source),
    ["gmail"]
  );
  assert.equal(planned[0].query, '("Solar install" OR "inverter") after:2026/12/28 before:2027/01/03');
  assert.equal(planned[0].readOnly, true);
  assert.deepEqual(result.data.skipped, [{ source: "slack", reason: "not-connected" }]);
});

test("caps the window at 14 days", async () => {
  const result = await planSourceSweep(
    { topic: { topicId: "t", title: "Solar install" }, window: { since: "2026-11-01T00:00:00Z", until: WINDOW.until }, connected: ["slack"] },
    context().ctx
  );
  assert.equal(result.data.capped, true);
  assert.deepEqual(result.data.window, { since: "2026-12-19T12:00:00.000Z", until: WINDOW.until });
  assert.equal((result.data.planned as { query: string }[])[0].query, '"Solar install" after:2026-12-18');
});

test("rejects a window that ends before it starts", async () => {
  await assert.rejects(
    planSourceSweep({ topic: { topicId: "t", title: "x y" }, window: { since: WINDOW.until, until: WINDOW.since }, connected: [] }, context().ctx),
    /WINDOW_INVALID/u
  );
});

test("passes a sourced draft", async () => {
  const result = await checkUpdate(DRAFT, context().ctx);
  assert.equal(result.data.ok, true);
  assert.deepEqual(result.data.findings, []);
});

test("fails length, lines, identifiers and secrets", async () => {
  assert.deepEqual(await codes({ ...DRAFT, text: "a".repeat(601) }), ["TOO_LONG"]);
  assert.deepEqual(await codes({ ...DRAFT, text: "one\ntwo\nthree\nfour" }), ["TOO_MANY_LINES"]);
  assert.deepEqual(await codes({ ...DRAFT, text: "Ask did:ixo:entity:abc123 to sign." }), ["RAW_IDENTIFIER"]);
  assert.deepEqual(await codes({ ...DRAFT, text: "See !ksxLKJP:testmx.ixo.earth" }), ["RAW_IDENTIFIER"]);
  assert.deepEqual(await codes({ ...DRAFT, text: "Mail thandi@example.org today." }), ["RAW_IDENTIFIER"]);
  assert.deepEqual(await codes({ ...DRAFT, text: "Key AKIAABCDEFGHIJKLMNOP is live." }), ["BLOCKED_SECRET_DETECTED"]);
  assert.deepEqual(await codes({ ...DRAFT, text: "  " }), ["EMPTY"]);
});

test("fails claims without real provenance", async () => {
  assert.deepEqual(await codes({ ...DRAFT, claims: [{ kind: "done", claim: "Booked", sources: [] }] }), ["CLAIM_UNSOURCED"]);
  assert.deepEqual(await codes({ ...DRAFT, claims: [{ kind: "done", claim: "Booked", sources: [{ ...SOURCE, kind: "memory" }] }] }), [
    "MEMORY_ONLY_CLAIM"
  ]);
  assert.deepEqual(
    await codes({ ...DRAFT, claims: [{ kind: "done", claim: "Booked", sources: [{ ...SOURCE, observedAt: "2027-01-05T00:00:00Z" }] }] }),
    ["SOURCE_AFTER_WINDOW"]
  );
});

test("fails a repeat of the previous update", async () => {
  assert.deepEqual(await codes({ ...DRAFT, previousUpdate: `  ${DRAFT.text.toUpperCase().replace("\n", "  \n ")}` }), ["DUPLICATE_UPDATE"]);
});

test("a blocked update names its blocker and cites it", async () => {
  assert.deepEqual(await codes({ ...DRAFT, blocked: true }), ["BLOCKER_UNNAMED", "BLOCKER_UNSOURCED"]);
  const blocked = { ...DRAFT, blocked: true, blockedOn: "municipal permit", claims: [{ kind: "blocked", claim: "Permit outstanding", sources: [SOURCE] }] };
  assert.deepEqual(await codes(blocked), []);
});

test("prepares the marked Discussion message and stores hashes only", async () => {
  const { ctx, saved } = context(["did:qi:topic:discussion/create"]);
  const args = { ...DRAFT, topicId: "ixo:topic:1", threadRootEventId: "$root", preparedAt: "2027-01-02T12:05:00Z" };
  const result = await prepareUpdatePost(args, ctx);
  assert.deepEqual(result.data.content, {
    msgtype: "m.text",
    body: DRAFT.text,
    "m.relates_to": { rel_type: "m.thread", event_id: "$root" },
    "ixo.topic.progress": { version: 1, topicId: "ixo:topic:1" }
  });
  assert.equal(result.data.sent, false);
  assert.equal(result.evidence_cid, "bafy-test-1");
  assert.equal(saved.length, 1);
  assert.ok(!saved[0].includes("msg-18c2"));
  assert.ok(!saved[0].includes("Thandi"));
  assert.deepEqual(await prepareUpdatePost(args, context(["did:qi:topic:discussion/create"]).ctx), result);
});

test("marks a blocked update", async () => {
  const { ctx } = context(["did:qi:topic:discussion/create"]);
  const result = await prepareUpdatePost(
    {
      ...DRAFT,
      blocked: true,
      blockedOn: "municipal permit",
      claims: [{ kind: "blocked", claim: "Permit outstanding", sources: [SOURCE] }],
      topicId: "ixo:topic:1",
      threadRootEventId: "$root",
      preparedAt: "2027-01-02T12:05:00Z"
    },
    ctx
  );
  assert.deepEqual((result.data.content as Record<string, unknown>)["ixo.topic.progress"], { version: 1, topicId: "ixo:topic:1", blocked: true });
});

test("refuses to prepare without the capability or with a failing draft", async () => {
  const args = { ...DRAFT, topicId: "ixo:topic:1", threadRootEventId: "$root", preparedAt: "2027-01-02T12:05:00Z" };
  const none = context();
  await assert.rejects(prepareUpdatePost(args, none.ctx), /BLOCKED_AUTHORITY/u);
  assert.equal(none.saved.length, 0);
  const granted = context(["did:qi:topic:discussion/create"]);
  await assert.rejects(prepareUpdatePost({ ...args, claims: [{ kind: "done", claim: "x", sources: [] }] }, granted.ctx), /BLOCKED_CHECK_FAILED: CLAIM_UNSOURCED/u);
  assert.equal(granted.saved.length, 0);
});

test("the package is a valid capsule and Qi Flow Engine skill", async () => {
  const read = (path: string) => readFile(new URL(path, ROOT), "utf8");
  const skill = await read("SKILL.md");
  const front = skill.split("---")[1];
  assert.match(front, /^name: topic-update$/mu);
  const description = /^description: "(.*)"$/mu.exec(front)?.[1] ?? "";
  assert.ok(description.length > 0 && description.length <= 1024, `description is ${description.length} characters`);
  assert.ok(skill.split("\n").length < 500);
  for (const link of skill.matchAll(/\]\(((?:references|schemas)\/[^)]+)\)/gu)) await read(link[1]);

  const manifest = await read("skill.yaml");
  const handlers = await read("src/handlers.ts");
  const capabilities = [...manifest.matchAll(/^ {4}- name: "([a-z_]+)"$/gmu)].map((match) => match[1]);
  const tools = [...manifest.matchAll(/- name: "([a-z_]+)"\n {4}description: \|\n(?: {6}.*\n)+ {4}handler: "src\/handlers\.ts#(\w+)"\n {4}type: "(\w+)"\n {4}required_auth: (.+)/gu)];
  assert.deepEqual(
    tools.map((tool) => tool[1]),
    ["plan_source_sweep", "check_update", "prepare_update_post"]
  );
  for (const [, name, handler, type, auth] of tools) {
    assert.match(handlers, new RegExp(`export async function ${handler}\\(`, "u"), name);
    if (type === "transition") assert.ok(capabilities.includes(auth.replaceAll('"', "")), `${name} needs a declared capability`);
    else assert.equal(auth, "null");
  }
  for (const resource of manifest.matchAll(/resource: "(.+)"/gu)) assert.match(resource[1], /^did:[a-z0-9]+:.+/u);

  JSON.parse(await read("schemas/topic-update-draft.schema.json"));
  const evals = JSON.parse(await read("evals/evals.json"));
  assert.equal(evals.skill, "topic-update");
  assert.ok(evals.cases.length >= 10);
});
