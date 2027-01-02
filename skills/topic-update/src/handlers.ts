import { createHash } from "node:crypto";

import {
  type CheckUpdateArgs,
  CheckUpdateArgsSchema,
  EXTERNAL_SOURCES,
  type Finding,
  MAX_UPDATE_CHARS,
  MAX_UPDATE_LINES,
  MAX_WINDOW_DAYS,
  PROGRESS_MARKER,
  PROGRESS_MARKER_VERSION,
  PlanSourceSweepArgsSchema,
  PrepareUpdatePostArgsSchema,
  type QiContext,
  type ToolResult
} from "./types.ts";

const DAY_MS = 24 * 60 * 60 * 1000;
const POST_CAPABILITY = "did:qi:topic:discussion";

const SECRET_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/u,
  /\bsk-[A-Za-z0-9_-]{32,}\b/u,
  /\bghp_[A-Za-z0-9]{30,}\b/u,
  /\bgithub_pat_[A-Za-z0-9_]{30,}\b/u,
  /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/u,
  /\bAKIA[0-9A-Z]{16}\b/u
];

const IDENTIFIER_PATTERNS: [string, RegExp][] = [
  ["a DID", /\bdid:[a-z0-9]+:[A-Za-z0-9:._-]+/u],
  ["a room ID", /![A-Za-z0-9]+:[a-z0-9.-]+\.[a-z]{2,}/u],
  ["a Matrix ID", /@[a-z0-9._=/-]+:[a-z0-9.-]+\.[a-z]{2,}/u],
  ["an email address", /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/u],
  ["a link", /\bhttps?:\/\/\S+/u]
];

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const normal = (value: string) => value.toLocaleLowerCase().replace(/\s+/gu, " ").trim();
const day = (instant: string, separator: string) => instant.slice(0, 10).replaceAll("-", separator);
const quoted = (value: string) => `"${value.replaceAll('"', "")}"`;

function finding(code: string, message: string, severity: Finding["severity"] = "error"): Finding {
  return { code, severity, message };
}

export async function planSourceSweep(args: unknown, context: QiContext): Promise<ToolResult> {
  const { topic, window, connected } = PlanSourceSweepArgsSchema.parse(args);
  const since = Date.parse(window.since);
  const until = Date.parse(window.until);
  if (until <= since) throw new Error("WINDOW_INVALID: the window must end after it starts");

  const capped = until - since > MAX_WINDOW_DAYS * DAY_MS;
  const from = capped ? new Date(until - MAX_WINDOW_DAYS * DAY_MS).toISOString() : window.since;
  const terms = [topic.title, ...topic.keywords].map(quoted).join(" OR ");
  const have = new Set(connected.map((name) => name.toLocaleLowerCase()));

  const queries = {
    gmail: {
      toolkit: "GMAIL",
      useCase: "search email threads",
      query: `(${terms}) after:${day(from, "/")} before:${day(new Date(until + DAY_MS).toISOString(), "/")}`
    },
    slack: {
      toolkit: "SLACK",
      useCase: "search messages",
      query: `${terms} after:${day(new Date(Date.parse(from) - DAY_MS).toISOString(), "-")}`
    }
  };

  const planned = EXTERNAL_SOURCES.filter((source) => have.has(source)).map((source) => ({
    source,
    ...queries[source],
    readOnly: true,
    limit: 20
  }));
  const skipped = EXTERNAL_SOURCES.filter((source) => !have.has(source)).map((source) => ({ source, reason: "not-connected" }));

  context.log.info(`topic-update: ${planned.length} source(s) planned, ${skipped.length} skipped`);
  return {
    data: { topicId: topic.topicId, window: { since: from, until: window.until }, capped, people: topic.people, planned, skipped },
    summary: `Planned ${planned.length} source search(es); skipped ${skipped.length}`
  };
}

export function findingsFor(args: CheckUpdateArgs): Finding[] {
  const found: Finding[] = [];
  const text = args.text.trim();
  const lines = text.split("\n").filter((line) => line.trim());
  const since = Date.parse(args.window.since);
  const until = Date.parse(args.window.until);

  if (!text) found.push(finding("EMPTY", "The update has no text."));
  if (text.length > MAX_UPDATE_CHARS) found.push(finding("TOO_LONG", `The update is ${text.length} characters; the most is ${MAX_UPDATE_CHARS}.`));
  if (lines.length > MAX_UPDATE_LINES) found.push(finding("TOO_MANY_LINES", `The update has ${lines.length} lines; the most is ${MAX_UPDATE_LINES}.`));
  if (SECRET_PATTERNS.some((pattern) => pattern.test(text))) found.push(finding("BLOCKED_SECRET_DETECTED", "The update holds a credential."));

  for (const [name, pattern] of IDENTIFIER_PATTERNS) {
    if (pattern.test(text)) found.push(finding("RAW_IDENTIFIER", `The update shows ${name}; use the name.`));
  }

  if (args.previousUpdate && normal(args.previousUpdate) === normal(text)) {
    found.push(finding("DUPLICATE_UPDATE", "The update repeats the previous one."));
  }

  if (args.blocked && !args.blockedOn) found.push(finding("BLOCKER_UNNAMED", "A blocked update names who or what blocks it."));
  if (args.blocked && !args.claims.some((claim) => claim.kind === "blocked")) {
    found.push(finding("BLOCKER_UNSOURCED", "A blocked update needs a blocked claim with a source."));
  }
  if (!args.blocked && args.claims.some((claim) => claim.kind === "blocked")) {
    found.push(finding("BLOCKED_NOT_MARKED", "A blocked claim is present but the update is not marked blocked.", "warning"));
  }

  args.claims.forEach((claim, index) => {
    const label = `Claim ${index + 1}`;
    if (!claim.sources.length) {
      found.push(finding("CLAIM_UNSOURCED", `${label} has no source.`));
      return;
    }
    if (claim.sources.every((source) => source.kind === "memory")) {
      found.push(finding("MEMORY_ONLY_CLAIM", `${label} rests on memory alone.`));
    }
    for (const source of claim.sources) {
      const at = Date.parse(source.observedAt);
      if (at > until) found.push(finding("SOURCE_AFTER_WINDOW", `${label} cites a source dated after the window.`));
      else if (at < since && source.kind !== "memory") {
        found.push(finding("SOURCE_BEFORE_WINDOW", `${label} cites a source dated before the window.`, "warning"));
      }
    }
  });

  if (text && !args.claims.length) found.push(finding("NO_CLAIMS", "The update lists no claims; confirm it reports no change.", "warning"));
  return found;
}

export async function checkUpdate(args: unknown, context: QiContext): Promise<ToolResult> {
  const validated = CheckUpdateArgsSchema.parse(args);
  const found = findingsFor(validated);
  const errors = found.filter((one) => one.severity === "error");
  context.log.info(`topic-update: check found ${errors.length} error(s)`);
  return {
    data: { ok: errors.length === 0, findings: found, characters: validated.text.trim().length },
    summary: errors.length ? `Update fails ${errors.length} check(s)` : "Update passes"
  };
}

export async function prepareUpdatePost(args: unknown, context: QiContext): Promise<ToolResult> {
  const validated = PrepareUpdatePostArgsSchema.parse(args);
  if (!context.ucan.capabilities.some((capability) => capability.includes(POST_CAPABILITY))) {
    throw new Error("BLOCKED_AUTHORITY: the topic_progress_post capability is missing");
  }
  const errors = findingsFor(validated).filter((one) => one.severity === "error");
  if (errors.length) throw new Error(`BLOCKED_CHECK_FAILED: ${errors.map((one) => one.code).join(", ")}`);

  const text = validated.text.trim();
  const content = {
    msgtype: "m.text",
    body: text,
    "m.relates_to": { rel_type: "m.thread", event_id: validated.threadRootEventId },
    [PROGRESS_MARKER]: {
      version: PROGRESS_MARKER_VERSION,
      topicId: validated.topicId,
      ...(validated.blocked ? { blocked: true } : {})
    }
  };

  const evidence = {
    operation: "prepare_update_post",
    topicId: validated.topicId,
    threadRootEventId: validated.threadRootEventId,
    textSha256: sha256(text),
    blocked: validated.blocked,
    window: validated.window,
    sources: validated.claims.flatMap((claim) =>
      claim.sources.map((source) => ({ kind: source.kind, refSha256: sha256(source.ref), observedAt: source.observedAt }))
    ),
    issuer: context.ucan.issuer,
    preparedAt: validated.preparedAt
  };
  const evidenceCid = await context.ipfs.save(JSON.stringify(evidence));

  context.log.info(`topic-update: prepared update for ${validated.topicId}`);
  return {
    data: { eventType: "m.room.message", content, sent: false },
    evidence_cid: evidenceCid,
    summary: `Prepared a ${validated.blocked ? "blocked " : ""}progress update of ${text.length} characters`
  };
}
