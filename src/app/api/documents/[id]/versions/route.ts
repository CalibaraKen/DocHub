import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { document, version } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";
import { randomUUID } from "crypto";

/** GET /api/documents/[id]/versions - List versions for a document */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const versions = await db
      .select()
      .from(version)
      .where(eq(version.documentId, id))
      .orderBy(desc(version.createdAt));
    return NextResponse.json({ data: versions });
  } catch (err) {
    console.error("GET /api/documents/[id]/versions", err);
    return NextResponse.json(
      { message: "Failed to list versions" },
      { status: 500 }
    );
  }
}

/** POST /api/documents/[id]/versions - Create new version (e.g. after merge) */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: documentId } = await params;
    const body = await request.json();
    const { content, author, commitMessage } = body as {
      content: string;
      author: string;
      commitMessage: string;
    };

    if (!content || !author || !commitMessage) {
      return NextResponse.json(
        { message: "content, author, and commitMessage are required" },
        { status: 400 }
      );
    }

    const [doc] = await db
      .select()
      .from(document)
      .where(eq(document.id, documentId));
    if (!doc) {
      return NextResponse.json({ message: "Document not found" }, { status: 404 });
    }

    const now = new Date();
    const versionId = randomUUID();

    await db.insert(version).values({
      id: versionId,
      documentId,
      content,
      author,
      commitMessage,
      createdAt: now,
    });

    await db
      .update(document)
      .set({ updatedAt: now })
      .where(eq(document.id, documentId));

    const [created] = await db
      .select()
      .from(version)
      .where(eq(version.id, versionId));
    return NextResponse.json({ data: created });
  } catch (err) {
    console.error("POST /api/documents/[id]/versions", err);
    return NextResponse.json(
      { message: "Failed to create version" },
      { status: 500 }
    );
  }
}
