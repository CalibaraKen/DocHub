import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auditLog } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";

/** GET /api/documents/[id]/audit-log - List audit log for a document */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const logs = await db
      .select()
      .from(auditLog)
      .where(eq(auditLog.documentId, id))
      .orderBy(desc(auditLog.createdAt));
    return NextResponse.json({ data: logs });
  } catch (err) {
    console.error("GET /api/documents/[id]/audit-log", err);
    return NextResponse.json(
      { message: "Failed to list audit log" },
      { status: 500 }
    );
  }
}
