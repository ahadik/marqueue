# Marqueue

Marqueue is a movie-tracking web app (installable PWA) for keeping a **watchlist**
and a **seen** list, discovering films, and sharing taste with friends. Search the
full [TMDB](https://www.themoviedb.org/) catalog, browse by genre, studio, or actor,
and see at a glance which movies your friends want to watch or have already seen.

## Features

- **Watchlist & Seen lists** — add any film to your watchlist or mark it as seen.
  Marking something seen automatically removes it from your watchlist.
- **Discovery** — search films, browse "Popular Now", explore by genre, browse by
  studio (Disney, A24, Studio Ghibli, …), and drill into an actor's filmography.
- **Friends** — send/accept friend requests (by email or share link), and see
  friend "signals" (avatars) on movies your friends want to watch or have seen.
- **Compare** — side-by-side comparison of your lists against a friend's.
- **Lists App sync** — optionally connect a [Lists App](https://page-builder-server.fcc.lol)
  account to mirror and two-way-sync your watchlist/seen lists.
- **PWA** — installable, offline-capable shell, mobile-first layout.

## Tech stack

| Layer        | Technology |
|--------------|------------|
| Frontend     | React 18, Vite, React Router, styled-components, Framer Motion |
| Backend      | Node.js + Express (`server.js`) |
| Auth         | Firebase Authentication (Google sign-in) |
| Database     | Cloud Firestore |
| Movie data   | TMDB REST API |
| Deploy       | GitHub Actions → SSH `git push` to production server |

## Prerequisites

- **Node.js** 18+ (the server uses the built-in `fetch`)
- A **Firebase** project (Authentication + Firestore)
- A **TMDB** API key — free at <https://www.themoviedb.org/settings/api>

## Local development setup

### 1. Install dependencies

```bash
npm install
```

### 2. Firebase setup

Marqueue uses Firebase for both authentication (Google sign-in) and the Firestore
database. You need a project, the **client web config** (for the browser app), and
a **service-account key** (for the Express server's Firebase Admin SDK).

> **Note:** there is no Firebase emulator in this project — local dev talks to the
> live Firebase backend (the same Auth and Firestore that production uses). The
> setup below is therefore required just to run the app locally, and the same
> configuration powers production. If you want to keep local and production data
> separate, create two Firebase projects (e.g. `marqueue-dev` and `marqueue-prod`)
> and point your `.env` at the dev one.

1. **Create a project** at <https://console.firebase.google.com>.

2. **Enable Google sign-in:** Authentication → Sign-in method → enable **Google**.
   Under Authentication → Settings → Authorized domains, make sure `localhost` is
   present (it is by default).

3. **Create a Firestore database:** Build → Firestore Database → Create database.

4. **Get the web (client) config:** Project settings → General → "Your apps" →
   register a Web app. Copy the config values into your `.env` (see step 3 below) as
   the `VITE_FIREBASE_*` variables.

5. **Create a service-account key (server / Admin SDK):** Project settings →
   Service accounts → "Generate new private key". This downloads a JSON file. Save
   it somewhere outside version control (e.g. `./secrets/service-account.json` —
   `.gitignore` already excludes `secrets/`). The server reads it via either:
   - `GOOGLE_APPLICATION_CREDENTIALS` = path to the JSON file, **or**
   - `FIREBASE_SERVICE_ACCOUNT` = the JSON file's contents inline (preferred for
     deploys that can't ship files).

6. **Apply the Firestore security rules** from [`firestore.rules`](firestore.rules)
   to your project so reads/writes behave the same as production. The rules let any
   authenticated user read user profiles and movie lists (needed for friend lookup
   and list comparison) while restricting writes to the owner — without them, the
   app's friend and list features won't work correctly.

   For local-only setup, the simplest way is to paste them in the console (no
   Firebase CLI or `firebase.json` required):

   > Firebase Console → your project → Firestore Database → **Rules** tab → paste
   > the contents of [`firestore.rules`](firestore.rules) → **Publish**.

   Alternatively, if you'd rather manage rules from the command line, use the
   [Firebase CLI](https://firebase.google.com/docs/cli). Note this repo has no
   `firebase.json`, so `firebase deploy` won't work out of the box — you'd first
   create a `firebase.json` pointing at the rules file and a `.firebaserc` (or run
   `firebase use <your-project-id>`), then:

   ```bash
   firebase deploy --only firestore:rules
   ```

### 3. Environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

```ini
# Firebase web (client) config — from Project settings → Your apps
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# TMDB
VITE_TMDB_API_KEY=your_tmdb_api_key

# Firebase Admin credentials (server-side) — provide ONE of:
GOOGLE_APPLICATION_CREDENTIALS=./secrets/service-account.json
# FIREBASE_SERVICE_ACCOUNT='{"type":"service_account","project_id":"..."}'
```

> `VITE_`-prefixed variables are exposed to the browser by Vite. The service-account
> credentials are server-only and must **never** be prefixed with `VITE_`.

### 4. Run the app

```bash
npm run dev
```

This runs two processes concurrently:

- **Vite dev server** on <http://localhost:5173> (the app you open in the browser)
- **Express API** on <http://localhost:3101>

Vite proxies `/api/*` requests to the Express server (see [`vite.config.js`](vite.config.js)),
so you only need to open the Vite URL.

### Other scripts

| Command           | Description |
|-------------------|-------------|
| `npm run dev`     | Vite + Express together, with hot reload |
| `npm run build`   | Production build to `dist/` |
| `npm start`       | Run the Express server (serves the built `dist/` + API) |
| `npm run preview` | Preview the production build |
| `npm run lint`    | ESLint |

To test a production-like setup locally, run `npm run build` then `npm start` and
open <http://localhost:3101> — Express serves the static build and the API from one
process.

## Architecture

```
                ┌──────────────────────────────────────────────┐
   Browser      │  React SPA (Vite, React Router)               │
                │   • AuthContext      → Firebase Auth (Google) │
                │   • MovieListContext → Firestore (real-time)  │
                │   • Friend* hooks    → Firestore              │
                └───────┬───────────────────────┬──────────────┘
                        │                        │
          Firebase SDK  │                        │  /api/*  (Bearer ID token)
          (auth +       │                        │
           Firestore)   ▼                        ▼
                ┌─────────────────┐    ┌──────────────────────────┐
                │  Firebase /     │    │  Express server          │
                │  Cloud Firestore│◀───│  (server.js, Admin SDK)  │
                └─────────────────┘    │   • verifies ID tokens   │
                        ▲              │   • /api/me/lists        │
                        │              │   • Lists App connect/   │
              TMDB REST │              │     mirror/sync          │
                        │              └───────────┬──────────────┘
                ┌───────┴────────┐                 │  X-Api-Key
                │  TMDB API      │                 ▼
                │ (movie data)   │      ┌──────────────────────────┐
                └────────────────┘      │  Lists App / page-builder │
                                        └──────────────────────────┘
```

### Frontend (`src/`)

A single-page React app built with Vite.

- **`main.jsx` / `App.jsx`** — entry point and routing. `App.jsx` composes the
  context providers (`AuthProvider` → `MovieListProvider` → `FriendSignalsProvider`
  → `ActorViewProvider`) and defines routes. All app routes are gated behind a
  `PrivateLayout` that redirects to `/login` when signed out.
- **`firebase.js`** — initializes the Firebase client SDK (Auth + Firestore) from
  the `VITE_FIREBASE_*` env vars.
- **`contexts/`**
  - `AuthContext` — Google sign-in/out, current user, and writes a `users/{uid}`
    profile document on first sign-in.
  - `MovieListContext` — subscribes to the user's `watchlist`/`seen` collections in
    real time and exposes add/remove helpers. Writes go directly to Firestore and
    also fire a best-effort "mirror" to the Lists App via the Express API.
  - `FriendSignalsContext` — builds a `movieId → { wantToWatch, haveSeen }` map of
    friends' lists, used to render friend avatars on movie cards.
  - `ActorViewContext` — drives the slide-over actor filmography view.
- **`hooks/`** — Firestore data hooks: `useFriends` (friend requests/graph),
  `useFriendsWatchlists`, `useFriendsMovieSignals`, and `useFriendLists` (for the
  compare page).
- **`api/`**
  - `tmdb.js` — all TMDB calls (search, popular, details, genres, studios, actors,
    watch providers) plus genre/studio constants and a `formatMovie` normalizer.
  - `marqueue.js` — authenticated `fetch` helpers to the Express `/api` endpoints
    (Lists App connect/disconnect/sync and the fire-and-forget mirror).
- **`pages/`** — `Home`, `MyLists`, `Friends`, `Compare`, `Genre`, `Studio`,
  `AddFriend`, `Login`. **`components/`** — shared UI (movie cards, grid, detail
  modal, header, toast, etc.). **`theme.js`** — styled-components design tokens.

### Backend (`server.js`)

A small Express server with two jobs:

1. **Serve the built SPA** from `dist/` (in production) and proxy nothing in
   dev — Vite handles that.
2. **Expose an authenticated `/api`** for things that need server-side secrets or
   the Firebase Admin SDK. Every `/api/me/*` route requires a Firebase ID token
   (`Authorization: Bearer <token>`), verified with the Admin SDK.

Key endpoints:

- `GET/POST/DELETE /api/me/lists[...]` — read and mutate the signed-in user's
  watchlist/seen lists server-side (used for external integrations).
- `GET/POST/DELETE /api/me/connections/lists` — connect/disconnect a Lists App
  account. Connecting validates the user's Lists App API key and finds-or-creates
  "Marqueue Watchlist" / "Marqueue Seen" pages on the page-builder service.
- `POST /api/me/connections/lists/mirror` — fire-and-forget mirror of a single
  add/remove to the Lists App (called by the client on every list change).
- `POST /api/me/connections/lists/sync` — full two-way reconciliation between
  Firestore and the Lists App (pulls missing items, enriching them via TMDB, and
  pushes missing items the other direction).

### Data model (Firestore)

- `users/{uid}` — profile (`email`, `displayName`, `photoURL`, …). Readable by any
  authenticated user (for friend lookup); writable only by the owner.
- `userMovies/{uid}/watchlist/{movieId}` and `userMovies/{uid}/seen/{movieId}` —
  stored movie docs (`movieId`, `title`, `posterPath`, `overview`, `releaseDate`,
  `voteAverage`, `genres`, `addedAt`).
- `friendRequests/{requestId}` — friend graph (`from`, `to`, `participants`,
  `status`, denormalized display names/photos). Readable/writable only by
  participants.
- `userConnections/{uid}/apps/listsApp` — saved Lists App API key + page IDs.

See [`firestore.rules`](firestore.rules) for the full access rules.

## Deployment

Pushing to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml),
which SSHes into the production server and force-pushes `main` to a bare repo there.
The server then builds and runs via `npm start` (Express serving `dist/` on port
3101). Deployment requires the `DEPLOY_SSH_KEY`, `DEPLOY_HOST`, and `DEPLOY_USER`
GitHub Actions secrets, and the production environment must supply the same env vars
listed above (typically `FIREBASE_SERVICE_ACCOUNT` inline rather than a file).

The `npm run deploy` script is a convenience wrapper that pushes `main` and watches
the resulting GitHub Actions run.
