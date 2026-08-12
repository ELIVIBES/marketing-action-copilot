import { Timestamp, serverTimestamp } from "firebase/firestore";
import type { FirestoreTimestamp, WritableTimestamp } from "@/types/common";

/**
 * Convert a Firestore Timestamp (as read from a document) into a JS Date
 * for display/formatting. Falls back gracefully if given a raw Date.
 */
export function timestampToDate(value: FirestoreTimestamp | Date): Date {
  if (value instanceof Timestamp) return value.toDate();
  return value;
}

/**
 * Value to use for `createdAt` / `updatedAt` when writing a new document.
 * Always uses the server clock rather than the client's.
 */
export function nowForWrite(): WritableTimestamp {
  return serverTimestamp();
}

export function formatRelativeDate(value: FirestoreTimestamp | Date): string {
  const date = timestampToDate(value);
  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.round(diffMs / 60000);

  if (diffMinutes < 1) return "just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.round(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}
