import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { reviews } from "@/db/schema";
import { requireAdminAndDb } from "@/lib/admin-api";

const reviewSchema = z.object({
  authorName: z.string().trim().min(2, "Укажите имя автора").max(100),
  carModel: z.string().trim().min(2, "Укажите модель авто").max(100),
  serviceDone: z.string().trim().min(2, "Укажите выполненную работу").max(140),
  quote: z.string().trim().min(5, "Укажите текст отзыва").max(450),
  rating: z.coerce.number().int().min(1).max(5).optional().default(5),
});

export async function GET() {
  const denied = await requireAdminAndDb();
  if (denied) return denied;

  const db = getDb();
  const rows = await db.select().from(reviews).orderBy(desc(reviews.id));
  return NextResponse.json({ reviews: rows });
}

export async function POST(request: Request) {
  const denied = await requireAdminAndDb();
  if (denied) return denied;

  try {
    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Проверьте поля отзыва" },
        { status: 400 },
      );
    }

    const db = getDb();
    const [created] = await db
      .insert(reviews)
      .values(parsed.data)
      .returning();

    revalidatePath("/");
    return NextResponse.json({ review: created }, { status: 201 });
  } catch (error) {
    console.error("Failed to create review:", error);
    return NextResponse.json(
      { error: "Не удалось добавить отзыв" },
      { status: 500 },
    );
  }
}
