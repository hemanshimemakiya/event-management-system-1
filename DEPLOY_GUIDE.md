## EventCraft Deploy Guide

### 1) Local setup
- Frontend: `cd eventcraft && npm install && npm run dev`
- Backend: `cd eventcraft-backend && npm install && npm run dev`
- Create backend `.env` from `.env.example`
- Run SQL: apply `eventcraft-backend/schema.sql`, then `seed.sql` to PostgreSQL

### 1.1) One-link deployment setup (frontend + backend together)
- In `eventcraft/.env`, set:
  - `VITE_API_URL=/api`
  - `VITE_SOCKET_URL=`
- Build frontend: `cd eventcraft && npm run build`
- Copy `eventcraft/dist/*` into `eventcraft-backend/public/`
- Deploy only `eventcraft-backend` (Express serves both UI + API from one domain)

### 2) Deploy backend (Railway)
- Create new Railway project from `eventcraft-backend`
- Add PostgreSQL plugin in Railway
- Set env vars: `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, `PORT`
- For payments set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
- Start command: `npm start`
- Confirm `GET /api/health` returns `{ ok: true }`

### 3) Deploy frontend (Vercel)
- Import `eventcraft` folder in Vercel
- Set env vars:
  - `VITE_API_URL=https://<railway-backend-domain>/api`
  - `VITE_SOCKET_URL=https://<railway-backend-domain>`
- Build command: `npm run build`
- Output directory: `dist`
- Skip this step if using one-link deployment from section 1.1

### 4) Production notes
- Use HTTPS URLs in both env files
- Restrict CORS `FRONTEND_URL` to exact Vercel domain
- Rotate JWT secret regularly
- Replace mock payment verify with real Razorpay checkout callback in production
