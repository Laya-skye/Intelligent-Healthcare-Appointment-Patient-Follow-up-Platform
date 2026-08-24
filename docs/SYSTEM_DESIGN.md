# Intelligent Healthcare Appointment & Patient Follow-up Platform — System Design

This document describes the architecture, data model, core flows, and design decisions behind CareFlow, a full-stack healthcare appointment platform with AI-assisted clinical triage.

## Table of Contents

1. [Overview](#1-overview)
2. [High-Level Architecture](#2-high-level-architecture)
3. [Component Breakdown](#3-component-breakdown)
4. [Data Model](#4-data-model)
5. [Core Flows](#5-core-flows)
6. [AI Integration & Fallback Chain](#6-ai-integration--fallback-chain)
7. [Concurrency & Data Integrity](#7-concurrency--data-integrity)
8. [Background Jobs](#8-background-jobs)
9. [Security](#9-security)
10. [Deployment Architecture](#10-deployment-architecture)
11. [Design Trade-offs & Future Improvements](#11-design-trade-offs--future-improvements)

---

## 1. Overview

CareFlow connects three user roles — **patients**, **doctors**, and **clinic administrators** — around a single core object: the appointment. The system's design goals were:

- **Correctness under concurrency** — a time slot must never be double-booked, even if two patients submit a booking request at the same instant.
- **Graceful AI degradation** — clinical triage should attempt an LLM call, but the app must never be *blocked* by an AI provider being slow, rate-limited, or unconfigured.
- **Zero-friction local setup** — a developer should be able to clone the repo and run it with no external accounts required (the database, AI, email, and calendar integrations all have working fallbacks or are optional).
- **Role-scoped access** — each portal (patient/doctor/admin) only sees and can act on data relevant to its role, enforced at the API layer, not just hidden in the UI.

---

## 2. High-Level Architecture

```mermaid
flowchart TB
    subgraph Client["Client (Browser)"]
        UI["React 18 SPA<br/>Vite + Tailwind + Framer Motion"]
    end

    subgraph Render["Render (Hosting)"]
        FE["Static Site<br/>healthslot-frontend"]
        BE["Node/Express Web Service<br/>healthslot-backend"]
    end

    subgraph External["External Services"]
        Mongo[("MongoDB Atlas")]
        Gemini["Google Gemini API<br/>(AI triage/summary)"]
        Ollama["Local Ollama<br/>(dev-only fallback)"]
        Gmail["Gmail SMTP<br/>(Nodemailer)"]
        GCal["Google Calendar API<br/>(OAuth 2.0)"]
    end

    UI -->|HTTPS| FE
    UI -->|"REST API, JWT Bearer"| BE
    BE -->|Mongoose| Mongo
    BE -->|HTTPS| Gemini
    BE -.->|"local network, dev only"| Ollama
    BE -->|SMTPS| Gmail
    BE -->|"OAuth 2.0"| GCal
    BE -->|"node-cron, daily 9AM"| BE
```

The frontend is a static single-page app — it holds no server-side state and talks to the backend exclusively over a REST API secured with JWT bearer tokens. The backend is a single Express process that owns all business logic, the database connection, the scheduled job, and every third-party integration. There is no message queue, no separate worker process, and no server-side session store — deliberately, given the scale this app targets (see [§11](#11-design-trade-offs--future-improvements)).

---

## 3. Component Breakdown

### Frontend (`/frontend`)
- **React 18 + Vite** — component tree, no SSR (pure client-rendered SPA)
- **React Router v6** — client-side routing; `ProtectedRoute` gates authenticated routes and redirects based on JWT-decoded role
- **Axios** — single configured instance (`src/services/api.js`) with a request interceptor that attaches `Authorization: Bearer <token>` from `localStorage`, and a response interceptor that clears the session on `401`
- **Tailwind CSS + Framer Motion** — styling and animation; no CSS-in-JS runtime cost
- **State**: no global state library. Auth state lives in a single `AuthContext`; everything else is local component state fetched per-page on mount. This is intentional — the app has no cross-page state that needs sharing beyond "who is logged in."

### Backend (`/backend`)
Standard MVC-ish layering:
- **`routes/`** — Express routers, one per resource area (`auth`, `patient`, `doctor`, `admin`, `calendar`), each wrapped with `protect` (JWT verification) and `authorize(...roles)` (RBAC) middleware from `middleware/authMiddleware.js`
- **`controllers/`** — request handlers containing business logic
- **`models/`** — Mongoose schemas (`User`, `Doctor`, `Appointment`, `MedicationReminder`)
- **`services/`** — integration adapters, each independently optional/fallback-capable:
  - `llmService.js` — AI triage/summary (Gemini → Ollama → heuristic, see [§6](#6-ai-integration--fallback-chain))
  - `emailService.js` — Nodemailer wrapper (falls back to console-logging if unconfigured)
  - `calendarService.js` — Google Calendar OAuth + event CRUD (falls back to a mock "demo sync" mode if unconfigured)
  - `slotService.js` — pure function computing available time slots from a doctor's working hours/duration
  - `seedService.js` — idempotent demo-account bootstrapper, called both on server start and on-demand from the login endpoint (see [§5.1](#51-authentication--demo-bootstrap))
- **`jobs/reminderJob.js`** — `node-cron` daily task for medication reminder emails

### Database
**MongoDB** via Mongoose. Chosen for schema flexibility around the `preVisitSummary`/`postVisitSummary` fields (AI-generated content whose shape can evolve) and because the core write pattern — create an appointment, mutate its status — maps cleanly onto document updates without needing joins.

---

## 4. Data Model

```mermaid
erDiagram
    User ||--o| Doctor : "has profile (if role=doctor)"
    User ||--o{ Appointment : "books (as patient)"
    Doctor ||--o{ Appointment : "receives"
    Appointment ||--o| MedicationReminder : "generates on completion"
    User ||--o{ MedicationReminder : "receives"

    User {
        ObjectId _id
        string name
        string email UK
        string password "bcrypt hash"
        enum role "patient|doctor|admin"
        string googleRefreshToken "nullable"
    }

    Doctor {
        ObjectId _id
        ObjectId user FK "unique"
        string specialisation
        object workingHours "start, end"
        array workingDays
        number slotDurationMins
        array leaveDays
    }

    Appointment {
        ObjectId _id
        ObjectId patient FK
        ObjectId doctor FK
        date slotStart
        date slotEnd
        enum status "booked|cancelled|completed"
        string symptomsText
        object preVisitSummary "urgency, chiefComplaint, questions"
        string postVisitNotes
        string postVisitSummary
        string calendarEventIdPatient
        string calendarEventIdDoctor
    }

    MedicationReminder {
        ObjectId _id
        ObjectId appointment FK
        ObjectId patient FK
        string medicationName
        number timesPerDay
        number durationDays
        date startDate
        date lastSentAt "nullable"
        boolean active
    }
```

**Design notes:**
- `User` is a single collection for all three roles rather than separate collections, since roles share the same auth fields (email/password/JWT) and only `Doctor` needs meaningfully different fields — modeled as a one-to-one extension (`Doctor.user` references `User._id`) rather than duplicating name/email onto a `Doctor` document.
- `Appointment.status` is a finite state machine (`booked → completed` or `booked → cancelled`), never reverses, and every transition is driven by a specific, auditable action (patient cancels, doctor completes, admin marks doctor on leave).
- The **partial unique index** on `Appointment { doctor, slotStart }` (filtered to `status: 'booked'`) is the single most important correctness guarantee in the schema — see [§7](#7-concurrency--data-integrity).

---

## 5. Core Flows

### 5.1 Authentication & Demo Bootstrap

```mermaid
sequenceDiagram
    participant C as Client
    participant A as Auth Controller
    participant DB as MongoDB

    C->>A: POST /api/auth/login {email, password}
    A->>DB: findOne({email})
    alt user not found AND email is a known demo account
        A->>DB: seedDemoData() (idempotent)
        A->>DB: findOne({email}) again
    end
    alt user found
        A->>A: bcrypt.compare(password, user.password)
        alt match
            A->>A: jwt.sign({id, role}, JWT_SECRET, 7d)
            A-->>C: 200 {token, user}
        else no match
            A-->>C: 400 Invalid credentials
        end
    else still not found
        A-->>C: 400 Invalid credentials
    end
```

The self-healing demo-seed step exists because the app is meant to be trivially demoable: if someone deploys the backend against a brand-new empty database and hits the "1-click demo login" button, the account is created on the spot rather than requiring a separate seed script to have been run.

Every subsequent request carries the JWT in an `Authorization: Bearer` header. `authMiddleware.protect` verifies and decodes it into `req.user = {id, role}`; `authMiddleware.authorize(...roles)` is layered on top per-route to enforce RBAC (e.g., only `role: 'admin'` can hit `DELETE /api/admin/doctors/:id`).

### 5.2 Appointment Booking (with AI Triage)

```mermaid
sequenceDiagram
    participant C as Patient (Client)
    participant P as Patient Controller
    participant LLM as llmService
    participant DB as MongoDB
    participant Mail as emailService
    participant Cal as calendarService

    C->>P: POST /api/patient/appointments {doctorId, slot, symptomsText}
    P->>LLM: generatePreVisitSummary(symptomsText)
    Note over LLM: Gemini → Ollama → heuristic fallback (§6)
    LLM-->>P: {urgency, chiefComplaint, questions}
    P->>DB: Appointment.create({...status: 'booked', preVisitSummary})
    alt duplicate slot (unique index violation)
        DB-->>P: E11000 duplicate key error
        P-->>C: 409 "Slot was just booked by someone else"
    else success
        DB-->>P: appointment document
        P->>Mail: sendEmail(patient, "Appointment Confirmed")
        P->>Mail: sendEmail(doctor, "New Appointment Booked")
        opt patient has connected Google Calendar
            P->>Cal: createCalendarEvent(patient)
        end
        opt doctor has connected Google Calendar
            P->>Cal: createCalendarEvent(doctor)
        end
        P-->>C: 201 {appointment}
    end
```

Note the ordering: **AI triage runs before the database write**, not after. This is deliberate — `preVisitSummary` is stored as part of the appointment document, so the triage result needs to exist before the insert. Because `generatePreVisitSummary` always resolves (it never throws past its own fallback chain), this doesn't introduce a failure path — worst case, it takes a few seconds and returns the heuristic result.

### 5.3 Doctor Completes a Consultation

The doctor submits free-text clinical notes plus optional prescription details. The backend calls `generatePostVisitSummary(clinicalNotes)` (same Gemini → Ollama → heuristic chain) to produce a patient-friendly rewrite, sets `status: 'completed'`, and — if a medication name was provided — creates a `MedicationReminder` document that the daily cron job (§8) will pick up.

### 5.4 Admin Marks a Doctor on Leave

```mermaid
sequenceDiagram
    participant A as Admin (Client)
    participant AC as Admin Controller
    participant DB as MongoDB
    participant Mail as emailService

    A->>AC: POST /api/admin/doctors/:id/leave {date}
    AC->>DB: push date into Doctor.leaveDays
    AC->>DB: find Appointments {doctor, status:'booked', slotStart in [date range]}
    loop each conflicting appointment
        AC->>DB: set status = 'cancelled'
        AC->>Mail: sendEmail(patient, "Appointment Cancelled - Doctor Unavailable")
    end
    AC-->>A: 200 {affectedCount, message}
```

This is the one place in the system where a single admin action cascades into multiple state changes and notifications — chosen to fail toward *patient awareness* (always notify) rather than silently leaving a booked slot on a day the doctor won't show up.

---

## 6. AI Integration & Fallback Chain

Both AI-driven features (`generatePreVisitSummary`, `generatePostVisitSummary` in `services/llmService.js`) follow the identical three-tier fallback, so the app degrades predictably regardless of what's configured in a given environment:

```mermaid
flowchart LR
    Start(["Triage/Summary requested"]) --> HasGemini{"GEMINI_API_KEY set?"}
    HasGemini -->|yes| CallGemini["Call Gemini API<br/>(8s timeout)"]
    CallGemini -->|success| Done1(["Return AI result"])
    CallGemini -->|"fail or timeout"| HasOllama
    HasGemini -->|no| HasOllama{"OLLAMA_URL set?"}
    HasOllama -->|yes| CallOllama["Call local Ollama<br/>(20s timeout)"]
    CallOllama -->|success| Done2(["Return AI result"])
    CallOllama -->|"fail or timeout"| Heuristic
    HasOllama -->|no| Heuristic["Rule-based heuristic<br/>(keyword matching)"]
    Heuristic --> Done3(["Return heuristic result"])
```

Each tier is wrapped in its own `try/catch`; a failure at any tier logs and falls through rather than propagating. The **heuristic fallback** is not a stub — it does real keyword-based urgency classification (e.g. "chest pain", "difficulty breathing" → High; "fever", "dizziness" → Medium) so the feature is meaningfully functional with zero external configuration.

**Operational lesson learned during deployment**: Google periodically deprecates model identifiers (`gemini-1.5-flash` was removed entirely) and "`-latest`" aliases can silently route to a heavier, "thinking"-enabled model under load, producing intermittent `503`s. The app now targets `gemini-flash-lite-latest` — a lighter tier better matched to this task's needs (structured JSON output, no multi-step reasoning) and empirically more available under load.

---

## 7. Concurrency & Data Integrity

The core correctness requirement — **no time slot is ever double-booked** — is enforced at the database layer, not in application code, because application-level "check-then-write" logic (query for conflicts, then insert if none found) is inherently racy under concurrent requests: two requests can both pass the "no conflict" check before either has written.

```js
appointmentSchema.index(
  { doctor: 1, slotStart: 1 },
  { unique: true, partialFilterExpression: { status: 'booked' } }
);
```

This is a **partial unique index**: MongoDB rejects any insert that would create a second document with the same `(doctor, slotStart)` pair *among documents where `status: 'booked'`*. Two concurrent booking requests for the same slot will both attempt the insert; MongoDB's index enforcement guarantees exactly one succeeds and the other raises a duplicate-key error (`E11000`), which the controller catches and turns into a `409 Conflict` response ("This slot was just booked by someone else. Please pick another slot.").

The partial filter is what allows a slot to be **rebooked after cancellation** — a cancelled appointment's status changes to `'cancelled'`, which removes it from the index's filter set, freeing the `(doctor, slotStart)` pair for a new booking without needing to delete the historical record.

---

## 8. Background Jobs

A single `node-cron` job (`0 9 * * *` — daily at 9 AM server time) drives medication reminders:

1. Load all `MedicationReminder` documents with `active: true`.
2. For each, compute `daysSinceStart`. If it has exceeded `durationDays`, flip `active: false` and skip (course finished).
3. Otherwise, send a reminder email and stamp `lastSentAt`.

This runs **inside the same Node process** as the API server (`jobs/reminderJob.js` is started from `server.js` after a successful DB connection) rather than as a separate worker — a deliberate simplicity trade-off given the job's low frequency and volume (see [§11](#11-design-trade-offs--future-improvements)). This is also *why the backend must be deployed as a persistent process* rather than serverless functions — a cron schedule registered inside a function that spins down between invocations would never fire.

---

## 9. Security

- **Passwords**: bcrypt-hashed (10 salt rounds), never returned in any API response (`.select('-password')` on user reads).
- **Auth tokens**: JWT, signed with `JWT_SECRET`, 7-day expiry, transmitted as a Bearer token (not a cookie — no CSRF surface for this API, since it's never invoked cookie-implicitly by a third-party page).
- **Authorization**: enforced per-route via `authorize(...roles)` middleware, not inferred from UI state — a patient JWT cannot successfully call an admin-only endpoint regardless of what the frontend renders.
- **Secrets**: all credentials (`MONGO_URI`, `JWT_SECRET`, API keys, SMTP credentials, OAuth client secret) are environment variables, never committed; `.env` is git-ignored, `.env.example` documents the shape without real values.
- **CORS**: currently open (`cors()` with no origin restriction) — acceptable for a public read/write API gated by per-request bearer-token auth rather than cookie/session trust, but see [§11](#11-design-trade-offs--future-improvements) for tightening this for a production, non-demo deployment.

---

## 10. Deployment Architecture

Deployment is defined declaratively in [`render.yaml`](../render.yaml) (a Render Blueprint), which provisions both services from a single source of truth:

- **`healthslot-backend`** — a Render *Web Service* (persistent Node process, required for the cron job and long-lived DB connection — a serverless/function-based host would not keep the cron schedule alive). `JWT_SECRET` is auto-generated by the blueprint; all other credentials are marked `sync: false` (defined but deliberately left for manual entry in Render's dashboard, so no secret ever needs to pass through source control).
- **`healthslot-frontend`** — a Render *Static Site* built via `vite build`, with an SPA rewrite rule (`/* → /index.html`) so client-side routes like `/patient` don't 404 on direct load or refresh.

**A deployment-specific detail worth calling out**: the frontend's local dev server proxies `/api` to the backend (`vite.config.js`), but that proxy only exists in `vite dev` — it does not carry over to the built static output. In production, the frontend is built with `VITE_API_URL` pointing at the backend's real Render URL, baked into the JS bundle at build time (not read at runtime, since it's a static site with no server to inject env vars into a running process).

---

## 11. Design Trade-offs & Future Improvements

Decisions made for this project's current scale, with a note on what would change first if it needed to grow:

| Decision | Why, at this scale | What would change first |
|---|---|---|
| Cron job runs in-process on the API server | Simple, zero extra infrastructure, low volume (one daily pass over active reminders) | Move to a separate worker service (e.g. Render Cron Job) once reminder volume or job duration risks impacting API responsiveness |
| No caching layer | Read volume is low; MongoDB Atlas handles current load comfortably | Add Redis for doctor/slot-availability reads if traffic grows, since availability is computed per-request from working hours + existing bookings |
| Open CORS policy | Acceptable for a bearer-token-authenticated API with no cookie-based trust | Restrict `cors()` to the known frontend origin(s) via `FRONTEND_URL` once the deployed domain set is finalized |
| Single Mongo `User` collection for all roles | Shared auth fields, only one role needs schema extension | If role-specific fields grow substantially, consider Mongoose discriminators for cleaner separation |
| AI calls block the HTTP response (no async job queue) | Triage/summary generation is fast enough (seconds) that synchronous is simpler and gives the user an immediate result | If a slower/heavier model were introduced, move triage to a background job with a "processing" status and client-side polling |
| Render free tier (cold starts after inactivity) | Zero cost for a demo/portfolio deployment | Upgrade to a paid Render instance (always-on) for a production audience that can't tolerate a 30-60s first-request delay |
