import type { BaseEntity } from "./common";

/**
 * Firestore collection: `users/{uid}`
 *
 * Note: `id` and `ownerId` are always equal to the Firebase Auth UID for
 * this collection — the user document is its own owner.
 */
export interface UserProfile extends BaseEntity {
  email: string;
  displayName: string | null;
  /** Auth providers linked to this account. Starts with "password" only. */
  authProviders: AuthProviderId[];
  /** Onboarding progress, used to route the user to the right next step. */
  onboardingStep: OnboardingStep;
}

export type AuthProviderId = "password" | "google";

export type OnboardingStep =
  | "created" // account exists, no business profile yet
  | "business_added" // business profile created
  | "audit_completed" // at least one marketing audit completed
  | "complete";
