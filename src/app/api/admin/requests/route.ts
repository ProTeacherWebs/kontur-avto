import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { serviceRequests } from "@/db/schema";
import { requireAdminAndDb } from "@/lib/admin-api";

export async function GET() {
  const denied = await requireAdminAndDb();
  if (denied) return denied;

  const db = getDb();
  const rows = await db
    .select()
    .from(serviceRequests)
    .orderBy(desc(serviceRequests.createdAt), desc(serviceRequests.id));

  return NextResponse.json({
    requests: rows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    })),
  });
}
