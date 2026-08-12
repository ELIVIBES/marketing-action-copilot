import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { ServiceResult } from "@/types/common";

/**
 * Thin wrapper around Firebase Authentication.
 *
 * Only email/password is implemented in Phase 0. Every function here is
 * written against Firebase's provider-based auth model, so adding Google
 * sign-in later is additive (a new `signInWithGoogle()` function calling
 * `signInWithPopup(auth, new GoogleAuthProvider())`) rather than a
 * refactor of this module or its callers.
 */

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<ServiceResult<User>> {
  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    await updateProfile(credential.user, { displayName });
    await createUserProfileDocument(credential.user.uid, email, displayName);
    return { ok: true, data: credential.user };
  } catch (err) {
    return { ok: false, error: mapAuthError(err) };
  }
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<ServiceResult<User>> {
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return { ok: true, data: credential.user };
  } catch (err) {
    return { ok: false, error: mapAuthError(err) };
  }
}

export async function signOut(): Promise<ServiceResult<null>> {
  try {
    await firebaseSignOut(auth);
    return { ok: true, data: null };
  } catch (err) {
    return { ok: false, error: mapAuthError(err) };
  }
}

/**
 * Creates the corresponding `users/{uid}` Firestore document immediately
 * after account creation, per the ownership model in `firestore.rules`.
 */
async function createUserProfileDocument(
  uid: string,
  email: string,
  displayName: string
): Promise<void> {
  await setDoc(doc(db, "users", uid), {
    id: uid,
    ownerId: uid,
    email,
    displayName,
    authProviders: ["password"],
    onboardingStep: "created",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

function mapAuthError(err: unknown): string {
  if (err instanceof Error) {
    // Firebase errors include a `.code` like "auth/email-already-in-use".
    const code = (err as { code?: string }).code;
    if (code) return humanizeAuthErrorCode(code);
    return err.message;
  }
  return "Something went wrong. Please try again.";
}

function humanizeAuthErrorCode(code: string): string {
  const map: Record<string, string> = {
    "auth/email-already-in-use": "An account with this email already exists.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/weak-password": "Password should be at least 6 characters.",
    "auth/user-not-found": "No account found with this email.",
    "auth/wrong-password": "Incorrect password.",
    "auth/invalid-credential": "Incorrect email or password.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
  };
  return map[code] ?? "Something went wrong. Please try again.";
}
