import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { chatMessages } from "@/db/schema";
import { requireAdminAndDb } from "@/lib/admin-api";

export async function GET() {
  const denied = await requireAdminAndDb();
  if (denied) return denied;

  const db = getDb();
  const rows = await db
    .select()
    .from(chatMessages)
    .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
    .limit(150);

  return NextResponse.json({
    messages: rows.map((row) => ({
      id: row.id,
      sessionId: row.sessionId,
      role: row.role,
      content: row.content,
      source: row.source,
      qaEntryId: row.qaEntryId,
      edited: row.edited,
      createdAt: row.createdAt.toISOString(),
    })),
  });
}
