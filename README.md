# Study Desk — School RAG Assistant

A RAG (Retrieval-Augmented Generation) web app for schools. Students and teachers upload
textbooks, syllabi, and notes (PDF/DOCX/PPTX/TXT); students then ask questions and get
answers grounded only in that material, with clickable sources.

**Stack — 100% free tier:**
- Frontend: React + Vite + Tailwind, hosted on Render Static Site (or Vercel)
- Backend: FastAPI, hosted on Render free Web Service
- Embeddings + answers + AI quiz generation: Google Gemini free API
- Vector database (textbooks/notes): Qdrant Cloud free forever cluster (1GB)
- Relational database (accounts, activity logs, quizzes): Supabase free Postgres

**Roles:**
- **Teacher** logs in with one shared access code. Can upload/delete materials, create
  individual student accounts, generate AI quizzes from uploaded materials, and view a
  dashboard of usage and quiz performance per class.
- **Student** logs in with an individual username/password created by a teacher. Can chat
  with the materials for their own class and take quizzes — nothing else.

```
school-rag/
├── backend/     FastAPI app (upload, chat, document management)
├── frontend/    React app (chat UI, upload sidebar)
└── render.yaml  One-click Render blueprint
```

---

## 1. Get your free API keys (10 minutes)

### Google Gemini (embeddings + answers)
1. Go to https://aistudio.google.com/apikey
2. Sign in with a Google account, click **Create API key**.
3. Copy it — this is `GEMINI_API_KEY`.
4. Free tier limits (Gemini 2.0 Flash, subject to change): generous daily request quota,
   enough for a classroom. If you hit rate limits, the app will simply return a slower
   or failed response — no charge is ever made.

### Qdrant Cloud (vector database, for textbooks/notes)
1. Go to https://cloud.qdrant.io and sign up free.
2. Create a **Free cluster** (1GB storage, no credit card required).
3. From the cluster dashboard, copy the **Cluster URL** (`QDRANT_URL`, looks like
   `https://xxxxx.cloud.qdrant.io`) and generate an **API key** (`QDRANT_API_KEY`).

### Supabase (Postgres database, for accounts/activity/quizzes)
1. Go to https://supabase.com and sign up free.
2. Create a new project (free tier, no credit card required). Pick any region and set a
   database password (save it, you'll need it below).
3. In the project, go to **Project Settings → Database → Connection string**, and copy
   the **URI** under "Session pooler" (it works better than the direct connection on
   Render's free tier). It looks like:
   `postgresql://postgres.xxxxx:[YOUR-PASSWORD]@aws-0-xxxxx.pooler.supabase.com:5432/postgres`
4. Replace `[YOUR-PASSWORD]` with your actual database password. This full string is
   `DATABASE_URL`.

### JWT secret (signs student/teacher login sessions)
Generate one locally and save it as `JWT_SECRET`:
```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

### Pick a teacher passcode
Any string, e.g. `staff-2026`. This is `TEACHER_ACCESS_PASSWORD` — shared among
teachers/staff only. Students don't use a shared code anymore; each student gets an
individual username/password that a teacher creates for them from the Students page.

---

## 2. Run it locally first (recommended)

**Backend**
```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env          # then fill in your keys in .env
uvicorn app.main:app --reload --port 8000
```

**Frontend** (new terminal)
```bash
cd frontend
npm install
cp .env.example .env          # VITE_API_BASE_URL=http://localhost:8000
npm run dev
```

Open http://localhost:5173, enter your access password, upload a chapter PDF, and ask a
question about it.

---

## 3. Deploy for free on the internet

### Push to GitHub
```bash
cd school-rag
git init && git add . && git commit -m "Study Desk RAG app"
```
Create a new repo on https://github.com/new, then:
```bash
git remote add origin https://github.com/<you>/school-rag.git
git push -u origin main
```

### Option A — One-click with the Render Blueprint
1. Go to https://render.com, sign up free (no card required for free tier).
2. **New > Blueprint**, connect your GitHub repo. Render reads `render.yaml` and creates
   both services (`school-rag-backend`, `school-rag-frontend`) automatically.
3. When prompted, fill in the env vars marked `sync: false`:
   - Backend: `GEMINI_API_KEY`, `QDRANT_URL`, `QDRANT_API_KEY`, `APP_ACCESS_PASSWORD`,
     and `CORS_ORIGINS` — leave this blank for now, you'll set it after step 4.
   - Frontend: `VITE_API_BASE_URL` — leave blank for now too.
4. Deploy. Once both services are live, copy their URLs from the Render dashboard, e.g.:
   - Backend: `https://school-rag-backend.onrender.com`
   - Frontend: `https://school-rag-frontend.onrender.com`
5. Go back into the **backend** service → Environment → set `CORS_ORIGINS` to your
   frontend URL (`https://school-rag-frontend.onrender.com`) → Save (triggers redeploy).
6. Go into the **frontend** service → Environment → set `VITE_API_BASE_URL` to your
   backend URL → Save (triggers redeploy).
7. Open the frontend URL — you're live.

### Option B — Manual setup (if you skip the blueprint)
**Backend on Render:**
1. New → Web Service → connect repo → set **Root Directory** to `backend`.
2. Build command: `pip install -r requirements.txt`
3. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Add the env vars from `backend/.env.example` under the service's Environment tab.
5. Plan: Free.

**Frontend on Render (Static Site) or Vercel:**
- Render: New → Static Site → Root Directory `frontend` → Build command
  `npm install && npm run build` → Publish directory `dist`.
- Vercel: import repo, set root directory to `frontend`, framework preset "Vite" —
  Vercel auto-detects build settings.
- Either way, set `VITE_API_BASE_URL` to your deployed backend URL.
- Set the backend's `CORS_ORIGINS` to match the frontend's final URL.

---

## 4. Using the app

- Open the site — you'll see **Student Login** and **Teacher Login**.
- **Teachers:** click Teacher Login, enter the teacher access code. You land on the
  **Dashboard**, with a nav bar for Dashboard / Classrooms / Students / Quizzes.
  - **Classrooms:** pick a standard, upload PDF/DOCX/PPTX/TXT materials (optionally
    tagged with a topic like "Science"), delete outdated ones, and chat with the
    materials yourself to sanity-check them.
  - **Students:** pick a standard, create individual student accounts (username +
    password), and see per-student stats — questions asked, last active date, quiz
    attempts, and average quiz score.
  - **Quizzes:** pick a standard, optionally narrow by topic, and generate an AI quiz
    from whatever's already uploaded for that class. Delete old quizzes any time.
  - **Dashboard:** overview stats for all classes or one specific standard — student
    count, documents, questions asked, quizzes created, attempts, and average score.
- **Students:** click Student Login, enter the username/password a teacher gave you. You
  land straight in your class's chat. A "Quizzes" tab lets you take any quiz your teacher
  has generated for your class and see your score immediately after submitting.
- Either role, inside a classroom: ask questions in the chat. Answers cite the source
  document, page, and excerpt — click a source tab to expand it.

## 5. Free-tier limits to know

- **Render free web services spin down after ~15 minutes of inactivity.** The first
  request after idle time can take 30-50 seconds to "wake up" — normal, not a bug.
- **Scanned/image-only PDFs** won't extract text (no OCR built in). Use text-based PDFs,
  or export a text layer first.
- **Qdrant free cluster** caps at 1GB — plenty for hundreds of chapters of text, but
  delete old documents each term to stay comfortably under that.
- **Gemini free tier** has daily/per-minute request caps that reset regularly; fine for
  a single classroom's normal usage.

## 6. Extending it later
- Swap the single shared password for real per-student logins if you outgrow it.
- Add OCR (e.g. a free Tesseract step) for scanned textbook pages.
- Add a teacher-only view to see which questions students ask most.
