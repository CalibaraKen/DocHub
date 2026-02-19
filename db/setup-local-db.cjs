/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");
const { Client } = require("pg");

function quoteIdent(value) {
  return `"${value.replace(/"/g, '""')}"`;
}

function getDatabaseUrl() {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }

  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) {
    throw new Error("Missing .env and DATABASE_URL env var.");
  }

  const envText = fs.readFileSync(envPath, "utf8");
  const line = envText
    .split(/\r?\n/)
    .find((row) => row.trim().startsWith("DATABASE_URL="));

  if (!line) {
    throw new Error("DATABASE_URL is not set in .env.");
  }

  return line.slice("DATABASE_URL=".length).trim().replace(/^['"]|['"]$/g, "");
}

async function main() {
  const databaseUrl = getDatabaseUrl();
  const appUrl = new URL(databaseUrl);
  const dbName = appUrl.pathname.replace(/^\//, "");

  if (!dbName) {
    throw new Error("DATABASE_URL must include a database name.");
  }

  const adminUrl = new URL(databaseUrl);
  adminUrl.pathname = "/postgres";

  const admin = new Client({ connectionString: adminUrl.toString() });
  await admin.connect();

  const dbExists = await admin.query(
    "select 1 from pg_database where datname = $1",
    [dbName]
  );

  if (!dbExists.rowCount) {
    await admin.query(`CREATE DATABASE ${quoteIdent(dbName)}`);
    console.log(`Created database ${dbName}`);
  } else {
    console.log(`Database ${dbName} already exists`);
  }

  await admin.end();

  const schemaPath = path.resolve(process.cwd(), "db", "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");

  const app = new Client({ connectionString: databaseUrl });
  await app.connect();
  const tableCheck = await app.query(
    "select 1 from information_schema.tables where table_schema = 'public' and table_name = 'Document'"
  );

  if (!tableCheck.rowCount) {
    await app.query(schemaSql);
    console.log("Applied db/schema.sql");
  } else {
    console.log("Schema already present");
  }

  await app.end();
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
