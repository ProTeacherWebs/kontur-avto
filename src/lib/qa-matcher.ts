export interface QaMatchCandidate {
  id: number;
  question: string;
  normalizedQuestion: string;
  keywords: string[];
  answer: string;
  source: string;
  usageCount: number;
}

const STOP_WORDS = new Set([
  "как",
  "что",
  "где",
  "когда",
  "почему",
  "зачем",
  "сколько",
  "стоит",
  "стоят",
  "можно",
  "нужно",
  "надо",
  "если",
  "для",
  "или",
  "при",
  "вас",
  "вы",
  "мне",
  "есть",
  "ли",
  "на",
  "по",
  "до",
  "от",
  "из",
  "за",
  "под",
  "без",
  "про",
  "это",
  "вам",
  "нам",
  "они",
  "его",
  "ее",
  "их",
  "подскажите",
  "скажите",
  "пожалуйста",
  "какой",
  "какая",
  "какие",
  "делать",
  "делаете",
]);

export function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function stemRu(word: string): string {
  if (word.length <= 4) return word;
  return word.replace(
    /(ость|ение|ание|ого|его|ому|ему|ыми|ими|ами|ями|ов|ев|ей|ий|ый|ой|ая|яя|ое|ее|ые|ие|ом|ем|ам|ям|ах|ях|у|ю|а|я|ы|и|е|о)$/,
    "",
  );
}

export function extractKeywords(text: string): string[] {
  const tokens = normalizeQuestion(text)
    .split(" ")
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));

  const unique: string[] = [];
  for (const token of tokens) {
    if (!unique.includes(token)) {
      unique.push(token);
    }
    if (unique.length >= 8) break;
  }
  return unique;
}

function getStemTokens(text: string): string[] {
  return normalizeQuestion(text)
    .split(" ")
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token))
    .map(stemRu);
}

export function findBestQaMatch(
  userQuestion: string,
  entries: QaMatchCandidate[],
): { entry: QaMatchCandidate; score: number } | null {
  const normUser = normalizeQuestion(userQuestion);
  if (!normUser) return null;

  const userStems = getStemTokens(userQuestion);
  const userStemSet = new Set(userStems);

  let best: { entry: QaMatchCandidate; score: number } | null = null;

  for (const entry of entries) {
    const normEntry =
      entry.normalizedQuestion || normalizeQuestion(entry.question);

    let score = 0;

    if (normUser === normEntry) {
      score = 1.0;
    } else if (
      Math.min(normUser.length, normEntry.length) >= 10 &&
      (normUser.includes(normEntry) || normEntry.includes(normUser))
    ) {
      score = 0.86;
    } else {
      const entryStems = getStemTokens(entry.question);
      let diceScore = 0;
      if (userStems.length > 0 && entryStems.length > 0) {
        const entryStemSet = new Set(entryStems);
        let intersection = 0;
        for (const stem of userStemSet) {
          if (entryStemSet.has(stem)) intersection += 1;
        }
        diceScore =
          (2 * intersection) / (userStemSet.size + entryStemSet.size);
      }

      let keywordScore = 0;
      if (entry.keywords.length > 0 && userStems.length > 0) {
        let matchedKw = 0;
        for (const kw of entry.keywords) {
          const normKw = normalizeQuestion(kw);
          if (!normKw) continue;
          if (normKw.includes(" ")) {
            if (normUser.includes(normKw)) matchedKw += 1.5;
          } else if (userStemSet.has(stemRu(normKw))) {
            matchedKw += 1;
          }
        }
        const denom = Math.max(1, Math.min(entry.keywords.length, 3));
        keywordScore = Math.min(1, matchedKw / denom);
      }

      score = Math.max(diceScore, keywordScore * 0.92, (diceScore + keywordScore) / 2);
    }

    if (entry.source === "admin" && score > 0) {
      score += 0.03;
    }

    if (score >= 0.55 && (!best || score > best.score)) {
      best = { entry, score };
    }
  }

  return best;
}
