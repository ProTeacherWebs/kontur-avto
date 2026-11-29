import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { reviews } from "@/db/schema";
import { parsePositiveIntId, requireAdminAndDb } from "@/lib/admin-api";

const updateSchema = z.object({
  authorName: z.string().trim().min(2).max(100).optional(),
  carModel: z.string().trim().min(2).max(100).optional(),
  serviceDone: z.string().trim().min(2).max(140).optional(),
  quote: z.string().trim().min(5).max(450).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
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
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 },
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(reviews)
      .set(parsed.data)
      .where(eq(reviews.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Отзыв не найден" }, { status: 404 });
    }

    revalidatePath("/");
    return NextResponse.json({ review: updated });
  } catch (error) {
    console.error("Failed to update review:", error);
    return NextResponse.json(
      { error: "Не удалось обновить отзыв" },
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
    .delete(reviews)
    .where(eq(reviews.id, id))
    .returning();

  if (deleted.length === 0) {
    return NextResponse.json({ error: "Отзыв не найден" }, { status: 404 });
  }

  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
