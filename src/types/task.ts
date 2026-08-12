import type { BaseEntity, DocId, FirestoreTimestamp } from "./common";

/**
 * Firestore collection: `tasks/{taskId}`
 * A single actionable step belonging to one `ActionPlan`.
 */
export interface Task extends BaseEntity {
  actionPlanId: DocId;
  businessId: DocId;
  title: string;
  description: string | null;
  status: TaskStatus;
  order: number;
  dueDate: FirestoreTimestamp | null;
}

export type TaskStatus = "todo" | "in_progress" | "done" | "skipped";
