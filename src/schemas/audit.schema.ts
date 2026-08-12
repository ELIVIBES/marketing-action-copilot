import { z } from "zod";

/**
 * Validates the user-provided input collected before an audit is run.
 */
export const marketingAuditInputSchema = z.object({
  businessId: z.string().min(1),
  currentChallenges: z.string().trim().min(10).max(3000),
  recentMarketingActivity: z.string().trim().min(10).max(3000),
  competitorNotes: z.string().trim().max(2000).nullable().optional().transform((v) => v ?? null),
  successMetrics: z.string().trim().max(1000).nullable().optional().transform((v) => v ?? null),
});

export type MarketingAuditInputPayload = z.infer<typeof marketingAuditInputSchema>;

export const auditFindingCategorySchema = z.enum([
  "positioning",
  "website",
  "content",
  "acquisition",
  "conversion",
  "retention",
  "analytics",
  "other",
]);

export const auditFindingSeveritySchema = z.enum([
  "low",
  "medium",
  "high",
  "critical",
]);

const auditFindingSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(3).max(140),
  category: auditFindingCategorySchema,
  severity: auditFindingSeveritySchema,
  description: z.string().trim().min(10).max(1000),
});

/**
 * Validates the AI-generated audit output BEFORE it is trusted and
 * persisted to Firestore or shown to the user as authoritative.
 * This is the contract the `marketing-audit` Netlify Function must
 * satisfy.
 */
export const marketingAuditOutputSchema = z.object({
  summary: z.string().trim().min(20).max(1500),
  findings: z.array(auditFindingSchema).min(1).max(12),
});

export type MarketingAuditOutput = z.infer<typeof marketingAuditOutputSchema>;
