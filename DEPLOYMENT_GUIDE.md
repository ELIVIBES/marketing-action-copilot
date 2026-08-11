# Deploying Marketing Action Copilot — Step-by-Step (No Coding Required)

This guide gets your app live on the internet using only websites and
clicking — no command line, no installing developer tools. It uses three
free services: **GitHub** (stores your code), **Netlify** (hosts your
website), and **Firebase** (handles logins and your database).

Total time: about 30–45 minutes the first time.

---

## What you'll end up with

A working website where people can sign up, log in, and (in later phases)
use the marketing copilot — all running for free on Netlify's free tier.

---

## Part 1 — Put your code on GitHub

GitHub is just a place to store your project's files online. Netlify will
read your code from here.

1. Go to **[github.com](https://github.com)** and click **Sign up** (skip
   if you already have an account).
2. Once logged in, click the **+** icon top-right → **New repository**.
3. Name it `marketing-action-copilot`. Leave it **Public** or **Private**,
   your choice. Don't check any of the extra boxes. Click **Create repository**.
4. On the next page, look for a link that says **"uploading an existing
   file"** — click it.
5. Unzip the project file you were given on your computer (double-click
   the `.zip` file). You'll get a folder called `marketing-action-copilot`.
6. Drag the **entire contents** of that folder (not the folder itself —
   go inside it, select everything) into the GitHub upload box in your
   browser.
7. Scroll down, click **Commit changes**.

Your code is now on GitHub. ✅

> 💡 If GitHub says a folder is empty and won't upload (this can happen
> with empty folders like `public/`), that's fine — it's not needed.

---

## Part 2 — Create your Firebase project (logins + database)

Firebase is Google's service for handling user accounts and storing data.

1. Go to **[console.firebase.google.com](https://console.firebase.google.com)**
   and sign in with a Google account.
2. Click **Create a project** (or **Add project**). Name it anything, e.g.
   "Marketing Action Copilot." Click through the prompts (you can turn off
   Google Analytics — not needed). Click **Create project**.
3. Once inside your project, click the **build icon** in the left sidebar
   → **Authentication** → **Get started**.
4. Click **Email/Password** in the sign-in methods list → toggle it **On**
   → **Save**.
5. In the left sidebar, click **Build → Firestore Database** → **Create database**.
   Choose a location close to you, and start in **production mode**. Click **Enable**.
6. Still in Firestore, click the **Rules** tab. Delete everything there
   and paste in the contents of the file `firebase/firestore.rules` from
   your project (open it in any text editor, or view it on GitHub). Click **Publish**.
7. Click the **gear icon** (top-left, next to "Project Overview") →
   **Project settings**. Scroll to **Your apps** → click the **`</>`**
   (web) icon → give it a nickname → **Register app**. You'll see a code
   block with values like `apiKey`, `authDomain`, etc. **Keep this tab
   open** — you'll copy these into Netlify in Part 3.
8. Still in Project settings, click the **Service accounts** tab → **Generate
   new private key** → confirm. A `.json` file will download to your
   computer. **Keep this file** — you'll need three values from it in Part 3.
   Don't share this file or upload it anywhere public.

---

## Part 3 — Deploy on Netlify

Netlify will read your code from GitHub, build it automatically, and give
you a live web address.

1. Go to **[netlify.com](https://www.netlify.com)** and sign up (choosing
   "Sign up with GitHub" is easiest — it connects the two automatically).
2. Click **Add new site → Import an existing project**.
3. Choose **GitHub**, then select your `marketing-action-copilot` repository.
4. Netlify will auto-detect the build settings from a file already in
   your project (`netlify.toml`) — you shouldn't need to change anything.
   Click **Deploy site**.
5. It will fail the first time — that's expected, because it doesn't have
   your Firebase keys yet. That's what we fix next.
6. Go to **Site configuration → Environment variables** → **Add a variable**.
   Add each of the following **one at a time** (name on the left, value on the right):

   **From the Firebase web app code block (Part 2, step 7):**
   | Variable name | Value comes from |
   |---|---|
   | `VITE_FIREBASE_API_KEY` | `apiKey` |
   | `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `VITE_FIREBASE_PROJECT_ID` | `projectId` |
   | `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
   | `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
   | `VITE_FIREBASE_APP_ID` | `appId` |

   **From the downloaded service account `.json` file (Part 2, step 8) —
   open it with a text editor to see these:**
   | Variable name | Value comes from |
   |---|---|
   | `FIREBASE_ADMIN_PROJECT_ID` | `project_id` |
   | `FIREBASE_ADMIN_CLIENT_EMAIL` | `client_email` |
   | `FIREBASE_ADMIN_PRIVATE_KEY` | `private_key` (paste the whole thing, including `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----`) |

   **One more, typed exactly as shown (not copied from anywhere):**
   | Variable name | Value |
   |---|---|
   | `AI_PROVIDER` | `placeholder` |

7. Go to **Deploys** tab → click **Trigger deploy → Deploy site**.
8. Wait 1–2 minutes. When it says **Published**, click the site link near
   the top (something like `random-name-123.netlify.app`) — your app is live!

---

## Everyday updates (after this first setup)

Once this is done, updating your live site is simple: whenever new code
is uploaded to your GitHub repository (by you or by whoever is helping you
build it), Netlify automatically rebuilds and republishes the site within
a minute or two. You don't need to repeat these steps — just re-upload
changed files to GitHub the same way you did in Part 1, step 6.

---

## Giving your site a proper name

By default your site has a random address like `chipper-narwhal-123.netlify.app`.
To change it: **Site configuration → General → Change site name**. To use
your own domain (like `yourcompany.com`), go to **Domain management → Add a domain**
and follow Netlify's prompts — this part does involve your domain
registrar (GoDaddy, Namecheap, etc.), so it may be worth asking someone
technical for this one step.

---

## If something goes wrong

- **Deploy failed**: click into the failed deploy on Netlify and read the
  "Deploy log" — it usually names a missing environment variable. Double
  check every value from Part 3, step 6 was pasted with no extra spaces.
- **Site loads but login doesn't work**: double-check Firebase
  Authentication → Email/Password is toggled **On** (Part 2, step 4).
- **"Missing or insufficient permissions" errors**: the Firestore Rules
  probably weren't published — redo Part 2, step 6.

If you get stuck, share the exact error message with whoever is helping
you technically — it will point straight to the fix.
