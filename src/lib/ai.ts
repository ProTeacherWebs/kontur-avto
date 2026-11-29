import { GoogleGenAI } from "@google/genai";
import Groq from "groq-sdk";
import type {
  AboutSettings,
  ContactsSettings,
  ServiceItem,
} from "@/types/site";

export class AiNotConfiguredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiNotConfiguredError";
  }
}

function sanitizeAnswer(text: string): string {
  return text
    .replace(/\u2014/g, ", ")
    .replace(/\*\*/g, "")
    .replace(/!/g, ".")
    .trim();
}

function buildSystemInstruction(input: {
  services: ServiceItem[];
  contacts: ContactsSettings;
  about: AboutSettings;
}): string {
  const servicesList = input.services
    .map(
      (s) =>
        `- ${s.title} (${s.category}): от ${s.priceFrom} руб, время ${s.duration}. ${s.description}`,
    )
    .join("\n");

  return [
    `Ты мастер-консультант инженерного автосервиса «${input.contacts.brandName}».`,
    `Адрес: ${input.contacts.address}. График: ${input.contacts.workingHours}. Телефон: ${input.contacts.phone}.`,
    `Стандарты: ${input.about.lead}`,
    `Актуальный прайс-лист:\n${servicesList}`,
    "Правила ответа:",
    "1. Отвечай на русском языке, кратко и по делу (2-4 предложения).",
    "2. Опирайся на данные сервиса. Если точной цены нет в прайсе, укажи ориентир и предложи диагностику или расчёт по VIN по телефону сервиса.",
    "3. Не используй длинное тире, эмодзи, восклицательные знаки и markdown-разметку.",
  ].join("\n\n");
}

async function callGemini(
  apiKey: string,
  model: string,
  systemInstruction: string,
  question: string,
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey });
  const runRequest = async (modelId: string) => {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: question,
      config: {
        systemInstruction,
        temperature: 0.3,
        maxOutputTokens: 500,
      },
    });
    return response.text?.trim() ?? "";
  };

  try {
    const text = await runRequest(model);
    if (text) return text;
    throw new Error("Empty response from Gemini");
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const isNotFound =
      msg.includes("404") ||
      msg.includes("NOT_FOUND") ||
      msg.includes("is not found");
    if (isNotFound && model === "gemini-3.1-flash-lite") {
      const fallbackText = await runRequest("gemini-3.1-flash-lite-preview");
      if (fallbackText) return fallbackText;
    }
    throw err;
  }
}

async function callGroq(
  apiKey: string,
  model: string,
  systemInstruction: string,
  question: string,
): Promise<string> {
  const groq = new Groq({ apiKey });
  const completion = await groq.chat.completions.create({
    model,
    temperature: 0.3,
    max_tokens: 800,
    messages: [
      { role: "system", content: systemInstruction },
      { role: "user", content: question },
    ],
  });
  const text = completion.choices[0]?.message?.content?.trim() ?? "";
  if (!text) {
    throw new Error("Empty response from Groq");
  }
  return text;
}

async function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  label: string,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`${label} timed out after ${ms}ms`)),
          ms,
        );
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function generateAssistantAnswer(input: {
  question: string;
  services: ServiceItem[];
  contacts: ContactsSettings;
  about: AboutSettings;
}): Promise<string> {
  const provider = (process.env.AI_PROVIDER ?? "gemini").trim().toLowerCase();
  const geminiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  const groqKey = process.env.GROQ_API_KEY?.trim() ?? "";
  const geminiModel =
    process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
  const groqModel = process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";

  if (!geminiKey && !groqKey) {
    throw new AiNotConfiguredError(
      "Не задан GEMINI_API_KEY или GROQ_API_KEY в файле .env",
    );
  }

  const systemInstruction = buildSystemInstruction(input);

  if ((provider === "groq" && groqKey) || (!geminiKey && groqKey)) {
    const raw = await withTimeout(
      callGroq(groqKey, groqModel, systemInstruction, input.question),
      12_000,
      "Groq",
    );
    return sanitizeAnswer(raw);
  }

  try {
    const raw = await withTimeout(
      callGemini(geminiKey, geminiModel, systemInstruction, input.question),
      12_000,
      "Gemini",
    );
    return sanitizeAnswer(raw);
  } catch (err) {
    if (groqKey) {
      const raw = await withTimeout(
        callGroq(groqKey, groqModel, systemInstruction, input.question),
        12_000,
        "Groq",
      );
      return sanitizeAnswer(raw);
    }
    throw err;
  }
}
