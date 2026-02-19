# Local PostgreSQL + DBeaver setup

Follow these steps to run DocHub with a local PostgreSQL database and DBeaver.

## 1. PostgreSQL installed

You should have PostgreSQL installed (e.g. from [postgresql.org/download/windows](https://www.postgresql.org/download/windows/)).

- Default port: **5432**
- You need the **postgres** user password (or a user you created).

## 2. Create the database

### Option A - Using DBeaver

1. Open **DBeaver**.
2. Create a connection: **Database** -> **New Database Connection** -> **PostgreSQL**.
3. Set:
   - **Host:** `localhost`
   - **Port:** `5432`
   - **Database:** `postgres` (to connect to the server first)
   - **Username:** `postgres` (or your user)
   - **Password:** your PostgreSQL password
4. **Test Connection** -> **Finish**.
5. Right-click the connection -> **SQL Editor** -> **New SQL Script**.
6. Run:
   ```sql
   CREATE DATABASE docshub;
   ```
7. In the connection list, **Refresh**; you should see **docshub**. Connect to **docshub** for the next step.

### Option B - Using command line

If `psql` is in your PATH (e.g. `C:\Program Files\PostgreSQL\16\bin`):

```powershell
psql -U postgres -c "CREATE DATABASE docshub;"
```

Enter your postgres password when prompted.

### Option C - Project helper script

From the project root:

```powershell
npm run db:setup
```

This uses `DATABASE_URL` from `.env` and will:
- Create the target database if missing
- Run `db/schema.sql` if the schema is not present

## 3. Run the schema in DBeaver

1. In DBeaver, connect to the **docshub** database (not `postgres`).
2. **SQL Editor** -> **New SQL Script** (or open a file).
3. Open the file **`docs/schema.sql`** from this project (or paste its contents).
4. Execute the script (**Ctrl+Enter** or **Execute**).
5. In the **Database Navigator**, refresh **docshub** -> **Schemas** -> **public** -> **Tables**. You should see: **Document**, **Version**, **ChangeRequest**, **Review**, **AuditLog**.

## 4. Set environment variables

1. In the project root, copy the example env file:

   **PowerShell:**
   ```powershell
   Copy-Item .env.example .env
   ```

   Or run the setup script:
   ```powershell
   .\setup-local.ps1
   ```

2. Edit **`.env`** and set at least:

   ```env
   DATABASE_URL=postgresql://USERNAME:PASSWORD@localhost:5432/docshub
   LLM_PROVIDER=auto
   OLLAMA_BASE_URL=http://127.0.0.1:11434
   OLLAMA_MODEL=llama3.1:8b
   ```

   Replace:
   - **USERNAME** - your PostgreSQL user (e.g. `postgres`)
   - **PASSWORD** - your PostgreSQL password (if it contains `@`, `#`, `%`, etc., URL-encode them)

3. Optional OpenAI fallback (if Ollama is unavailable):

   ```env
   OPENAI_API_KEY=sk-your-key-here
   OPENAI_MODEL=gpt-4o-mini
   ```

## 5. Ollama setup (for free local draft generation)

1. Install Ollama from [ollama.com](https://ollama.com/).
2. Pull a model:

```powershell
ollama pull llama3.1:8b
```

3. Start Ollama (if it is not already running):

```powershell
ollama serve
```

## 6. Run the app

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The document list should load; you can use **New idea** and **Save as document**.

## Troubleshooting

| Issue | What to do |
|-------|------------|
| **500 on /api/documents** | Check `DATABASE_URL` in `.env`, and that you ran `docs/schema.sql` on the **docshub** database. |
| **Connection refused (PostgreSQL)** | PostgreSQL might be stopped. Start it (e.g. Windows Services -> PostgreSQL; or `pg_ctl start`). |
| **Password / auth error** | Ensure user and password in `DATABASE_URL` match the PostgreSQL user (e.g. in DBeaver). |
| **Database "docshub" does not exist** | Create it (Step 2) and run the schema (Step 3) on **docshub**. |
| **Draft generation error from Ollama** | Ensure Ollama is running at `OLLAMA_BASE_URL`, and that `OLLAMA_MODEL` is pulled (`ollama pull <model>`). |
| **OpenAI limit reached** | Keep `LLM_PROVIDER=ollama` to use local/free generation. |
