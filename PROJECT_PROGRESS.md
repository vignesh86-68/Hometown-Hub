# Hometown Hub — Project Progress

## Current Status
Phases 1–5 are complete, plus image upload for posts (the one remaining functional gap) and a manual code-quality review across all controllers.

## Current Task
All planned features are now implemented, including image upload. What remains is: (1) testing the whole thing against a real MongoDB connection, since this build environment cannot reach a live database, and (2) actually deploying it, which requires accounts on a hosting platform (Vercel/Netlify + Render/Railway + MongoDB Atlas) that only the project owner can create.

## Completed Features
- **Backend**
  - Express app with CORS, JSON body parsing, centralized error handler, 404 handler
  - MongoDB connection (Mongoose) via `MONGO_URI`
  - `User` model: name, email (unique), hashed password (bcrypt), avatarUrl, bio, hometown {city, state, country}, role (user/platformAdmin), isActive, lastLoginAt
  - Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` (JWT, 7-day expiry by default)
  - `protect` and `requireRole` middleware for route protection
  - `GET /api/health` health check endpoint
  - Route-level smoke tests run via supertest (health check, 404, validation errors, protected-route rejection) — all passed. Live DB connection not testable in this sandbox (no network egress to MongoDB Atlas/fastdl); needs verification with a real `MONGO_URI`.
- **Frontend**
  - Vite + React 19 + Tailwind CSS v4 (`@tailwindcss/vite` plugin, no legacy `tailwind.config.js`)
  - `react-router-dom` routing, `axios` API client with JWT auto-attach + normalized error messages
  - `AuthContext` (register/login/logout/session hydration from token)
  - Pages: Landing, Login, Register (captures hometown city/state/country), Dashboard (placeholder feed), 404
  - `ProtectedRoute` wrapper redirects unauthenticated users to `/login`
  - Responsive `NavBar` with mobile hamburger menu
  - Production build verified clean (`npm run build`), preview server confirmed serving 200 with correct title/assets

### Phase 2 — Communities
- **Backend**
  - `Community` model: name, description, location {city, state, country}, coverImageUrl, tags, rules, createdBy, members[] (user, role: member/moderator/admin, status: pending/approved/rejected, joinedAt), approvalStatus (platform-level: pending/approved/rejected), virtual `memberCount`
  - `POST /api/communities` — create (creator auto-added as approved admin member; community itself starts `approvalStatus: pending`)
  - `GET /api/communities` — list approved communities, filter by `city`, text search via `q`, pagination
  - `GET /api/communities/mine` — communities the authenticated user has approved membership in
  - `GET /api/communities/:id` — detail with populated member names
  - `POST /api/communities/:id/join` — request to join (goes to `pending`)
  - `DELETE /api/communities/:id/members/me` — leave
  - `PATCH /api/communities/:id/members/:userId` — moderator/admin approves or rejects a pending member
  - `PATCH /api/communities/:id` — moderator/admin edits description/rules/tags/cover
  - Platform admin routes (locked to `role: platformAdmin`): `GET /api/admin/communities/pending`, `PATCH /api/admin/communities/:id/approval`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/status`
  - All new routes smoke-tested via supertest: every protected route correctly rejects unauthenticated/invalid-token requests; admin routes correctly require both auth and the platformAdmin role
- **Frontend**
  - Pages: `CommunitiesPage` (browse/search/filter by city), `CreateCommunityPage`, `CommunityDetailPage` (join/leave, pending-request approval UI for moderators/admins, member list)
  - `CommunityCard` reusable component
  - `DashboardPage` now shows the user's actual joined communities (pulled from `/api/communities/mine`) instead of a placeholder
  - NavBar updated with a "Communities" link (desktop + mobile)
  - Production build verified clean after all Phase 2 additions

### Phase 3 — Posts & Feed
- **Backend**
  - `Post` model: community ref, author, type (post/announcement), text, imageUrls[], likes[] (user refs), comments[] (author, text, createdAt), isPinned, virtual `likeCount`
  - `GET /api/communities/:communityId/posts` — feed, pinned-first then newest, paginated (public read)
  - `POST /api/communities/:communityId/posts` — create; requires approved membership; `type: announcement` requires moderator/admin
  - `POST /api/posts/:id/like` — toggle like (requires approved membership in the post's community)
  - `POST /api/posts/:id/comments` — add comment (requires approved membership)
  - `PATCH /api/posts/:id/pin` — toggle pin (moderator/admin only)
  - `DELETE /api/posts/:id` — author or moderator/admin only
  - All new routes smoke-tested via supertest: protected routes reject unauthenticated requests correctly; public feed route confirmed to actually resolve (vs. 404) even though it 500s without a live DB in this sandbox — expected, not a bug
- **Frontend**
  - `PostComposer` — text post, with an "announcement" checkbox shown only to moderators/admins
  - `PostCard` — like (heart toggle), expandable comments with inline add-comment form, pin/unpin (staff only), delete (author or staff), relative timestamps ("3 hours ago")
  - `CommunityDetailPage` now renders the full feed below the pending-members section, visible only to approved members
  - Production build verified clean after all Phase 3 additions

### Phase 4 — Events
- **Backend**
  - `Event` model: community ref, createdBy, title, description, location, startAt, endAt (optional), attendees[] (creator auto-joins), virtual `attendeeCount`; validates `endAt` isn't before `startAt`
  - `GET /api/communities/:communityId/events` — list, filterable by `when=upcoming|past` (default upcoming), sorted chronologically, paginated (public read)
  - `POST /api/communities/:communityId/events` — create; requires approved membership
  - `GET /api/events/:id` — detail with populated creator and attendee names
  - `POST /api/events/:id/rsvp` — toggle attendance (requires approved membership in the event's community)
  - `PATCH /api/events/:id` — creator or moderator/admin only
  - `DELETE /api/events/:id` — creator or moderator/admin only (cancel)
  - All new routes smoke-tested via supertest: protected routes reject unauthenticated requests; public routes confirmed to genuinely resolve (500 from missing live DB, not a 404 routing bug); auth-before-validation ordering confirmed (bad token short-circuits before body validation runs)
- **Frontend**
  - `EventComposer` — collapsible inline form (title, date/time, location, description)
  - `EventCard` — RSVP toggle, attendee count, cancel (creator or staff only)
  - `CommunityDetailPage` now has a Feed / Events tab switcher, both visible only to approved members
  - Production build verified clean after all Phase 4 additions

### Phase 5 — Notifications + Admin Dashboard
- **Backend**
  - `Notification` model: recipient, type (join_request/membership_decision/new_announcement/new_event), message, community/relatedPost/relatedEvent refs, isRead
  - `notify()` helper used by community/post/event controllers — fire-and-forget, logs failures instead of throwing, so a notification failure never blocks the underlying action (e.g. a post still gets created even if the notification insert fails)
  - Triggers wired in: join request → notifies community staff; membership approved/rejected → notifies the requester; new announcement → notifies all approved members except the poster; new event → notifies all approved members except the creator
  - `GET /api/notifications` (with unread count), `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
  - `backend/src/scripts/makeAdmin.js` — CLI script to promote a registered user to `platformAdmin` by email (no in-app UI for this by design — an unauthenticated self-promotion endpoint would be a security hole)
  - All new routes smoke-tested via supertest: notification routes correctly require auth; full route table sanity-checked after all 5 phases (health check and 404 handling both still correct)
- **Frontend**
  - `NotificationBell` — dropdown in the nav bar (desktop and mobile), unread badge, polls every 60s, click-to-mark-read, mark-all-read
  - `AdminDashboardPage` — tabbed UI: pending community approvals (approve/reject) and a user management table (activate/deactivate accounts)
  - `AdminRoute` guard — redirects non-platformAdmin users away from `/admin`; nav shows an "Admin" link only to platformAdmin users
  - Production build verified clean after all Phase 5 additions
  - Root `README.md` written: setup, env vars, folder structure, the `makeAdmin` bootstrap step, and suggested deployment targets

### Post-Phase-5 — Image Upload + Code Review
- **Backend**
  - `multer`-based upload middleware: disk storage under `backend/uploads/` (gitignored, `.gitkeep` tracked), JPG/PNG/GIF/WEBP only, 5MB per file, max 6 files per request
  - `POST /api/uploads/images` (protected) — returns absolute URLs (`BACKEND_URL` env var for production, falls back to request host in dev); wired into `PostComposer` on the frontend so images upload before the post is created
  - Static file serving mounted at `/uploads`
  - Multer-specific errors (oversized file, too many files, wrong type) now return proper 400s with clear messages instead of falling through to a generic 500
  - Actually exercised multer's real file-handling logic end-to-end (not just auth guards): a valid upload succeeds, a `.exe` is rejected with 400, a 6MB file is rejected with 400 — all verified against the real middleware, not mocked
  - **Bug found and fixed during manual code review**: `listCommunities`' city filter built a `RegExp` directly from user input, which would throw or misbehave on city names containing regex metacharacters (e.g. parentheses). Now escaped via a dedicated helper before constructing the pattern.
- **Frontend**
  - `PostComposer` now supports selecting up to 6 images with thumbnail previews and per-image removal before posting
  - `PostCard` renders uploaded images in a responsive grid
  - Production build verified clean

### Post-Phase-5 — Branding
- Removed leftover Vite/React scaffold assets (`react.svg`, default `favicon.svg`, unused `icons.svg`, the template `frontend/README.md`)
- Designed a custom brand mark: a house nested inside a location pin (ties "hometown" = place to "hub" = home base), green gradient badge with a small amber accent dot, built as a reusable `Logo` component (`frontend/src/components/Logo.jsx`) plus a matching standalone `public/favicon.svg`
- Applied consistently: nav bar (icon + wordmark), browser tab favicon, and the landing page hero
- Rendered and visually verified the mark (rasterized via `sharp`) before shipping it, rather than trusting the SVG path math blind

### Post-Phase-5 — UI Polish (avatars, skeletons, motion)
- New `Avatar` component: deterministic color per person from their name (no images stored), used everywhere a user is shown — nav bar, post/comment authors, member lists, pending requests, admin user table
- New `Skeletons` component set: `SkeletonCommunityCard`, `SkeletonPostCard`, `SkeletonEventCard` replace plain "Loading..." text on the communities browse page, dashboard, and community feed/events tabs
- `EventCard` redesigned with a calendar-style date badge (month/day stacked block) instead of a plain icon+text line
- Added `fadeIn`/`scaleIn` keyframe animations (defined in `index.css`) for card entrances, the notification dropdown, and the mobile nav menu; added `transition-colors`/`transition-shadow`/hover-lift/`active:scale-95` across buttons and cards for tactile feedback
- Richer empty states (icons + two-line copy instead of one flat sentence) on the dashboard and events tab
- **Honesty note on verification**: there is no headless browser or real database available in this sandbox, so none of this was visually confirmed in an actual rendered page. What was verified: (1) the production build compiles with zero errors, and (2) every new Tailwind utility and the two custom `@keyframes` blocks are actually present and correctly formed in the compiled CSS output (checked by grepping `dist/assets/*.css` directly) — ruling out the failure mode where a typo'd arbitrary-value class (e.g. `animate-[fadeIn_0.2s_ease-out]`) silently produces no CSS at all. This is a lower bar than actually looking at it in a browser, and that visual check is still owed as part of the "run this for real" step already flagged in this file.

## Remaining Features (per original requirements doc)
- Deployment (frontend → Vercel/Netlify, backend → Render/Railway, DB → MongoDB Atlas) — nothing is live yet; this requires hosting accounts only the project owner can create
- Everything else from the original functional requirements is now implemented

## Files Changed
- `backend/` — full Express API scaffold (see `src/{models,routes,controllers,middleware,config,utils}`)
- `frontend/` — full Vite/React scaffold (see `src/{api,context,components,pages,routes}`)
- `backend/.env.example`, `frontend/.env.example`, `.gitignore` for both

## Important Decisions
- Tailwind v4 (not v3) — uses the Vite plugin instead of a PostCSS config + `tailwind.config.js`. If reusing this scaffold elsewhere, don't add a v3-style config file.
- `multer` pinned to `^2.0.1` (1.x has known vulnerabilities) — only needed once image upload for posts/avatars is implemented in a later phase.
- Community-level roles (member/moderator/admin) will live on the `Community.members` subdocument, not on `User.role` — `User.role` is reserved for platform-level admin only.
- Frontend dev server proxies `/api` to `http://localhost:5000` (configurable via `VITE_API_PROXY_TARGET`), so the frontend `.env` only needs `VITE_API_BASE_URL=/api` in local dev.

## Known Issues
- None currently. Live database connectivity is unverified (sandbox network restriction, not a code issue).

## Testing Status
- Backend: route/validation/middleware/role-guard behavior for every resource (auth, communities, admin, posts, events, notifications) verified via supertest against the real Express app (no live DB) across all 5 phases. Live database round-trips are NOT yet tested anywhere in the app — this sandbox cannot reach MongoDB Atlas or download a local Mongo binary. This is the single biggest remaining risk: the code is logically sound and every route is reachable and correctly guarded, but no query has ever actually executed against a real database.
- Frontend: production build verified clean after every phase (5 clean builds total, zero errors). No manual browser click-through has been done against a live backend.

## Deployment Status
Not deployed. A local git repository has been initialized and everything committed (80 files, one commit) — no remote has been added and nothing has been pushed anywhere. To publish: `git remote add origin <your-repo-url>` then `git push -u origin main` (or `master`, depending on your default branch name).

## Next Exact Steps (in order)
1. **Get this running locally first, before anything else.** Create a free MongoDB Atlas cluster, put the connection string in `backend/.env` as `MONGO_URI`, generate a random string for `JWT_SECRET`, then run both `npm run dev` commands (backend and frontend) and manually click through: register → login → create a community → promote yourself with `node src/scripts/makeAdmin.js <your-email>` → approve your own community from `/admin` → post → like → comment → pin → create an event → RSVP → check the notification bell.
2. Fix anything that breaks in that walkthrough — this is the first time the code will touch a real database, so treat it as the real test suite.
3. Only after step 2 passes: initialize a git repo, push to GitHub (`.env` is already gitignored on both sides), and deploy per the README's suggested platforms (Vercel/Netlify for frontend, Render/Railway for backend, Atlas for the database you already set up in step 1).
4. Optional polish if there's time: image upload for posts (the Post model already supports `imageUrls`; would need a small upload endpoint using `multer`, already installed, plus a file picker on `PostComposer`).

## Important Commands
```bash
# Backend
cd backend
npm install
npm run dev        # nodemon, needs .env with MONGO_URI + JWT_SECRET

# Frontend
cd frontend
npm install
npm run dev         # http://localhost:5173, proxies /api to backend
npm run build        # production build
```

## Environment Variables
**Backend** (`backend/.env`, never commit): `PORT`, `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `FRONTEND_URL`
**Frontend** (`frontend/.env`, never commit): `VITE_API_BASE_URL`
