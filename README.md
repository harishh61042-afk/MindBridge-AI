# MindBridge AI — Multimodal AI Assistant

> One assistant, many possibilities.

B.Tech Major Project (CSE) — KPRIT, 2026–2027
An AI web app for Education, Healthcare, and Career guidance using Google Gemini.

## Quick Start (VS Code)

1. Open this folder (`MindBridge-AI`) in VS Code: **File → Open Folder**.
2. Install recommended extensions (VS Code will prompt, or use Extensions view → search "Python" and "ESLint/Prettier").
3. **Backend**:
   - Open the terminal and run:
     ```powershell
     cd backend
     .\venv\Scripts\Activate.ps1
     python app.py
     ```
     (First time only: `pip install -r requirements.txt`)
4. **Frontend** (new terminal):
   ```powershell
   cd frontend
   npm run dev
   ```
5. Open http://localhost:5173

## What's included

- **Backend** (Flask + SQLite): auth (register/login/guest), profile, chat, history, feedback, settings, image upload, audio transcription. Google Gemini integration via `google-generativeai` with domain-specific assistants (Education, Healthcare, Career, General).
- **Frontend** (React + Vite + Tailwind): chat UI for all 4 assistants, markdown rendering, image upload, voice recording, dark/light mode, chat history, feedback.
- **AI**: domain routing, context window, image understanding (Gemini Vision), audio transcription, safety rules (healthcare never diagnoses/prescribes).

## Configuration

Backend `.env` (already created with safe defaults):
```
GEMINI_API_KEY=
GEMINI_MODEL=gemini-1.5-flash
DATABASE_URL=sqlite:///mindbridge.db
FRONTEND_URL=http://localhost:5173
```

To enable AI: sign in at https://aistudio.google.com/, create an API key, and paste it into `backend/.env` as `GEMINI_API_KEY=...`, then restart the backend.

Frontend `.env` is optional — it falls back to `/api` (proxied to the backend by Vite).

## Database

SQLite file is created at `backend/instance/mindbridge.db` on first run. Tables: `users`, `user_profiles`, `conversations`, `messages`, `attachments`, `feedback`, `user_settings`, `sessions`.

## Troubleshooting

- **Backend won't start**: run `cd backend` then `.\venv\Scripts\Activate.ps1` and `python app.py`.
- **DLL load failed (SQLAlchemy)**: make sure you're using the `backend\venv\Scripts\python.exe`, not a global install.
- **Frontend can't reach API**: ensure the backend is running on port 5000 and `FRONTEND_URL` matches.
- **AI errors**: the app shows a clear "AI service not configured" message when `GEMINI_API_KEY` is empty — that is expected until you add a key.

## Running tests

```powershell
# Backend
cd backend
.\venv\Scripts\Activate.ps1
pytest

# Frontend
cd frontend
npm test
```
