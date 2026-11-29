import "dotenv/config";
import { count } from "drizzle-orm";
import {
  DEFAULT_QA_ENTRIES,
  DEFAULT_REVIEWS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from "../data/default-content";
import { getDb } from "./index";
import { qaEntries, reviews, services, siteSettings } from "./schema";

function normalizeQuestionText(value: string): string {
  return value
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function seed() {
  const db = getDb();

  const settingsPairs = [
    { key: "hero", value: DEFAULT_SITE_SETTINGS.hero },
    { key: "about", value: DEFAULT_SITE_SETTINGS.about },
    { key: "stats", value: DEFAULT_SITE_SETTINGS.stats },
    { key: "contacts", value: DEFAULT_SITE_SETTINGS.contacts },
  ] as const;

  for (const entry of settingsPairs) {
    await db
      .insert(siteSettings)
      .values({ key: entry.key, value: entry.value })
      .onConflictDoNothing({ target: siteSettings.key });
  }

  const [{ value: existingServicesCount }] = await db
    .select({ value: count() })
    .from(services);

  if (existingServicesCount === 0) {
    await db.insert(services).values(
      DEFAULT_SERVICES.map((item) => ({
        title: item.title,
        category: item.category,
        description: item.description,
        priceFrom: item.priceFrom,
        duration: item.duration,
        featured: item.featured,
        sortOrder: item.sortOrder,
      })),
    );
  }

  const [{ value: existingReviewsCount }] = await db
    .select({ value: count() })
    .from(reviews);

  if (existingReviewsCount === 0) {
    await db.insert(reviews).values(
      DEFAULT_REVIEWS.map((item) => ({
        authorName: item.authorName,
        carModel: item.carModel,
        serviceDone: item.serviceDone,
        quote: item.quote,
        rating: item.rating,
      })),
    );
  }

  const [{ value: existingQaCount }] = await db
    .select({ value: count() })
    .from(qaEntries);

  if (existingQaCount === 0) {
    await db.insert(qaEntries).values(
      DEFAULT_QA_ENTRIES.map((item) => ({
        question: item.question,
        normalizedQuestion: normalizeQuestionText(item.question),
        keywords: item.keywords,
        answer: item.answer,
        source: item.source,
        usageCount: item.usageCount,
      })),
    );
  }

  const [{ value: finalSettings }] = await db
    .select({ value: count() })
    .from(siteSettings);
  const [{ value: finalServices }] = await db
    .select({ value: count() })
    .from(services);
  const [{ value: finalReviews }] = await db
    .select({ value: count() })
    .from(reviews);
  const [{ value: finalQa }] = await db
    .select({ value: count() })
    .from(qaEntries);

  console.log("Neon seed complete:");
  console.log(`- site_settings: ${finalSettings}`);
  console.log(`- services: ${finalServices}`);
  console.log(`- reviews: ${finalReviews}`);
  console.log(`- qa_entries: ${finalQa}`);
}

seed()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
