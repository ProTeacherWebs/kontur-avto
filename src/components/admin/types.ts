import type { QaEntryItem } from "@/types/site";

export interface AdminQaEntry extends QaEntryItem {
  normalizedQuestion?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminMessageItem {
  id: number;
  sessionId: string;
  role: string;
  content: string;
  source: string;
  qaEntryId: number | null;
  edited: boolean;
  createdAt: string;
}

export interface AdminRequestItem {
  id: number;
  customerName: string;
  phone: string;
  carModel: string;
  serviceName: string;
  comment: string;
  status: "new" | "confirmed" | "done";
  createdAt: string;
}
