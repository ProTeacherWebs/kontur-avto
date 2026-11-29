import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { services } from "@/db/schema";
import { requireAdminAndDb } from "@/lib/admin-api";

const serviceSchema = z.object({
  title: z.string().trim().min(2, "Укажите название услуги").max(160),
  category: z.enum([
    "Регламентное ТО",
    "Диагностика",
    "Двигатель и КПП",
    "Ходовая и тормоза",
  ]),
  description: z.string().trim().min(5, "Укажите описание").max(500),
  priceFrom: z.coerce.number().int().min(0, "Цена не может быть отрицательной"),
  duration: z.string().trim().min(2, "Укажите длительность").max(60),
  featured: z.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().min(0).optional().default(10),
});

export async function GET() {
  const denied = await requireAdminAndDb();
  if (denied) return denied;

  const db = getDb();
  const rows = await db
    .select()
    .from(services)
    .orderBy(asc(services.sortOrder), asc(services.id));
  return NextResponse.json({ services: rows });
}

export async function POST(request: Request) {
  const denied = await requireAdminAndDb();
  if (denied) return denied;

  try {
    const body = await request.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Проверьте поля услуги" },
        { status: 400 },
      );
    }

    const db = getDb();
    const [created] = await db
      .insert(services)
      .values(parsed.data)
      .returning();

    revalidatePath("/");
    return NextResponse.json({ service: created }, { status: 201 });
  } catch (error) {
    console.error("Failed to create service:", error);
    return NextResponse.json(
      { error: "Не удалось создать услугу" },
      { status: 500 },
    );
  }
}
