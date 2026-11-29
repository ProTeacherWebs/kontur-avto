import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { chatMessages } from "@/db/schema";
import { parsePositiveIntId, requireAdminAndDb } from "@/lib/admin-api";

const updateSchema = z.object({
  content: z.string().trim().min(1, "Текст не может быть пустым").max(2000),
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
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректный текст" },
        { status: 400 },
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(chatMessages)
      .set({
        content: parsed.data.content,
        edited: true,
        updatedAt: new Date(),
      })
      .where(eq(chatMessages.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Сообщение не найдено" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      message: {
        id: updated.id,
        sessionId: updated.sessionId,
        role: updated.role,
        content: updated.content,
        source: updated.source,
        qaEntryId: updated.qaEntryId,
        edited: updated.edited,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Failed to update admin message:", error);
    return NextResponse.json(
      { error: "Не удалось обновить сообщение" },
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
    .delete(chatMessages)
    .where(eq(chatMessages.id, id))
    .returning();

  if (deleted.length === 0) {
    return NextResponse.json(
      { error: "Сообщение не найдено" },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true });
}
