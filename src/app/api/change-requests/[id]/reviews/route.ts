import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { review, changeRequest, auditLog } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { randomUUID } from "crypto";

/** GET /api/change-requests/[id]/reviews */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const reviews = await db
      .select()
      .from(review)
      .where(eq(review.changeRequestId, id))
      .orderBy(desc(review.createdAt));
    return NextResponse.json({ data: reviews });
  } catch (err) {
    console.error("GET /api/change-requests/[id]/reviews", err);
    return NextResponse.json(
      { message: "Failed to list reviews" },
      { status: 500 }
    );
  }
}

/** POST /api/change-requests/[id]/reviews - Add review (approve / reject / comment) */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: changeRequestId } = await params;
    const body = await request.json();
    const { reviewer, action, comment } = body as {
      reviewer: string;
      action: string;
      comment?: string;
    };

    const valid = ["approve", "reject", "comment"];
    if (!reviewer || !valid.includes(action)) {
      return NextResponse.json(
        { message: "reviewer and action (approve|reject|comment) are required" },
        { status: 400 }
      );
    }

    const [cr] = await db
      .select()
      .from(changeRequest)
      .where(eq(changeRequest.id, changeRequestId));
    if (!cr) {
      return NextResponse.json(
        { message: "Change request not found" },
        { status: 404 }
      );
    }

    const reviewId = randomUUID();
    await db.insert(review).values({
      id: reviewId,
      changeRequestId,
      reviewer,
      action,
      comment: comment ?? null,
      createdAt: new Date(),
    });

    await db.insert(auditLog).values({
      id: randomUUID(),
      documentId: cr.documentId,
      changeRequestId,
      action: `review_${action}`,
      actor: reviewer,
      details: JSON.stringify({ comment: comment ?? "" }),
    });

    const [created] = await db
      .select()
      .from(review)
      .where(eq(review.id, reviewId));
    return NextResponse.json({ data: created });
  } catch (err) {
    console.error("POST /api/change-requests/[id]/reviews", err);
    return NextResponse.json(
      { message: "Failed to create review" },
      { status: 500 }
    );
  }
}
