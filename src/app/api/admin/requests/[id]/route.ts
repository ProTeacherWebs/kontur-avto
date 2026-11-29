import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { serviceRequests } from "@/db/schema";
import { parsePositiveIntId, requireAdminAndDb } from "@/lib/admin-api";

const patchSchema = z.object({
  status: z.enum(["new", "confirmed", "done"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdminAndDb();
  if (denied) return denied;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) {
    return NextResponse.json({ error: "Некорректный ID" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректный статус" },
        { status: 400 },
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(serviceRequests)
      .set({ status: parsed.data.status })
      .where(eq(serviceRequests.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
    }

    return NextResponse.json({
      request: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Failed to update request status:", error);
    return NextResponse.json(
      { error: "Не удалось обновить статус заявки" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdminAndDb();
  if (denied) return denied;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) {
    return NextResponse.json({ error: "Некорректный ID" }, { status: 400 });
  }

  const db = getDb();
  const deleted = await db
    .delete(serviceRequests)
    .where(eq(serviceRequests.id, id))
    .returning();

  if (deleted.length === 0) {
    return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
