import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

/**
 * Server-side Firebase Admin setup, used only inside Netlify Functions.
 *
 * Requires three private environment variables (see .env.example):
 *   FIREBASE_ADMIN_PROJECT_ID
 *   FIREBASE_ADMIN_CLIENT_EMAIL
 *   FIREBASE_ADMIN_PRIVATE_KEY
 *
 * These come from a Firebase service account and must be configured as
 * Netlify environment variables (Site settings -> Environment variables),
 * never committed to the repo and never exposed with a VITE_ prefix.
 */
function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0]!;
  }

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  // Netlify env vars store literal "\n" — convert back to real newlines.
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Missing Firebase Admin credentials. Set FIREBASE_ADMIN_PROJECT_ID, " +
        "FIREBASE_ADMIN_CLIENT_EMAIL, and FIREBASE_ADMIN_PRIVATE_KEY as " +
        "Netlify environment variables."
    );
  }

  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

export function getAdminFirestore(): Firestore {
  return getFirestore(getAdminApp());
}

export interface AuthenticatedRequest {
  uid: string;
  email: string | null;
}

/**
 * Verifies the Firebase ID token sent by the authenticated frontend in the
 * `Authorization: Bearer <token>` header. Every Netlify Function that
 * touches user data must call this before doing any work — it is the
 * server-side enforcement point that matches the client-side ownership
 * model in `firebase/firestore.rules`.
 */
export async function verifyAuthHeader(
  authorizationHeader: string | undefined
): Promise<AuthenticatedRequest | null> {
  if (!authorizationHeader?.startsWith("Bearer ")) return null;

  const idToken = authorizationHeader.slice("Bearer ".length).trim();
  if (!idToken) return null;

  try {
    const decoded = await getAuth(getAdminApp()).verifyIdToken(idToken);
    return { uid: decoded.uid, email: decoded.email ?? null };
  } catch {
    return null;
  }
}
