import { NextResponse } from "next/server";
import { hasDatabaseUrl } from "@/db";
import { isAdminRequest } from "@/lib/auth";

export async function requireAdminAndDb(): Promise<NextResponse | null> {
  if (!(await isAdminRequest())) {
    return NextResponse.json(
      { error: "Требуется авторизация" },
      { status: 401 },
    );
  }
  if (!hasDatabaseUrl()) {
    return NextResponse.json(
      { error: "База данных Neon не настроена" },
      { status: 503 },
    );
  }
  return null;
}

export function parsePositiveIntId(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}
