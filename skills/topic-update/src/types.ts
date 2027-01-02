import { z } from "zod";

export const PROGRESS_MARKER = "ixo.topic.progress";
export const PROGRESS_MARKER_VERSION = 1;
export const MAX_UPDATE_CHARS = 600;
export const MAX_UPDATE_LINES = 3;
export const MAX_WINDOW_DAYS = 14;

export const SOURCE_KINDS = ["discussion", "action", "file", "flow", "gmail", "slack", "memory"] as const;
export const EXTERNAL_SOURCES = ["gmail", "slack"] as const;

const Instant = z.string().datetime({ offset: true });

export const SourceSchema = z.object({
  kind: z.enum(SOURCE_KINDS),
  ref: z.string().trim().min(1).max(512),
  observedAt: Instant,
  by: z.string().trim().min(1).max(120).optional()
});

export const ClaimSchema = z.object({
  kind: z.enum(["done", "next", "blocked", "risk"]),
  claim: z.string().trim().min(1).max(400),
  sources: z.array(SourceSchema).max(8)
});

export const WindowSchema = z.object({ since: Instant, until: Instant });

export const PlanSourceSweepArgsSchema = z.object({
  topic: z.object({
    topicId: z.string().trim().min(1),
    title: z.string().trim().min(1).max(200),
    keywords: z.array(z.string().trim().min(2).max(60)).max(6).default([]),
    people: z.array(z.string().trim().min(1).max(120)).max(12).default([])
  }),
  window: WindowSchema,
  connected: z.array(z.string().trim().min(1)).default([])
});

export const CheckUpdateArgsSchema = z.object({
  text: z.string(),
  blocked: z.boolean().default(false),
  blockedOn: z.string().trim().max(120).optional(),
  claims: z.array(ClaimSchema).max(12),
  window: WindowSchema,
  previousUpdate: z.string().optional()
});

export const PrepareUpdatePostArgsSchema = CheckUpdateArgsSchema.extend({
  topicId: z.string().trim().min(1),
  threadRootEventId: z.string().trim().regex(/^\$/u),
  preparedAt: Instant
});

export type Source = z.infer<typeof SourceSchema>;
export type Claim = z.infer<typeof ClaimSchema>;
export type PlanSourceSweepArgs = z.infer<typeof PlanSourceSweepArgsSchema>;
export type CheckUpdateArgs = z.infer<typeof CheckUpdateArgsSchema>;
export type PrepareUpdatePostArgs = z.infer<typeof PrepareUpdatePostArgsSchema>;

export type Finding = { code: string; severity: "error" | "warning"; message: string };

export interface ToolResult {
  data: Record<string, unknown>;
  evidence_cid?: string;
  summary: string;
}

export interface QiContext {
  ipfs: {
    save: (data: string | Buffer) => Promise<string>;
    get: (cid: string) => Promise<Buffer>;
  };
  log: {
    info: (msg: string) => void;
    warn: (msg: string) => void;
    error: (msg: string) => void;
  };
  ucan: {
    capabilities: string[];
    issuer: string;
    audience: string;
  };
}
