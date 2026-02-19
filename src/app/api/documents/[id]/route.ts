import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { document, version } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";

/** GET /api/documents/[id] - Get single document, optionally with latest version content */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const [doc] = await db.select().from(document).where(eq(document.id, id));
    if (!doc) {
      return NextResponse.json({ message: "Document not found" }, { status: 404 });
    }

    const [latest] = await db
      .select()
      .from(version)
      .where(eq(version.documentId, id))
      .orderBy(desc(version.createdAt))
      .limit(1);

    return NextResponse.json({
      data: {
        ...doc,
        latestContent: latest?.content,
        latestVersionId: latest?.id,
      },
    });
  } catch (err) {
    console.error("GET /api/documents/[id]", err);
    return NextResponse.json(
      { message: "Failed to get document" },
      { status: 500 }
    );
  }
}
