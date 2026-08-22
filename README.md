# Hometown Hub

A digital community platform where people from the same city or village can reconnect, share updates, organize events, and preserve local culture — built as a MERN-stack web application.

## Features

- **Accounts** — registration and login (JWT-based), with hometown (city/state/country) captured at signup
- **Communities** — create or join a community for your city/village; new communities require platform-admin approval before they're publicly visible; join requests require moderator/admin approval
- **Feed** — text posts and staff-only announcements within a community, with likes, comments, and pinning
- **Events** — create and RSVP to community events, upcoming/past listings
- **Notifications** — in-app notifications for join requests, membership decisions, new announcements, and new events
- **Platform admin dashboard** — approve/reject new communities, activate/deactivate user accounts

## Tech Stack

**Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Axios
**Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, bcrypt

## Folder Structure

```
hometown-hub/
├── backend/
│   └── src/
│       ├── config/       # database connection
│       ├── controllers/  # request handlers
│       ├── middleware/   # auth guard, error handler
│       ├── models/       # Mongoose schemas
│       ├── routes/       # Express routers
│       ├── scripts/      # CLI utilities (e.g. promote a user to platformAdmin)
│       ├── utils/        # token generation, permission checks, notification helper
│       ├── app.js        # Express app setup
│       └── server.js     # entry point
├── frontend/
│   └── src/
│       ├── api/          # Axios calls per resource
│       ├── components/   # reusable UI pieces
│       ├── context/      # AuthContext
│       ├── pages/        # route-level screens
│       └── routes/       # ProtectedRoute / AdminRoute guards
└── PROJECT_PROGRESS.md   # development checkpoint / status log
```

## Installation

```bash
# Backend
cd backend
npm install
cp .env.example .env   # then fill in MONGO_URI and JWT_SECRET
npm run dev             # http://localhost:5000

# Frontend (in a separate terminal)
cd frontend
npm install
cp .env.example .env
npm run dev              # http://localhost:5173
```

The frontend's dev server proxies `/api` requests to `http://localhost:5000` automatically, so no CORS setup is needed locally.

## Environment Variables

**backend/.env**
| Variable | Description |
|---|---|
| `PORT` | Port the API listens on (default 5000) |
| `NODE_ENV` | `development` or `production` |
| `MONGO_URI` | MongoDB connection string (e.g. MongoDB Atlas) |
| `JWT_SECRET` | Long random string used to sign auth tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `FRONTEND_URL` | Deployed frontend origin, for CORS in production |
| `BACKEND_URL` | Absolute base URL for this API, used to build image URLs in production (leave unset in local dev) |

**frontend/.env**
| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Base path for API calls (default `/api`, works with the dev proxy) |

## Creating the First Platform Admin

There's no public sign-up path to platform-admin — that's intentional, to prevent anyone from granting themselves moderation power over the whole platform. After registering a normal account, promote it from the command line:

```bash
cd backend
node src/scripts/makeAdmin.js you@example.com
```

## Development Commands

```bash
# Backend
npm run dev     # start with nodemon (auto-restart)
npm start        # start without nodemon

# Frontend
npm run dev      # start Vite dev server
npm run build    # production build (outputs to frontend/dist)
npm run preview   # serve the production build locally
```

## Deployment (suggested)

- **Frontend** → Vercel or Netlify (serves `frontend/dist`, set `VITE_API_BASE_URL` to your deployed backend's URL)
- **Backend** → Render or Railway (set all backend env vars above; set `FRONTEND_URL` to your deployed frontend's URL for CORS)
- **Database** → MongoDB Atlas (free tier is sufficient for development/demo use)

See `PROJECT_PROGRESS.md` for the current build status, what's tested, and what remains.
