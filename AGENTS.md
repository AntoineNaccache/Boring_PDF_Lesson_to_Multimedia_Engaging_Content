# AGENTS.md

## Cursor Cloud specific instructions

This repo is **DocuMorph**, an AI PDF → multimedia converter. It has three runnable
pieces:

| Piece | Path | Runs? | Notes |
|-------|------|-------|-------|
| Backend API (FastAPI) | `backend/` | Yes | Core engine. Runs locally with SQLite, no Docker/Postgres/Redis needed. |
| Frontend (Next.js 16) | `frontend/` | Dev server boots, but pages 500 | Blocked by missing `frontend/lib/` source (see below). |
| Standalone "PDF Brain" tool | `Pdf_Chatbot_processor/` | Yes (PDF extraction) | Static app; chat needs an external/local LLM (see below). |

The update script only installs dependencies (`backend` pip deps + `frontend` npm
deps). Everything below is startup/run guidance — none of it belongs in the update
script.

### Environment files (create these; they are git-ignored)
- `backend/.env` — required. The backend reads it via `pydantic-settings`. Minimum for
  local dev:
  - `DATABASE_URL=sqlite:///./documorph.db` (avoids needing Postgres; a seeded
    `backend/documorph.db` already exists and tables auto-create on startup).
  - `OPENAI_API_KEY=<any non-empty value>` — **required just to boot**, because
    `conversions.py` instantiates `AIService()` → `OpenAI(api_key=...)` at import time,
    which raises if the key is missing. A placeholder lets health/upload/job-status
    endpoints work; real AI conversion + chat need a genuine key.
  - Do **not** set `BACKEND_CORS_ORIGINS` as a comma-separated string in `.env` —
    `pydantic-settings` JSON-parses `List` fields and errors on a bare string. Either
    omit it (the config default already allows `localhost:3000`/`:8000`) or use a JSON
    array: `BACKEND_CORS_ORIGINS=["http://localhost:3000"]`.
- `frontend/.env.local` — `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`.

### Running the services (dev mode)
- Backend: from `backend/`, `./venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload`.
  - Health: `curl http://localhost:8000/health`. Swagger UI at `/docs`. API base is `/api/v1`.
- Frontend: from `frontend/`, `npm run dev` (port 3000).
- Standalone tool: from `Pdf_Chatbot_processor/`, `python3 -m http.server 8080`.

### Known blockers / gotchas (pre-existing, not environment issues)
- **Frontend does not compile:** every page imports `@/lib/utils` (the shadcn `cn`
  helper) and the upload/results pages import `@/lib/api`, but `frontend/lib/` does not
  exist in the repo on any branch. The root `.gitignore` line `lib/` (leftover from a
  Python template) causes it to be ignored, so it was never committed. `npm run dev`
  starts fine, but requesting any route returns HTTP 500 `Module not found: Can't
  resolve '@/lib/utils'`. Restoring/authoring `frontend/lib/utils.ts` and
  `frontend/lib/api.ts` is required to run the frontend — this is application code, not
  environment setup.
- **`npm run lint` fails:** the script is `eslint .` but `eslint` is not a declared
  dependency, so it errors with `eslint: not found`. There is no lint tooling wired up.
- **No automated tests:** there is no backend test suite (no `pytest`, no `tests/`) and
  no frontend test runner configured.
- **Standalone tool chat:** `Pdf_Chatbot_processor` extracts PDF text locally via
  PDF.js (works offline), but answering questions needs either a local Ollama server at
  `localhost:11434` or a cloud LLM. Its default cloud endpoint
  (`https://text.pollinations.ai/openai`) works from server-side requests but returns
  403 for anonymous browser-origin requests, so browser chat needs an API key or Ollama.
- **Redis is not actually used:** jobs run via FastAPI in-process `BackgroundTasks`;
  there is no RQ worker. `/api/v1/health/detailed` hard-codes `"redis":"ok"`.
- `backend/documorph.db` is tracked in git; running the backend writes rows to it. Don't
  commit that churn (`git checkout -- backend/documorph.db`), or point `DATABASE_URL`
  elsewhere.
