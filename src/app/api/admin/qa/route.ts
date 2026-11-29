import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { qaEntries } from "@/db/schema";
import { requireAdminAndDb } from "@/lib/admin-api";
import { extractKeywords, normalizeQuestion } from "@/lib/qa-matcher";

const createQaSchema = z.object({
  question: z.string().trim().min(3, "Укажите вопрос").max(400),
  answer: z.string().trim().min(3, "Укажите ответ").max(2000),
  keywords: z.array(z.string().trim().min(1)).optional(),
});

export async function GET(request: Request) {
  const denied = await requireAdminAndDb();
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const sourceFilter = searchParams.get("source");

  const db = getDb();
  const rows =
    sourceFilter === "admin" || sourceFilter === "ai"
      ? await db
          .select()
          .from(qaEntries)
          .where(eq(qaEntries.source, sourceFilter))
          .orderBy(desc(qaEntries.updatedAt), desc(qaEntries.id))
      : await db
          .select()
          .from(qaEntries)
          .orderBy(desc(qaEntries.updatedAt), desc(qaEntries.id));

  return NextResponse.json({ entries: rows });
}

export async function POST(request: Request) {
  const denied = await requireAdminAndDb();
  if (denied) return denied;

  try {
    const body = await request.json();
    const parsed = createQaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Проверьте поля вопроса и ответа",
        },
        { status: 400 },
      );
    }

    const keywords =
      parsed.data.keywords && parsed.data.keywords.length > 0
        ? parsed.data.keywords
        : extractKeywords(parsed.data.question);

    const db = getDb();
    const [created] = await db
      .insert(qaEntries)
      .values({
        question: parsed.data.question,
        normalizedQuestion: normalizeQuestion(parsed.data.question),
        keywords,
        answer: parsed.data.answer,
        source: "admin",
        usageCount: 0,
      })
      .returning();

    revalidatePath("/");
    return NextResponse.json({ entry: created }, { status: 201 });
  } catch (error) {
    console.error("Failed to create Q&A entry:", error);
    return NextResponse.json(
      { error: "Не удалось добавить запись Q&A" },
      { status: 500 },
    );
  }
}
