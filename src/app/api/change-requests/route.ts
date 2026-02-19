import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { changeRequest, version } from "@/lib/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { randomUUID } from "crypto";

/** GET /api/change-requests?documentId=xxx - List change requests (optional filter by document) */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const documentId = searchParams.get("documentId");

    const list = documentId
      ? await db
          .select()
          .from(changeRequest)
          .where(eq(changeRequest.documentId, documentId))
          .orderBy(desc(changeRequest.createdAt))
      : await db
          .select()
          .from(changeRequest)
          .orderBy(desc(changeRequest.createdAt));
    return NextResponse.json({ data: list });
  } catch (err) {
    console.error("GET /api/change-requests", err);
    return NextResponse.json(
      { message: "Failed to list change requests" },
      { status: 500 }
    );
  }
}

/** POST /api/change-requests - Create change request */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      documentId,
      title,
      description,
      proposedContent,
      author,
      baseVersionId,
    } = body as {
      documentId: string;
      title: string;
      description: string;
      proposedContent: string;
      author: string;
      baseVersionId: string;
    };

    const normalizedTitle = typeof title === "string" ? title.trim() : "";
    const normalizedDescription =
      typeof description === "string" ? description.trim() : "";
    const normalizedAuthor = typeof author === "string" ? author.trim() : "";

    if (
      !documentId ||
      !normalizedTitle ||
      proposedContent === undefined ||
      !normalizedAuthor ||
      !baseVersionId
    ) {
      return NextResponse.json(
        {
          message:
            "documentId, title, proposedContent, author, baseVersionId are required",
        },
        { status: 400 }
      );
    }

    const [baseVersion] = await db
      .select({ id: version.id })
      .from(version)
      .where(
        and(
          eq(version.id, baseVersionId),
          eq(version.documentId, documentId)
        )
      );

    if (!baseVersion) {
      return NextResponse.json(
        { message: "baseVersionId is invalid for this document" },
        { status: 400 }
      );
    }

    const now = new Date();
    const id = randomUUID();

    await db.insert(changeRequest).values({
      id,
      documentId,
      title: normalizedTitle,
      description: normalizedDescription || "No description",
      proposedContent: String(proposedContent),
      author: normalizedAuthor,
      status: "draft",
      createdAt: now,
      updatedAt: now,
      baseVersionId,
    });

    const [created] = await db
      .select()
      .from(changeRequest)
      .where(eq(changeRequest.id, id));
    return NextResponse.json({ data: created });
  } catch (err) {
    console.error("POST /api/change-requests", err);
    return NextResponse.json(
      { message: "Failed to create change request" },
      { status: 500 }
    );
  }
}
