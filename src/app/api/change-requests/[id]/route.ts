import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { changeRequest, document, version, auditLog } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

/** GET /api/change-requests/[id] */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const [cr] = await db
      .select()
      .from(changeRequest)
      .where(eq(changeRequest.id, id));
    if (!cr) {
      return NextResponse.json(
        { message: "Change request not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: cr });
  } catch (err) {
    console.error("GET /api/change-requests/[id]", err);
    return NextResponse.json(
      { message: "Failed to get change request" },
      { status: 500 }
    );
  }
}

/** PATCH /api/change-requests/[id] - Update status (e.g. open, in_review, approved, rejected, merged) */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body as { status: string };

    const valid = [
      "draft",
      "open",
      "in_review",
      "approved",
      "rejected",
      "merged",
    ];
    if (!valid.includes(status)) {
      return NextResponse.json(
        { message: `status must be one of: ${valid.join(", ")}` },
        { status: 400 }
      );
    }

    const [cr] = await db
      .select()
      .from(changeRequest)
      .where(eq(changeRequest.id, id));
    if (!cr) {
      return NextResponse.json(
        { message: "Change request not found" },
        { status: 404 }
      );
    }

    const now = new Date();
    await db
      .update(changeRequest)
      .set({ status, updatedAt: now })
      .where(eq(changeRequest.id, id));

    await db.insert(auditLog).values({
      id: randomUUID(),
      documentId: cr.documentId,
      changeRequestId: id,
      action: "change_request_status",
      actor: "system",
      details: JSON.stringify({ changeRequestId: id, status }),
    });

    if (status === "merged") {
      const versionId = randomUUID();
      await db.insert(version).values({
        id: versionId,
        documentId: cr.documentId,
        content: cr.proposedContent,
        author: cr.author,
        commitMessage: cr.title,
        createdAt: now,
      });
      await db
        .update(document)
        .set({ updatedAt: now })
        .where(eq(document.id, cr.documentId));
      await db.insert(auditLog).values({
        id: randomUUID(),
        documentId: cr.documentId,
        changeRequestId: id,
        action: "version_merged",
        actor: cr.author,
        details: JSON.stringify({ versionId, title: cr.title }),
      });
    }

    const [updated] = await db
      .select()
      .from(changeRequest)
      .where(eq(changeRequest.id, id));
    return NextResponse.json({ data: updated });
  } catch (err) {
    console.error("PATCH /api/change-requests/[id]", err);
    return NextResponse.json(
      { message: "Failed to update change request" },
      { status: 500 }
    );
  }
}
