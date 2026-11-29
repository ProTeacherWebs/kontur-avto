import { NextResponse } from "next/server";
import { asc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb, hasDatabaseUrl } from "@/db";
import { chatMessages, qaEntries } from "@/db/schema";
import { AiNotConfiguredError, generateAssistantAnswer } from "@/lib/ai";
import {
  extractKeywords,
  findBestQaMatch,
  normalizeQuestion,
} from "@/lib/qa-matcher";
import { getPublicSiteData } from "@/lib/site-data";
import type { ChatMessageItem } from "@/types/site";

const postSchema = z.object({
  sessionId: z.string().trim().min(3).max(120),
  message: z.string().trim().min(1, "Введите вопрос").max(1500),
});

function serializeMessage(
  row: typeof chatMessages.$inferSelect,
): ChatMessageItem {
  return {
    id: String(row.id),
    role: row.role === "assistant" ? "assistant" : "user",
    content: row.content,
    source:
      row.source === "db" || row.source === "ai" ? row.source : "user",
    qaEntryId: row.qaEntryId,
    edited: row.edited,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId")?.trim();
    if (!sessionId || sessionId.length < 3) {
      return NextResponse.json({ messages: [] });
    }

    if (!hasDatabaseUrl()) {
      return NextResponse.json({ messages: [] });
    }

    const db = getDb();
    const rows = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId))
      .orderBy(asc(chatMessages.createdAt), asc(chatMessages.id));

    return NextResponse.json({
      messages: rows.map(serializeMessage),
    });
  } catch (error) {
    console.error("Failed to fetch chat history:", error);
    return NextResponse.json(
      { error: "Не удалось загрузить историю чата" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId")?.trim();
    if (!sessionId || sessionId.length < 3) {
      return NextResponse.json(
        { error: "Некорректный sessionId" },
        { status: 400 },
      );
    }

    if (!hasDatabaseUrl()) {
      return NextResponse.json({ ok: true });
    }

    const db = getDb();
    await db.delete(chatMessages).where(eq(chatMessages.sessionId, sessionId));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to clear chat history:", error);
    return NextResponse.json(
      { error: "Не удалось очистить историю чата" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  if (!hasDatabaseUrl()) {
    return NextResponse.json(
      { error: "База данных Neon не настроена" },
      { status: 503 },
    );
  }

  let savedUserMessage: ChatMessageItem | null = null;

  try {
    const body = await request.json();
    const parsed = postSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректный запрос" },
        { status: 400 },
      );
    }

    const { sessionId, message } = parsed.data;
    const db = getDb();

    const [insertedUser] = await db
      .insert(chatMessages)
      .values({
        sessionId,
        role: "user",
        content: message,
        source: "user",
      })
      .returning();

    savedUserMessage = serializeMessage(insertedUser);

    const existingQa = await db.select().from(qaEntries);
    const match = findBestQaMatch(message, existingQa);

    if (match) {
      await db
        .update(qaEntries)
        .set({
          usageCount: sql`${qaEntries.usageCount} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(qaEntries.id, match.entry.id));

      const [insertedAssistant] = await db
        .insert(chatMessages)
        .values({
          sessionId,
          role: "assistant",
          content: match.entry.answer,
          source: "db",
          qaEntryId: match.entry.id,
        })
        .returning();

      return NextResponse.json({
        userMessage: savedUserMessage,
        assistantMessage: serializeMessage(insertedAssistant),
        matchedFromDb: true,
      });
    }

    const siteData = await getPublicSiteData();
    const aiAnswer = await generateAssistantAnswer({
      question: message,
      services: siteData.services,
      contacts: siteData.settings.contacts,
      about: siteData.settings.about,
    });

    const [createdQa] = await db
      .insert(qaEntries)
      .values({
        question: message,
        normalizedQuestion: normalizeQuestion(message),
        keywords: extractKeywords(message),
        answer: aiAnswer,
        source: "ai",
        usageCount: 1,
      })
      .returning();

    const [insertedAssistant] = await db
      .insert(chatMessages)
      .values({
        sessionId,
        role: "assistant",
        content: aiAnswer,
        source: "ai",
        qaEntryId: createdQa.id,
      })
      .returning();

    return NextResponse.json({
      userMessage: savedUserMessage,
      assistantMessage: serializeMessage(insertedAssistant),
      matchedFromDb: false,
    });
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      return NextResponse.json(
        {
          error: error.message,
          userMessage: savedUserMessage,
        },
        { status: 503 },
      );
    }

    console.error("Failed to process chat message:", error);
    return NextResponse.json(
      {
        error: "Не удалось получить ответ ассистента",
        userMessage: savedUserMessage,
      },
      { status: 500 },
    );
  }
}
