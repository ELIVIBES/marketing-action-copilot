# Marketing Action Copilot

**Phase 0 — Architecture & Technical Foundation**

This is the technical foundation for Marketing Action Copilot, a SaaS
application that analyzes a business's marketing situation, identifies and
prioritizes the most important problems and opportunities, and turns a
selected recommendation into a practical action plan.

This phase establishes architecture, data models, validation, security,
and project scaffolding. It intentionally does **not** implement the audit
UI, the AI recommendation engine, or the dashboard — see [§13](#13-not-built-yet-by-design).

---

## 1. Project purpose

Marketers and small business owners often know *something* is wrong with
their marketing but not *what to fix first*. Marketing Action Copilot asks
structured questions about a business and its current marketing activity,
uses AI to identify and prioritize the highest-leverage problems and
opportunities, and converts the one the user picks into a concrete,
step-by-step action plan they can execute.

## 2. Technology stack

| Layer | Choice | Why |
|---|---|---|
| UI | React + TypeScript + Vite | Fast dev loop, strong typing, huge ecosystem |
| Styling | Tailwind CSS + shadcn/ui-style components | Consistent design tokens, no heavy component-lib lock-in |
| Auth | Firebase Authentication | Managed auth, easy email/password now, Google later |
| Database | Cloud Firestore | Document model fits the domain (business → audits → recommendations → plans) well; scales with Firebase Auth for security rules |
| Server logic | Netlify Functions | Keeps private keys off the client; colocated with the frontend deploy |
| Validation | Zod | Single source of truth for both compile-time types and runtime validation, especially for AI output |
| Charts (future) | Recharts | Reserved for a later analytics phase |
| Hosting | Netlify | Static frontend + serverless functions in one deploy |

## 3. Folder structure

```
src/
  components/
    ui/           # Design-system primitives (Button, Input, Card, Badge, ...)
    layout/        # Navbar, AppLayout wiring, ProtectedRoute
    states/        # LoadingState, ErrorState, EmptyState
  pages/           # Route-level components (Login, Signup, Dashboard, NotFound)
  layouts/         # AuthLayout, AppLayout shells
  hooks/           # useAuth (Firebase auth context)
  services/
    ai/            # Provider-agnostic AI abstraction (server-side only)
    auth/          # authService.ts — email/password today, Google-ready
    firestore/     # Typed collection() references
  types/           # Domain model interfaces (one file per entity)
  schemas/         # Zod schemas mirroring types/, used for runtime validation
  lib/             # firebase.ts (client init), utils.ts (cn helper)
  utils/           # timestamps.ts and other small pure helpers

netlify/
  functions/
    _shared/        # http.ts (response helpers), firebaseAdmin.ts (auth verification)
    marketing-audit.ts
    generate-action-plan.ts
    copilot-chat.ts

firebase/
  firestore.rules
  firestore.indexes.json

public/
.env.example
netlify.toml
```

Responsibilities are kept separate on purpose: `types/` never imports from
`services/`; `schemas/` mirrors `types/` but is independent (Zod infers its
own types); UI components never talk to Firestore directly — they go
through `services/`.

## 4. Firebase architecture

Two Firebase SDKs are used, in two different trust contexts:

- **Client SDK** (`firebase` package, `src/lib/firebase.ts`) — runs in the
  browser, initialized with **public** config values (`VITE_FIREBASE_*`).
  Firebase web config is not a secret; it identifies which Firebase
  project to talk to. Actual access control comes from Firestore Security
  Rules, not from hiding this config.
- **Admin SDK** (`firebase-admin` package, `netlify/functions/_shared/firebaseAdmin.ts`)
  — runs only inside Netlify Functions, initialized with a **private**
  service account (`FIREBASE_ADMIN_*` env vars, never `VITE_`-prefixed).
  Used to verify the ID token a request claims to be authenticated with.

## 5. Authentication architecture

- Phase 0 supports **email/password** only, via `src/services/auth/authService.ts`.
- `useAuth()` (`src/hooks/useAuth.tsx`) exposes the current Firebase `User`
  and a loading flag through React context, backed by `onAuthStateChanged`.
- `ProtectedRoute` (`src/components/layout/ProtectedRoute.tsx`) redirects
  unauthenticated users to `/login`.
- **Google sign-in is not implemented yet, but the code is structured for
  it**: `authService.ts` is written against Firebase's provider-based auth
  model, so adding Google means adding a new `signInWithGoogle()` function
  that calls `signInWithPopup(auth, new GoogleAuthProvider())` — no
  refactor of existing call sites, and `UserProfile.authProviders` already
  supports `"google"` as a value.
- On sign-up, a corresponding `users/{uid}` Firestore document is created
  immediately, matching the ownership model in the security rules.

## 6. Firestore data model

Eight top-level collections, matching the eight domain entities:

| Collection | Type | Key relationship |
|---|---|---|
| `users` | `UserProfile` | doc ID **is** the Firebase Auth UID |
| `businesses` | `Business` | `ownerId` → user |
| `audits` | `MarketingAudit` | `ownerId` → user, `businessId` → business |
| `recommendations` | `Recommendation` | `ownerId` → user, `auditId` → audit |
| `actionPlans` | `ActionPlan` | `ownerId` → user, `recommendationId` → recommendation |
| `tasks` | `Task` | `ownerId` → user, `actionPlanId` → action plan |
| `chatSessions` | `ChatSession` | `ownerId` → user, optional `businessId` |
| `chatMessages` | `ChatMessage` | `ownerId` → user, `sessionId` → chat session |

Every entity extends `BaseEntity` (`src/types/common.ts`):

```ts
interface BaseEntity {
  id: string;
  ownerId: string;        // Firebase Auth UID
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

**Timestamp convention:** documents read from Firestore always contain a
`Timestamp` instance; documents being written use `serverTimestamp()` (via
`nowForWrite()` in `src/utils/timestamps.ts`) so the server clock — not
the client's — sets the value. UI code converts to a `Date` via
`timestampToDate()` only at the point of display.

Typed collection references live in `src/services/firestore/collections.ts`
(e.g. `businessesCollection()`) so a typo in a collection name is a
compile-time error, not a runtime bug, and every read/write is checked
against the corresponding domain type.

## 7. Netlify Functions architecture

Three functions, each with a locked-down input/output contract validated
by the matching Zod schema in `src/schemas/`:

| Function | Input | Output |
|---|---|---|
| `marketing-audit` | `MarketingAuditInputPayload` | `MarketingAuditOutput` |
| `generate-action-plan` | `{ recommendationId: string }` | `ActionPlanOutput` |
| `copilot-chat` | `ChatRequestPayload` | `ChatResponsePayload` |

Every function follows the same pipeline:

1. Reject non-POST methods (`405`).
2. Verify the Firebase ID token from the `Authorization: Bearer <token>`
   header via `verifyAuthHeader()` (`401` if missing/invalid).
3. Parse and validate the JSON body against its Zod input schema (`400` on
   failure, with `.flatten()` details).
4. Do the work (Phase 0: return a clearly-labeled placeholder result;
   later phases: call the AI service layer and/or Firestore).
5. Validate the result against the Zod **output** schema before returning
   it (`502` if the AI ever returns something that doesn't match the
   contract) — this is the enforcement point for "AI output must be
   validated before being treated as trusted application data."
6. Catch-all `500` with a safe error message on unexpected failures.

`copilot-chat` is the one function already wired end-to-end through the AI
service abstraction, using the placeholder provider — proving the full
request → provider → validated response pipeline without depending on a
real AI vendor yet.

## 8. AI service abstraction

`src/services/ai/` defines a provider-agnostic interface so the AI vendor
can change later without touching the rest of the app:

```
src/services/ai/
  types.ts                          # AiProvider interface, request/response types
  aiProvider.ts                     # getAiProvider() — the ONE place a provider is selected
  providers/placeholderProvider.ts  # Phase 0 default: no real vendor call
  providers/httpProvider.example.ts # Template for a real HTTP-based provider (not wired up)
```

Application code (Netlify Functions) only ever imports `getAiProvider()`
and calls `.complete({ messages, ... })`. Swapping to a real vendor later
means writing one new file under `providers/` and changing a single line
in `aiProvider.ts` — no changes anywhere else.

This code runs **server-side only** (inside Netlify Functions). It must
never be imported into browser-bundled code, since real provider
implementations will hold private API keys read from `process.env`.

## 9. Environment variables

See `.env.example` for the full annotated list. Summary:

- `VITE_FIREBASE_*` — **public** Firebase web config, safe in the browser bundle.
- `FIREBASE_ADMIN_*` — **private**, service-account credentials, Netlify Functions only.
- `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL` — **private**, Netlify Functions only.
- `VITE_APP_ENV` — non-secret environment label.

No real secrets are committed anywhere in this repository. `.env` is
git-ignored.

## 10. Security principles

- **Private keys never reach the browser.** Anything without a `VITE_`
  prefix is inaccessible to Vite's client bundle by construction; AI keys
  and the Firebase Admin service account are only ever read inside
  Netlify Functions via `process.env`.
- **Ownership is enforced server-side, not just in the UI.** Every
  document carries `ownerId`, and `firebase/firestore.rules` denies any
  read/write where `ownerId` doesn't match `request.auth.uid`. The rules
  file ends with an explicit default-deny (`allow read, write: if false`)
  for anything not matched above it.
- **AI output is validated before it's trusted.** Every Netlify Function
  that produces AI-derived data parses that data through a Zod output
  schema before returning it — malformed AI output becomes a `502`, not
  corrupted application state.
- **Every Function verifies auth independently.** There's no shared
  session/middleware to accidentally misconfigure — `verifyAuthHeader()`
  is called explicitly at the top of each handler.

## 11. Local development

```bash
npm install
cp .env.example .env      # fill in your Firebase project's web config
npm run dev                # Vite dev server (frontend only)
```

To exercise the Netlify Functions locally as well (recommended before
deploying), use the Netlify CLI:

```bash
npm install -g netlify-cli   # one-time
netlify dev                  # serves the frontend AND functions together
```

`netlify dev` reads `netlify.toml`, proxies `/`. to the Vite dev server,
and serves functions at `/.netlify/functions/*`. Environment variables for
local `netlify dev` can be set in `.env` (Netlify CLI reads it
automatically) or via `netlify env:set`.

## 12. Deployment (Netlify)

1. Push this repository to GitHub/GitLab/Bitbucket and connect it as a new
   Netlify site (or run `netlify init`).
2. Netlify reads `netlify.toml` automatically:
   - `npm run build` produces `dist/`.
   - `netlify/functions` is registered as the Functions directory.
   - The `/* -> /index.html` redirect makes client-side (React Router)
     routes work on hard refresh/direct link.
3. In **Site settings → Environment variables**, set every variable listed
   in `.env.example` (public `VITE_FIREBASE_*` values, plus the private
   `FIREBASE_ADMIN_*` and `AI_*` values). Never commit these.
4. Deploy. No deployment secrets are hard-coded anywhere in this repo.

---

## 13. Not built yet, by design

Per the Phase 0 scope, none of the following exist yet: the full
dashboard, the marketing audit UI, a real AI recommendation engine,
competitor tracking, social/GA/Meta Ads integrations, CRM, email
marketing, payments/subscriptions, or autonomous agents. This phase is
the foundation those are built on top of.

## 14. Status

- ✅ Provider-agnostic AI abstraction in place (placeholder provider active)
- ✅ Firebase client + admin architecture in place
- ✅ All 8 Firestore collections modeled with TypeScript types
- ✅ Zod schemas for business, audit, recommendation, action plan, and chat
- ✅ Firestore Security Rules enforcing per-user ownership, default-deny fallback
- ✅ 3 Netlify Functions scaffolded with auth + input/output validation
- ✅ Design system foundation: typography, spacing, radius, buttons, inputs,
  cards, loading/error/empty states
- ✅ Email/password auth working end-to-end (signup → Firestore user doc → protected route)
- ⏭️ Next phase: marketing audit UI + real AI-backed audit/recommendation/plan generation
