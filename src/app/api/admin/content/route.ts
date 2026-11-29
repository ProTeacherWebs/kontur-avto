import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { siteSettings } from "@/db/schema";
import { requireAdminAndDb } from "@/lib/admin-api";
import { getPublicSiteData } from "@/lib/site-data";

const contentSchema = z.object({
  hero: z.object({
    statusText: z.string().trim().min(2).max(120),
    headline: z.string().trim().min(4).max(160),
    subheadline: z.string().trim().min(4).max(320),
    primaryCta: z.string().trim().min(2).max(60),
    secondaryCta: z.string().trim().min(2).max(60),
    imageUrl: z.string().trim().min(1).max(300),
  }),
  about: z.object({
    title: z.string().trim().min(4).max(180),
    lead: z.string().trim().min(4).max(400),
    principles: z.array(z.string().trim().min(2).max(240)).min(1).max(6),
    workshopImageUrl: z.string().trim().min(1).max(300),
  }),
  stats: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(60),
        label: z.string().trim().min(2).max(80),
        value: z.string().trim().min(1).max(40),
        comparison: z.string().trim().min(1).max(80),
      }),
    )
    .min(1)
    .max(6),
  contacts: z.object({
    brandName: z.string().trim().min(2).max(80),
    address: z.string().trim().min(4).max(200),
    workingHours: z.string().trim().min(3).max(100),
    phone: z.string().trim().min(5).max(50),
    email: z.string().trim().email("Некорректный email"),
    bayStatus: z.string().trim().min(2).max(120),
  }),
});

export async function GET() {
  const denied = await requireAdminAndDb();
  if (denied) return denied;

  const { settings } = await getPublicSiteData();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const denied = await requireAdminAndDb();
  if (denied) return denied;

  try {
    const body = await request.json();
    const parsed = contentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Проверьте поля контента сайта",
        },
        { status: 400 },
      );
    }

    const db = getDb();
    const entries = [
      { key: "hero", value: parsed.data.hero },
      { key: "about", value: parsed.data.about },
      { key: "stats", value: parsed.data.stats },
      { key: "contacts", value: parsed.data.contacts },
    ] as const;

    for (const entry of entries) {
      await db
        .insert(siteSettings)
        .values({ key: entry.key, value: entry.value, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: siteSettings.key,
          set: { value: entry.value, updatedAt: new Date() },
        });
    }

    revalidatePath("/");
    return NextResponse.json({ ok: true, settings: parsed.data });
  } catch (error) {
    console.error("Failed to update site settings:", error);
    return NextResponse.json(
      { error: "Не удалось сохранить контент сайта" },
      { status: 500 },
    );
  }
}
