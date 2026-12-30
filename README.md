# SahayPath — AI-Powered Govt Scheme & Scholarship Discovery

SahayPath is a full-stack Civic-Tech web application built to help Indian citizens discover, verify, translate, compare, and apply for Central and State Government schemes & scholarships with zero guesswork.

## Project Structure

- `frontend/` — React.js + Vite + React Router DOM + Tailwind CSS + Lucide React + Axios (Vercel-ready with `vercel.json` SPA rewrites)
- `backend/` — Node.js + Express.js + SQLite (`sqlite3`) + JWT + Zod + Multer + `@google/genai` (`gemini-2.5-flash` with Google Search Grounding) (Render-ready)

## Features

- **Real-Time Scheme Discovery (`/`)**: Uses `gemini-2.5-flash` with Google Search Grounding (`myscheme.gov.in`, `scholarships.gov.in`, and state portals) to return structured eligibility matches, benefits, deadlines, and interactive document checklists.
- **Multilingual Speech-to-Speech Agent**: Global floating microphone widget (`MediaRecorder`) that natively understands Telugu, Hindi, Tamil, Kannada, Marathi, Bengali, and English, replies aloud (`speechSynthesis`), and hands-free controls the Discover search, translation, or Document Vault.
- **Instant Card Translation**: Translate scheme cards into `తెలుగు`, `हिंदी`, `தமிழ்`, or `ಕನ್ನಡ` while preserving official portal URLs.
- **Rejection SMS Decoder**: Paste cryptic government portal rejection messages to get a plain-language explanation and 3-step fix plan.
- **Side-by-Side Scheme Comparator**: Compare two schemes for higher payout, document overlap, and *"Can I claim both?"* double-benefit conflict rules.
- **Saved Schemes & MeeSeva / CSC Readiness Slip (`/saved`)**: SQLite-backed bookmarks and print-ready (`window.print()`) document checklist slip for local MeeSeva/CSC operators.
- **AI Document Vault (`/documents`)**: Upload certificates (JPG, PNG, PDF) via Multer for Gemini multimodal eligibility verification.

## Quick Start (Local Development)

### 1. Backend (`/backend`)
```bash
cd backend
npm install
# Optional: Add your real GEMINI_API_KEY in backend/.env (app also includes rich demo fallback mode)
npm run dev
```
The backend starts on `http://localhost:5000`, auto-creates SQLite tables at `backend/data/sahaypath.db`, and seeds the 1-Click Demo Citizen Account:
- **Email:** `demo@sahaypath.in`
- **Password:** `Demo@123`

### 2. Frontend (`/frontend`)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## Deployment

- **Frontend (Vercel):** Set Root Directory to `frontend`, add `VITE_API_BASE_URL` pointing to your Render backend URL. `frontend/vercel.json` handles SPA rewrites.
- **Backend (Render):** Set Root Directory to `backend`, Start Command `npm start`, and configure `PORT`, `FRONTEND_URL`, `JWT_SECRET`, and `GEMINI_API_KEY`.
