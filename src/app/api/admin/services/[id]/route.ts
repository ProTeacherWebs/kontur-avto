import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { services } from "@/db/schema";
import { parsePositiveIntId, requireAdminAndDb } from "@/lib/admin-api";

const updateSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  category: z
    .enum([
      "Регламентное ТО",
      "Диагностика",
      "Двигатель и КПП",
      "Ходовая и тормоза",
    ])
    .optional(),
  description: z.string().trim().min(5).max(500).optional(),
  priceFrom: z.coerce.number().int().min(0).optional(),
  duration: z.string().trim().min(2).max(60).optional(),
  featured: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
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
      .update(services)
      .set(parsed.data)
      .where(eq(services.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Услуга не найдена" }, { status: 404 });
    }

    revalidatePath("/");
    return NextResponse.json({ service: updated });
  } catch (error) {
    console.error("Failed to update service:", error);
    return NextResponse.json(
      { error: "Не удалось обновить услугу" },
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
    .delete(services)
    .where(eq(services.id, id))
    .returning();

  if (deleted.length === 0) {
    return NextResponse.json({ error: "Услуга не найдена" }, { status: 404 });
  }

  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
