import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, hasDatabaseUrl } from "@/db";
import { chatMessages } from "@/db/schema";
import { isAdminRequest } from "@/lib/auth";

const patchSchema = z.object({
  sessionId: z.string().trim().optional(),
  content: z.string().trim().min(1, "Текст сообщения не может быть пустым").max(2000),
});

function parseId(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!hasDatabaseUrl()) {
    return NextResponse.json(
      { error: "База данных Neon не настроена" },
      { status: 503 },
    );
  }

  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json(
        { error: "Некорректный идентификатор сообщения" },
        { status: 400 },
      );
    }

    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 },
      );
    }

    const db = getDb();
    const [existing] = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.id, id));

    if (!existing) {
      return NextResponse.json(
        { error: "Сообщение не найдено" },
        { status: 404 },
      );
    }

    const admin = await isAdminRequest();
    const ownsSession =
      Boolean(parsed.data.sessionId) &&
      existing.sessionId === parsed.data.sessionId;

    if (!admin && !ownsSession) {
      return NextResponse.json(
        { error: "Нет прав на редактирование сообщения" },
        { status: 403 },
      );
    }

    const [updated] = await db
      .update(chatMessages)
      .set({
        content: parsed.data.content,
        edited: true,
        updatedAt: new Date(),
      })
      .where(eq(chatMessages.id, id))
      .returning();

    return NextResponse.json({
      ok: true,
      message: {
        id: String(updated.id),
        role: updated.role === "assistant" ? "assistant" : "user",
        content: updated.content,
        source:
          updated.source === "db" || updated.source === "ai"
            ? updated.source
            : "user",
        qaEntryId: updated.qaEntryId,
        edited: updated.edited,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Failed to update message:", error);
    return NextResponse.json(
      { error: "Не удалось обновить сообщение" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!hasDatabaseUrl()) {
    return NextResponse.json(
      { error: "База данных Neon не настроена" },
      { status: 503 },
    );
  }

  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json(
        { error: "Некорректный идентификатор сообщения" },
        { status: 400 },
      );
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId")?.trim();

    const db = getDb();
    const [existing] = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.id, id));

    if (!existing) {
      return NextResponse.json(
        { error: "Сообщение не найдено" },
        { status: 404 },
      );
    }

    const admin = await isAdminRequest();
    const ownsSession = Boolean(sessionId) && existing.sessionId === sessionId;

    if (!admin && !ownsSession) {
      return NextResponse.json(
        { error: "Нет прав на удаление сообщения" },
        { status: 403 },
      );
    }

    await db.delete(chatMessages).where(eq(chatMessages.id, id));
    return NextResponse.json({ ok: true, deletedId: String(id) });
  } catch (error) {
    console.error("Failed to delete message:", error);
    return NextResponse.json(
      { error: "Не удалось удалить сообщение" },
      { status: 500 },
    );
  }
}
