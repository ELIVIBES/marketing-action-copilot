import type { Timestamp, FieldValue } from "firebase/firestore";

/**
 * Firestore document ID. A plain string alias for readability at call sites.
 */
export type DocId = string;

/**
 * Canonical timestamp convention for this project.
 *
 * - Documents READ from Firestore always contain a `Timestamp` instance
 *   for `createdAt` / `updatedAt` (Firestore converts on read).
 * - Documents WRITTEN to Firestore should use `FieldValue` (typically
 *   `serverTimestamp()`) so the server — not the client clock — sets the
 *   value.
 *
 * `FirestoreTimestamp` models the "as read" shape. `WritableTimestamp`
 * models the "as written" shape. Application/UI code that needs a JS Date
 * should convert via `timestampToDate()` in `src/utils/timestamps.ts`.
 */
export type FirestoreTimestamp = Timestamp;
export type WritableTimestamp = Timestamp | FieldValue;

/**
 * Fields present on every persisted document in this application.
 */
export interface BaseEntity {
  id: DocId;
  ownerId: DocId; // Firebase Auth UID — enforces per-user ownership
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

/**
 * Shape used when creating a new entity, before Firestore assigns
 * server timestamps and before the document ID is known.
 */
export type NewEntity<T extends BaseEntity> = Omit<
  T,
  "id" | "createdAt" | "updatedAt"
> & {
  createdAt: WritableTimestamp;
  updatedAt: WritableTimestamp;
};

/**
 * Generic async result wrapper used across service functions so callers
 * consistently handle the error path instead of relying on thrown
 * exceptions crossing module boundaries.
 */
export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };
