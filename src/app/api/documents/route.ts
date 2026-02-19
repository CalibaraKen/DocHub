import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { changeRequest, document, version, auditLog } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";
import { randomUUID } from "crypto";

let hasLoggedConnectionWarning = false;

function isConnectionRefusedError(err: unknown): boolean {
  const code = (err as { code?: string })?.code;
  if (code === "ECONNREFUSED") return true;

  const aggregateErrors = (err as { errors?: unknown[] })?.errors;
  if (Array.isArray(aggregateErrors)) {
    return aggregateErrors.some((item) => isConnectionRefusedError(item));
  }

  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes("ECONNREFUSED") || msg.includes("connection refused");
}

function getDatabaseErrorMessage(err: unknown): string {
  if (!process.env.DATABASE_URL) {
    return "DATABASE_URL is not set. Add it to .env (see .env.example) and restart the dev server.";
  }
  const msg = err instanceof Error ? err.message : String(err);
  if (isConnectionRefusedError(err)) {
    return "Cannot connect to PostgreSQL. Is it running? Check host and port in DATABASE_URL (e.g. localhost:5432).";
  }
  if (msg.includes("password authentication failed") || msg.includes("auth failed")) {
    return "Wrong username or password in DATABASE_URL. Check your .env.";
  }
  if (msg.includes("database") && (msg.includes("does not exist") || msg.includes("doesn't exist"))) {
    return "Database not found. Create it in DBeaver: CREATE DATABASE docshub; then run docs/schema.sql.";
  }
  if (msg.includes("relation") && msg.includes("does not exist")) {
    return "Tables missing. In DBeaver, connect to your database and run the script docs/schema.sql.";
  }
  return "Database error. Check DATABASE_URL and that you ran docs/schema.sql. See docs/SETUP_LOCAL.md.";
}

/** GET /api/documents - List all documents. Returns empty array if DB unavailable so UI can still load. */
export async function GET() {
  try {
    const [docs, versions, changeRequests] = await Promise.all([
      db
        .select()
        .from(document)
        .orderBy(desc(document.createdAt)),
      db.select({ documentId: version.documentId }).from(version),
      db
        .select({
          id: changeRequest.id,
          documentId: changeRequest.documentId,
          status: changeRequest.status,
        })
        .from(changeRequest),
    ]);

    const versionCountByDocumentId = new Map<string, number>();
    for (const row of versions) {
      const count = versionCountByDocumentId.get(row.documentId) ?? 0;
      versionCountByDocumentId.set(row.documentId, count + 1);
    }

    const pendingStatuses = new Set([
      "draft",
      "open",
      "in_review",
      "approved",
    ]);
    const pendingByDocumentId = new Map<
      string,
      Array<{ id: string; documentId: string; status: string }>
    >();
    for (const row of changeRequests) {
      if (!pendingStatuses.has(row.status)) continue;
      const current = pendingByDocumentId.get(row.documentId) ?? [];
      current.push(row);
      pendingByDocumentId.set(row.documentId, current);
    }

    const enrichedDocs = docs.map((doc) => ({
      ...doc,
      _count: {
        versions: versionCountByDocumentId.get(doc.id) ?? 0,
      },
      changeRequests: pendingByDocumentId.get(doc.id) ?? [],
    }));

    return NextResponse.json({ data: enrichedDocs });
  } catch (err) {
    if (isConnectionRefusedError(err)) {
      if (!hasLoggedConnectionWarning) {
        console.warn(
          "GET /api/documents: PostgreSQL unavailable (ECONNREFUSED). Start PostgreSQL or update DATABASE_URL."
        );
        hasLoggedConnectionWarning = true;
      }
    } else {
      console.error("GET /api/documents", err);
    }
    const message = getDatabaseErrorMessage(err);
    return NextResponse.json(
      { data: [], message },
      { status: 200 }
    );
  }
}

/** POST /api/documents - Create document (and optional initial version) */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, description, roles, initialContent, author, commitMessage } = body as {
      title: string;
      description: string;
      roles: string;
      initialContent?: string;
      author?: string;
      commitMessage?: string;
    };

    if (!title || !description || roles === undefined) {
      return NextResponse.json(
        { message: "title, description, and roles are required" },
        { status: 400 }
      );
    }

    const now = new Date();
    const docId = randomUUID();

    await db.insert(document).values({
      id: docId,
      title,
      description,
      roles,
      createdAt: now,
      updatedAt: now,
    });

    const authorName = author ?? "system";
    const message = commitMessage ?? "Initial version";

    if (initialContent != null && String(initialContent).trim() !== "") {
      const versionId = randomUUID();
      await db.insert(version).values({
        id: versionId,
        documentId: docId,
        content: String(initialContent),
        author: authorName,
        commitMessage: message,
        createdAt: now,
      });
    }

    await db.insert(auditLog).values({
      id: randomUUID(),
      documentId: docId,
      action: "document_created",
      actor: authorName,
      details: JSON.stringify({ title, roles }),
    });

    const [created] = await db
      .select()
      .from(document)
      .where(eq(document.id, docId));
    return NextResponse.json({ data: created });
  } catch (err) {
    console.error("POST /api/documents", err);
    const message = getDatabaseErrorMessage(err);
    return NextResponse.json(
      { message },
      { status: 500 }
    );
  }
}
