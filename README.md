# DocHub

A web-based hub to capture raw ideas, tag business roles, and generate structured role-specific documentation with an LLM. Documents live in a Git-style flow: change requests (pull-request-like), reviews (approve/reject/comment), version history, and audit trail.

## Features

- **Capture ideas** - Describe a raw idea and tag the roles that will own it (e.g. Product Manager, Front-end Developer, HR, Legal).
- **AI first draft** - Generate a structured doc draft from the idea + roles (Ollama local-first, OpenAI fallback).
- **Documents** - Each doc has title, description, roles, and versioned content.
- **Change requests** - Propose edits (like PRs); base version vs proposed content.
- **Reviews** - Approve, reject, or comment on change requests.
- **Merge** - Merging creates a new version and updates the document.
- **Audit log** - Full history of document and change-request actions.

## Tech stack

- **Next.js 16** (App Router)
- **PostgreSQL** (schema run in DBeaver or any client)
- **Drizzle ORM**
- **React Query**, **React Hook Form**, **Zod**
- **Tailwind CSS**, **Radix UI**-based components
- **Ollama** (local/free) or **OpenAI** for draft generation

## Setup

**First time on this machine?** See **[docs/SETUP_LOCAL.md](docs/SETUP_LOCAL.md)** for step-by-step local PostgreSQL + DBeaver setup, or run `./setup-local.ps1` in the project root.

### 1. Database (DBeaver or any PostgreSQL client)

Create a database, then run the schema:

```bash
# From project root
psql -U youruser -d yourdb -f docs/schema.sql
```

Or in DBeaver: open `docs/schema.sql` and execute it against your database.

### 2. Environment

Copy the example env and set values:

```bash
cp .env.example .env
```

- **DATABASE_URL** - PostgreSQL connection string, e.g. `postgresql://user:password@localhost:5432/docshub`
- **LLM_PROVIDER** - `auto` (default), `ollama`, or `openai`
- **OLLAMA_BASE_URL** - Local Ollama endpoint, default `http://127.0.0.1:11434`
- **OLLAMA_MODEL** - Local model name, e.g. `llama3.1:8b`
- **OPENAI_API_KEY** - Optional fallback if Ollama is unavailable

### 3. Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. (Optional) Drizzle migrations

If you prefer Drizzle to manage migrations instead of raw SQL:

```bash
npm run db:generate
npm run db:migrate
```

Schema is in `src/lib/db/schema.ts`; the SQL in `docs/schema.sql` matches it.

## Project structure

- `src/app/` - App Router pages and API routes
- `src/features/` - Feature modules (documents, versions, change-requests, reviews, audit-log, idea-capture)
- `src/components/ui/` - Shared UI (Button, Card, Form, etc.)
- `src/lib/db/` - Drizzle schema and client
- `docs/schema.sql` - PostgreSQL schema for DBeaver / manual run

## API overview

| Method | Path | Description |
|--------|------|-------------|
| GET    | /api/documents | List documents |
| POST   | /api/documents | Create document (optional initial version) |
| GET    | /api/documents/[id] | Get document (with latest content) |
| GET    | /api/documents/[id]/versions | List versions |
| POST   | /api/documents/[id]/versions | Create version |
| GET    | /api/documents/[id]/audit-log | Audit log |
| GET    | /api/change-requests | List change requests (?documentId=) |
| POST   | /api/change-requests | Create change request |
| GET    | /api/change-requests/[id] | Get change request |
| PATCH  | /api/change-requests/[id] | Update status (e.g. approved, merged) |
| GET    | /api/change-requests/[id]/reviews | List reviews |
| POST   | /api/change-requests/[id]/reviews | Add review |
| POST   | /api/generate-draft | Generate doc draft from idea + roles (LLM) |

## License

Private / your choice.
