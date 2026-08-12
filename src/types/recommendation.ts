import type { BaseEntity, DocId } from "./common";
import type { AuditFindingCategory } from "./audit";

/**
 * Firestore collection: `recommendations/{recommendationId}`
 * Owned by a user, generated from a completed `MarketingAudit`.
 */
export interface Recommendation extends BaseEntity {
  businessId: DocId;
  auditId: DocId;
  title: string;
  rationale: string;
  category: AuditFindingCategory;
  priority: RecommendationPriority;
  estimatedImpact: ImpactLevel;
  estimatedEffort: EffortLevel;
  status: RecommendationStatus;
}

/**
 * Lower number = higher priority. Kept numeric (not just a label) so the
 * UI can sort deterministically.
 */
export type RecommendationPriority = 1 | 2 | 3 | 4 | 5;

export type ImpactLevel = "low" | "medium" | "high";
export type EffortLevel = "low" | "medium" | "high";

export type RecommendationStatus =
  | "suggested"
  | "accepted"
  | "dismissed"
  | "converted_to_plan";
