import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, hasDatabaseUrl } from "@/db";
import { serviceRequests } from "@/db/schema";

const requestSchema = z.object({
  customerName: z.string().trim().min(2, "Укажите имя").max(120),
  phone: z.string().trim().min(7, "Введите корректный телефон").max(40),
  carModel: z.string().trim().min(2, "Укажите модель авто").max(120),
  serviceName: z.string().trim().min(2, "Выберите услугу").max(200),
  comment: z.string().trim().max(1000).optional().default(""),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Проверьте заполнение полей",
        },
        { status: 400 },
      );
    }

    if (!hasDatabaseUrl()) {
      return NextResponse.json(
        { error: "База данных Neon не настроена" },
        { status: 503 },
      );
    }

    const db = getDb();
    const [inserted] = await db
      .insert(serviceRequests)
      .values({
        customerName: parsed.data.customerName,
        phone: parsed.data.phone,
        carModel: parsed.data.carModel,
        serviceName: parsed.data.serviceName,
        comment: parsed.data.comment,
        status: "new",
      })
      .returning();

    return NextResponse.json({ ok: true, request: inserted }, { status: 201 });
  } catch (error) {
    console.error("Failed to create service request:", error);
    return NextResponse.json(
      { error: "Не удалось сохранить заявку" },
      { status: 500 },
    );
  }
}
