# Recycling Platform (Demo)

A complete demo-ready Recycling Platform built with:
- Frontend: React (Vite), Tailwind CSS, ShadCN-style UI components, Framer Motion, Recharts
- Backend: Node.js + Express (lightweight)
- Data: In-memory arrays (no MongoDB)

## Features

- Hardcoded login users (no real auth/JWT/signup)
- Dashboard analytics (items, points, environmental impact + charts)
- Recycling request form (waste type, quantity, image upload, pickup date)
- Pickup status tracking (Pending, Approved, Completed) with manual status change
- Rewards page with points + leaderboard
- Optional map placeholder section
- Admin panel to view all requests, change status, and view users

## Hardcoded Users

- User: `user@test.com` (Jathin, role: user)
- Admin: `admin@test.com` (Admin, role: admin)

## Project Structure

```text
SEPM/
├─ frontend/
│  ├─ package.json
│  ├─ tailwind.config.js
│  └─ src/
│     ├─ App.jsx
│     ├─ main.jsx
│     ├─ components/
│     ├─ layouts/
│     ├─ lib/
│     └─ pages/
├─ backend/
│  ├─ package.json
│  └─ src/
│     ├─ data/store.js
│     └─ index.js
└─ README.md
```

## Run Locally

### 1) Start Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs at: `http://localhost:5000`

### 2) Start Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

## API Routes

- `GET /requests`
- `POST /requests`
- `PATCH /requests/:id`
- `GET /users` (for demo login/admin list)

## Notes

- Login stores selected user in `localStorage` as `currentUser`.
- Image upload is stored as base64 in-memory payload.
- Data resets when backend restarts (expected for demo).

## Optional Deployment

- Frontend: Vercel
- Backend: Render

For deployment, set frontend API URL in `frontend/src/lib/api.js` to your hosted backend.
