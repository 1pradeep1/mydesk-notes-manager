# MyDesk - Personal Notes Manager

A full-stack notes application built for the Code Neptune system task. Users register, log in and manage their own notes; an admin panel lets an administrator oversee all users and notes.

**Live app:** https://mydesk-notes-app.vercel.app
**API:** https://mydesk-api-viwx.onrender.com/api/health

> The API runs on a free Render instance, so the first request after a quiet period can take up to a minute while it wakes up.

## Demo logins

| Role  | Email             | Password   |
|-------|-------------------|------------|
| Admin | admin@mydesk.app  | Admin12345 |
| User  | Register a new account from the login page | |

## Features

**User application** (built from the supplied Figma design)
- Register and log in (JWT, "Remember me" keeps the session for 30 days)
- Dashboard with greeting, recent notes, total count and last-7-days count
- Notes: create, edit, delete with a confirmation, grid and list views, search by title or description, sort by newest / oldest / title
- Empty and no-results states
- My Account: edit name and email, upload and crop a profile photo with zoom, change password

**Admin panel** (`/admin`, admins only)
- Overview: total users, total notes, new this week, recent users and notes
- Users: search, note counts, activate / deactivate, delete (removes the user's notes)
- Notes: every note with its owner, search, filter by user, delete

## Tech stack

React 19 (Vite), React Router, Tailwind CSS 4, Express, MongoDB Atlas (Mongoose), JWT, bcrypt.

## Run locally

Requires Node 20+ and a MongoDB connection string.

Backend:

    cd server
    npm install
    copy .env.example .env
    node seed-admin.js
    npm run dev

Edit `.env` first and fill in MONGO_URI and JWT_SECRET. The seed script creates admin@mydesk.app / Admin12345, and the API runs on http://localhost:5000.

Frontend (in a new terminal):

    cd client
    npm install
    npm run dev

The frontend runs on http://localhost:5173 and the Vite dev server proxies `/api` to the backend. For a deployed frontend, set `VITE_API_URL` to the backend's base URL (without `/api`).

## API overview

| Area    | Endpoints |
|---------|-----------|
| Auth    | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Notes   | `GET/POST /api/notes`, `PUT/DELETE /api/notes/:id`, `GET /api/notes/stats` |
| Account | `PUT /api/account/profile`, `PUT /api/account/password`, `PUT /api/account/avatar` |
| Admin   | `GET /api/admin/stats`, `GET /api/admin/users`, `PATCH/DELETE /api/admin/users/:id`, `GET /api/admin/notes`, `DELETE /api/admin/notes/:id` |

Every notes query is scoped to the logged-in user, and admin routes are protected by role middleware.