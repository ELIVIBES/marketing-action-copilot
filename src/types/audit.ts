import type { BaseEntity, DocId } from "./common";

/**
 * Firestore collection: `audits/{auditId}`
 * Owned by a user, scoped to one business.
 *
 * An audit captures a snapshot of the user's self-reported marketing
 * situation. `findings` are produced by the AI service layer and are
 * validated against `marketingAuditOutputSchema` before being persisted.
 */
export interface MarketingAudit extends BaseEntity {
  businessId: DocId;
  status: AuditStatus;
  input: MarketingAuditInput;
  findings: AuditFinding[] | null;
  summary: string | null;
}

export type AuditStatus = "pending" | "processing" | "completed" | "failed";

/**
 * Self-reported inputs the user provides before the AI analyzes them.
 */
export interface MarketingAuditInput {
  currentChallenges: string;
  recentMarketingActivity: string;
  competitorNotes: string | null;
  successMetrics: string | null;
}

export interface AuditFinding {
  id: string;
  title: string;
  category: AuditFindingCategory;
  severity: AuditFindingSeverity;
  description: string;
}

export type AuditFindingCategory =
  | "positioning"
  | "website"
  | "content"
  | "acquisition"
  | "conversion"
  | "retention"
  | "analytics"
  | "other";

export type AuditFindingSeverity = "low" | "medium" | "high" | "critical";
