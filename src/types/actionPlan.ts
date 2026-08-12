import type { BaseEntity, DocId } from "./common";

/**
 * Firestore collection: `actionPlans/{planId}`
 * Created from an accepted `Recommendation`. Individual steps live in the
 * separate `tasks` collection (see `task.ts`) so they can be queried,
 * checked off, and reordered independently of the plan document.
 */
export interface ActionPlan extends BaseEntity {
  businessId: DocId;
  recommendationId: DocId;
  title: string;
  goal: string;
  status: ActionPlanStatus;
}

export type ActionPlanStatus = "draft" | "active" | "completed" | "archived";
