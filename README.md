# P013 · Question Pool and Parameterized Exams (Bancă de Întrebări și Examene Parametrizate)

Web platform for administering online mathematics examinations across grade levels, featuring question pools, parameterized numerical questions, authoritative server timers, autosave resilience, manual grading workflows, and item psychometric analytics.

- **Live:** https://exam-platform-web-ip0s.onrender.com (API: https://exam-platform-api-hwy2.onrender.com)
- **Hand-in sheet:** [SUBMISSION.md](SUBMISSION.md) · **Question validation and pilot:** [BANK.md](BANK.md) · **API:** [docs/API.md](docs/API.md)

---

## 1. Project Overview & Client Context

- **Catalog Project:** P013 (Category C: University / Education)
- **Target Audience:** Mathematics education across grade levels (grades 5–8, with 6th Grade Mathematics as the reference pool and pilot dataset)
- **Client / Domain Expert:** Middle-school Mathematics Teacher (see [INTERVIEW.md](INTERVIEW.md))
- **Domain Terminology:** Strictly adheres to [CONTEXT.md](CONTEXT.md) (**Exam**, **Candidate**, **Examiner**, **Attempt**, **Submission**).

---

## 2. Personal Project Variables

As required by the project specifications ([catalog-de-proiecte-web.md](catalog-de-proiecte-web.md#L910-L915)), the specific parameters established for this implementation are:

1. **Discipline & Question Pool Content:**
   - **Discipline:** Mathematics across grade levels, with 6th-Grade Mathematics (*Matematică - Clasa a VI-a*) as the initial reference pool.
   - **Topic of the pilot pool:** *Divizibilitate* (divisibility), 60 questions in one pool, *Divizibilitate – clasa a VI-a*.
   - **Pool Size:** Minimum 60 real questions, each validated by at least 2 peers, and run in a live pilot test with at least 10 **Candidates**. The questions live in the database (seeded once, then edited in the app); `BANK.md` is the validation and pilot log (who validated each question, when, what they corrected, and the pilot results).
2. **Scoring & Grading Model:**
   - **Total Points:** 100 points maximum (grades 1.0 to 10.0).
   - **Baseline:** 10 points *din oficiu* (minimum grade is 1.0; question scores cannot result in negative points).
   - **Subject 1 (30 points):** 6 questions $\times$ 5 points each. Fully auto-graded binary scoring (full points or 0; no partial credit).
   - **Subject 2 (60 points):** 3 multi-step problems of 20 points each (D-062). Graded manually by the **Examiner** post-**Submission**, supporting partial points.
   - **Negative Marking:** Strictly disallowed across all question types.
3. **Timer Authoritativeness & Expiration Grace Period:**
   - **Server-Authoritative Clock:** Duration (e.g., 50 minutes) tracked strictly by the backend. Every **Attempt** gets the full duration from its own start; the Exam's closing time only stops new Attempts from starting (D-021).
   - **Expiration Grace Period:** **30 seconds** buffer allowing in-flight autosave/submission requests delayed by network latency before hard rejection.
4. **Answer Matching (D-006, D-064):**
   - **Exact Match (tolerance = 0):** Numerical answers require exact integer or exact terminating decimal matches; both `2,5` and `2.5` are accepted. A fraction must be in the form the **Examiner** expects.
   - **Text answers:** case, extra whitespace and diacritics are ignored; the **Examiner** can list several accepted answers.
   - **Powers:** where a question's key allows it, a numeric answer may also be written as a product of powers (`2^3·3^2`), graded by its value (D-064).
5. **Attempt Policy:**
   - **Configurable Attempts:** The **Examiner** can configure the allowed number of **Attempts** per **Exam** (supporting single or multiple attempts) along with score policy (e.g., highest score or latest score).

---

## 3. Technology Stack

In accordance with [catalog-de-proiecte-web.md](catalog-de-proiecte-web.md#L48-L67) and repository decisions:

- **Backend:** Laravel 13 providing a headless REST API, with Laravel Sanctum for authentication, Eloquent ORM for migrations and seeds, and scheduled tasks for automatic submission sealing.
- **Frontend:** React + Vite building an interactive Single Page Application (SPA) for Candidates, Examiners, and Administrators.
- **Database:** PostgreSQL 16 managing relational persistence with versioned Eloquent migrations and foreign key constraints across at least 6 core entities.
- **Containerization & Local Dev:** Docker Compose (`docker compose up`) runs PostgreSQL and the Laravel API.
- **API Contracts:** Fully documented REST endpoints with request/response payloads registered in [docs/agents/CONTRACTS.md](docs/agents/CONTRACTS.md).
- **Styling:** Tailwind CSS adhering to the visual tokens and accessibility criteria in [docs/design/DESIGN.md](docs/design/DESIGN.md).
- **Automated Testing Suite:** Pest PHP for backend tests, Vitest for frontend unit/integration tests, and Playwright for E2E user flows and screenshots of every screen, light and dark.
- **Repository Layout:** Two-folder monorepo structure (`backend/` for Laravel 13, `frontend/` for React + Vite SPA, root `docker-compose.yml`).


### Architecture

```mermaid
flowchart LR
    B["Browser<br/>React + Vite SPA"] -- "HTTPS, JSON<br/>Sanctum bearer token" --> A["Laravel 13 API<br/>(Docker on Render)"]
    S["Static site<br/>(Render)"] -. serves the SPA .-> B
    A --> D[("PostgreSQL 16<br/>Render")]
    A -- "Subject II photos" --> R[("Cloudflare R2<br/>object storage")]
    C["cron-job.org<br/>every 5 min"] -- "POST /api/cron/seal-expired" --> A
```

The API is the only place that knows the time, the drawn values and the answer keys: the timer, the grace period, value drawing (seeded), grading and item analysis all run on the server. Expired Attempts are sealed when read and by the pinged job (D-044), so a closed browser still gets submitted. Locally, `docker compose up` runs the API and PostgreSQL; photos go to the local disk.

### Run locally

Needs Docker and Node (version in `frontend/.nvmrc`); no PHP on the host.

```bash
docker compose up -d                        # PostgreSQL + API on http://localhost:8000
docker compose exec api ./vendor/bin/pest   # backend tests
docker compose exec api php artisan migrate --seed   # local demo accounts, one per role (DatabaseSeeder)
docker compose exec api php artisan app:load-questions examiner@example.test   # the real question bank

cd frontend
cp .env.example .env                        # VITE_API_BASE_URL=http://localhost:8000/api
npm install
npm run dev                                 # SPA on http://localhost:5173
npm run test                                # frontend tests
```

The first `docker compose up` installs the Composer packages, creates `backend/.env` with its own key and runs the migrations. Environment variables: `backend/.env.example`, `frontend/.env.example`.

The question bank comes from `backend/database/seeders/data/questions.yaml` (format and examples in `questions.template.yaml` next to it). `app:load-questions` only inserts questions whose code is not in the database yet, so it can be run again safely; how to load the live database is at the top of `questions.yaml`.

---

## 4. User Roles & Access Control

The platform enforces three distinct authorization tiers:

1. **Candidate (Student):**
   - Self-registers with email and password, and joins a class with its join code; membership is pending until the **Examiner** accepts (D-028).
   - Views the **Exams** published to their class (D-015) and their schedules.
   - Takes active **Attempts** with persistent autosave, server-synchronized timer, and recovery across reloads/disconnections.
   - Sees no score until the **Examiner** publishes results; then accesses read-only review, scoring breakdowns, and **Examiner** feedback (D-019).
2. **Examiner (Teacher):**
   - Accounts are created by an Administrator; there is no Examiner self-registration (D-054).
   - Creates classes, shares their join codes, and accepts or declines joining **Candidates** (D-028).
   - Manages their private Question Bank (questions tagged with one of their own competences and one of their own topics, a grade level, difficulty, Variants and value bounds (D-058)), and can publish questions to a shared library or copy others' into their own pool (D-027, D-040).
   - Configures **Exam** templates (question draw rules, timing, deadlines) and publishes them to classes.
   - Manages the **Manual Grading Queue** to review and score **Subject 2** submissions with partial credit.
   - Accesses the **Item Analysis & Analytics Dashboard** (facility index, discrimination, distractor analysis, class average/median).
3. **Administrator:**
   - Creates **Examiner** accounts, sees every account, sets temporary passwords (the user chooses a new one at the next sign-in) and deactivates accounts (D-054).
   - Sees every **Exam** on the platform, read-only (DS-012).

---

## 5. Question Types & Data Model

### Supported Question Formats
- **Alegere duală (Dual Choice / True-False):** Binary choice (Subject 1).
- **Alegere simplă (Single Choice):** at least 2 radio options, 1 correct (Subject 1).
- **Alegere multiplă (Multiple Choice):** Checkboxes; all-or-nothing (Subject 1).
- **Răspuns scurt & Completare (Short Answer / Fill-in-the-blank):** Text or numeric input with exact matching (Subject 1).
- **Pools, Variants and parameterization (any question, D-057):** Questions are fixed by default. Each blueprint Item draws from one of the Examiner's **pools**: each **Attempt** gets one random Ready question from that pool with the Item's competence and difficulty (a **Variant**), never the same question twice in one Attempt. A question may also draw values per **Attempt** from simple min/max bounds (e.g. `a > b`), previewed by the **Examiner** before publishing. The picked question, the drawn values and the expected answer are stored on the **Attempt** for auditability, and formulas are evaluated server-side with a sandboxed PHP mathematical expression library (never `eval()`).
- **Problemă structurată (Multi-step Problem):** Step-by-step reasoning or mathematical proof submitted for manual grading (Subject 2), supporting up to 3 photos of handwritten solution work per problem (JPG, PNG or HEIC, 10 MB each, D-026) alongside a step summary text area.

> [!NOTE]
> The blueprint and pool rules are decided in D-057 and D-041 ([docs/agents/DECISIONS.md](docs/agents/DECISIONS.md)). Each Examiner writes their own competences (a code and what is assessed); each question has one topic from the Examiner's own list (D-058).

---

## 6. Screen Inventory & User Journeys

### Candidate Screens
1. **Authentication:** Login, Register. A forgotten password is reset by an Administrator, with a temporary password (D-054).
2. **Dashboard:** Active **Exams**, upcoming **Exams**, past **Attempts** (submitted and awaiting grading, or graded), and published grades.
3. **Exam Room / Taking View:** Authoritative countdown timer, autosave sync indicator, question navigator drawer, Subject 1 input components, Subject 2 text/step input areas, and explicit **Submission** trigger.
4. **Results / Review View:** Post-assessment feedback, showing candidate answers, correct answers, examiner comments, and score breakdown.

### Examiner Screens
1. **Dashboard:** Summary metrics (active exams, attempts in progress, submissions awaiting grading).
2. **Question Bank Manager:** Filterable table of the Examiner's bank (pools, topic labels, competences, grade level, difficulty, Draft / Ready), preview, and the question editor.
3. **Exam Builder / Editor:** Template manager defining duration, availability windows, the blueprint (ordered Items, each with a competence, difficulty, points and the pool it draws from, D-057) and target classes; the Subject I / Subject II structure is fixed (D-062).
4. **Manual Grading Queue:** List of ungraded **Subject 2** attempts with rubric scoring, partial credit inputs, and feedback boxes.
5. **Item Analysis & Analytics Dashboard:** Visual psychometric cards (difficulty %, point-biserial discrimination index, distractor frequency) and cohort stats (average, median).

### Administrator Screens
1. **User Management:** Examiner account creation, every account listed, temporary passwords, deactivation (DS-011).
2. **Exam Supervision:** Platform-wide, read-only directory of all exams, filtered by state (DS-012).

---

## 7. Project Boundaries & Out of Scope (Non-Goals)

To prevent scope creep and maintain alignment with the client's needs, the following capabilities are explicitly **NOT in the project**:

- **Webcam / Audio / AI Proctoring:** No facial recognition, audio monitoring, or biometric tracking.
- **Third-Party LMS Integrations:** No integrations with Google Classroom, Moodle, Adservio, or Canvas.
- **Automated Plagiarism Detection for Subject 2:** Subject 2 relies exclusively on manual review by the **Examiner**; no NLP or automated proof verification is performed.
- **Standalone Offline Mode:** Requires an active network connection (with autosave retry buffers for transient connection drops).
- **Live In-Exam Chat:** No communication channels between candidates and examiners during an active exam attempt.
- **Ordering Questions (Ordonare):** Excluded: the teacher does not use them (INTERVIEW.md, question 7; D-065).

---

## 8. What is done and what is not

**Done and live:** accounts and roles (Candidate, Examiner, Administrator); classes with join codes; the question bank with Draft / Ready, pools, competences, parameterised values and a shared library; the exam builder with blueprints drawn from pools; the exam room with the server timer, grace period, autosave, resume after refresh or a lost connection and automatic sealing; Subject II photo uploads; Subject I auto-grading and Subject II grading on a barem; answer-key correction with re-grading; published results for Candidates; item analysis; Examiner and Administrator overviews. The 60 validated questions are loaded on live.

**Not done:**
- The ordering question type: the teacher does not use it (D-065).
- Negative marking and partial credit on multiple choice: excluded by the client's scoring rules (D-005), so scoring has no per-exam settings for them or for rounding.
- Absolute or relative numeric tolerance: numeric answers match exactly (tolerance 0, D-006); either decimal separator is accepted and, where a question allows it, powers (D-064).
- Taking a question back out of the shared library: publishing is one-way for now; wanted, left for after delivery (Q-101).
- Changing one Candidate's Subject I score by hand: Subject I stays auto-graded; a wrong key is corrected in the question bank and re-grades every Attempt (D-046). The Examiner can see each Candidate's whole Attempt read-only (DS-019); an override is a future possibility (Q-102).

**Pilot:** ran on live on 2026-12-01 with 10 Candidates: mean grade 7.26, median 7.10, grades from 5 to 10; graded and published the same day, with no problems in the exam room or on hand-in (BANK.md §2). The item analysis flagged M6-DV-037 as the weak question (negative discrimination, answers at guessing level) and found that true/false items discriminate poorly (BANK.md §3).
