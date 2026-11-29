import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { qaEntries } from "@/db/schema";
import { parsePositiveIntId, requireAdminAndDb } from "@/lib/admin-api";
import { extractKeywords, normalizeQuestion } from "@/lib/qa-matcher";

const updateQaSchema = z.object({
  question: z.string().trim().min(3).max(400),
  answer: z.string().trim().min(3).max(2000),
  keywords: z.array(z.string().trim().min(1)).optional(),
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
    const parsed = updateQaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 },
      );
    }

    const keywords =
      parsed.data.keywords && parsed.data.keywords.length > 0
        ? parsed.data.keywords
        : extractKeywords(parsed.data.question);

    const db = getDb();
    const [updated] = await db
      .update(qaEntries)
      .set({
        question: parsed.data.question,
        normalizedQuestion: normalizeQuestion(parsed.data.question),
        keywords,
        answer: parsed.data.answer,
        source: "admin",
        updatedAt: new Date(),
      })
      .where(eq(qaEntries.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
    }

    revalidatePath("/");
    return NextResponse.json({ entry: updated });
  } catch (error) {
    console.error("Failed to update Q&A entry:", error);
    return NextResponse.json(
      { error: "Не удалось обновить запись Q&A" },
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
    .delete(qaEntries)
    .where(eq(qaEntries.id, id))
    .returning();

  if (deleted.length === 0) {
    return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
  }

  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
