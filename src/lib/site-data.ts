import { asc } from "drizzle-orm";
import {
  DEFAULT_QA_ENTRIES,
  DEFAULT_REVIEWS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from "@/data/default-content";
import { getDb, hasDatabaseUrl } from "@/db";
import { qaEntries, reviews, services, siteSettings } from "@/db/schema";
import type {
  AboutSettings,
  ContactsSettings,
  HeroSettings,
  QaEntryItem,
  ReviewItem,
  ServiceCategory,
  ServiceItem,
  SiteSettingsData,
  StatItem,
} from "@/types/site";

export interface PublicSiteData {
  settings: SiteSettingsData;
  services: ServiceItem[];
  reviews: ReviewItem[];
  qaEntries: QaEntryItem[];
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  if (!hasDatabaseUrl()) {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      services: DEFAULT_SERVICES,
      reviews: DEFAULT_REVIEWS,
      qaEntries: DEFAULT_QA_ENTRIES,
    };
  }

  try {
    const db = getDb();

    const [settingsRows, serviceRows, reviewRows, qaRows] = await Promise.all([
      db.select().from(siteSettings),
      db
        .select()
        .from(services)
        .orderBy(asc(services.sortOrder), asc(services.id)),
      db.select().from(reviews).orderBy(asc(reviews.id)),
      db.select().from(qaEntries).orderBy(asc(qaEntries.id)),
    ]);

    const settingsMap = new Map(
      settingsRows.map((row) => [row.key, row.value]),
    );

    const settings: SiteSettingsData = {
      hero:
        (settingsMap.get("hero") as HeroSettings | undefined) ??
        DEFAULT_SITE_SETTINGS.hero,
      about:
        (settingsMap.get("about") as AboutSettings | undefined) ??
        DEFAULT_SITE_SETTINGS.about,
      stats:
        (settingsMap.get("stats") as StatItem[] | undefined) ??
        DEFAULT_SITE_SETTINGS.stats,
      contacts:
        (settingsMap.get("contacts") as ContactsSettings | undefined) ??
        DEFAULT_SITE_SETTINGS.contacts,
    };

    const mappedServices: ServiceItem[] =
      serviceRows.length > 0
        ? serviceRows.map((row) => ({
            id: row.id,
            title: row.title,
            category: row.category as ServiceCategory,
            description: row.description,
            priceFrom: row.priceFrom,
            duration: row.duration,
            featured: row.featured,
            sortOrder: row.sortOrder,
          }))
        : DEFAULT_SERVICES;

    const mappedReviews: ReviewItem[] =
      reviewRows.length > 0
        ? reviewRows.map((row) => ({
            id: row.id,
            authorName: row.authorName,
            carModel: row.carModel,
            serviceDone: row.serviceDone,
            quote: row.quote,
            rating: row.rating,
          }))
        : DEFAULT_REVIEWS;

    const mappedQa: QaEntryItem[] =
      qaRows.length > 0
        ? qaRows.map((row) => ({
            id: row.id,
            question: row.question,
            keywords: row.keywords,
            answer: row.answer,
            source: row.source === "ai" ? "ai" : "admin",
            usageCount: row.usageCount,
          }))
        : DEFAULT_QA_ENTRIES;

    return {
      settings,
      services: mappedServices,
      reviews: mappedReviews,
      qaEntries: mappedQa,
    };
  } catch (error) {
    console.error("Failed to fetch public site data from Neon:", error);
    return {
      settings: DEFAULT_SITE_SETTINGS,
      services: DEFAULT_SERVICES,
      reviews: DEFAULT_REVIEWS,
      qaEntries: DEFAULT_QA_ENTRIES,
    };
  }
}
