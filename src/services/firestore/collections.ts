import {
  collection,
  type CollectionReference,
  type DocumentData,
  type FirestoreDataConverter,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type {
  UserProfile,
  Business,
  MarketingAudit,
  Recommendation,
  ActionPlan,
  Task,
  ChatSession,
  ChatMessage,
} from "@/types";

/**
 * Generic passthrough converter. Firestore already returns/accepts plain
 * objects that match our interfaces; this converter's job is purely to
 * give `collection()` a typed return value so every read/write elsewhere
 * in the app is type-checked against the domain model instead of
 * `DocumentData`.
 */
function converter<T extends DocumentData>(): FirestoreDataConverter<T> {
  return {
    toFirestore: (data: T) => data,
    fromFirestore: (snapshot, options) =>
      snapshot.data(options) as T,
  };
}

function typedCollection<T extends DocumentData>(
  path: string
): CollectionReference<T> {
  return collection(db, path).withConverter(converter<T>());
}

/**
 * One factory function per top-level collection listed in the architecture
 * (users, businesses, audits, recommendations, actionPlans, tasks,
 * chatSessions, chatMessages). Call sites always go through these instead
 * of calling `collection(db, "...")` with a raw string, so a typo in a
 * collection name is a compile error, not a runtime bug.
 */
export const usersCollection = () => typedCollection<UserProfile>("users");
export const businessesCollection = () =>
  typedCollection<Business>("businesses");
export const auditsCollection = () => typedCollection<MarketingAudit>("audits");
export const recommendationsCollection = () =>
  typedCollection<Recommendation>("recommendations");
export const actionPlansCollection = () =>
  typedCollection<ActionPlan>("actionPlans");
export const tasksCollection = () => typedCollection<Task>("tasks");
export const chatSessionsCollection = () =>
  typedCollection<ChatSession>("chatSessions");
export const chatMessagesCollection = () =>
  typedCollection<ChatMessage>("chatMessages");
