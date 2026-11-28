export type ServiceCategory =
  | "Регламентное ТО"
  | "Диагностика"
  | "Двигатель и КПП"
  | "Ходовая и тормоза";

export interface HeroSettings {
  statusText: string;
  headline: string;
  subheadline: string;
  primaryCta: string;
  secondaryCta: string;
  imageUrl: string;
}

export interface AboutSettings {
  title: string;
  lead: string;
  principles: string[];
  workshopImageUrl: string;
}

export interface StatItem {
  id: string;
  label: string;
  value: string;
  comparison: string;
}

export interface ContactsSettings {
  brandName: string;
  address: string;
  workingHours: string;
  phone: string;
  email: string;
  bayStatus: string;
}

export interface SiteSettingsData {
  hero: HeroSettings;
  about: AboutSettings;
  stats: StatItem[];
  contacts: ContactsSettings;
}

export interface ServiceItem {
  id: number;
  title: string;
  category: ServiceCategory;
  description: string;
  priceFrom: number;
  duration: string;
  featured: boolean;
  sortOrder: number;
}

export interface ProcessStepItem {
  step: string;
  title: string;
  description: string;
  metric: string;
}

export interface ReviewItem {
  id: number;
  authorName: string;
  carModel: string;
  serviceDone: string;
  quote: string;
  rating: number;
}

export interface QaEntryItem {
  id: number;
  question: string;
  keywords: string[];
  answer: string;
  source: "admin" | "ai";
  usageCount: number;
}

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  source: "user" | "db" | "ai";
  qaEntryId?: number | null;
  edited?: boolean;
  createdAt: string;
}

export interface ServiceRequestInput {
  customerName: string;
  phone: string;
  carModel: string;
  serviceName: string;
  comment: string;
}
