import { loadCity } from "../cities/registry";
import type { CityPack, Question, Topic } from "../cities/types";

const TOPICS = new Set<Topic>(["place", "history", "botany", "event"]);

export function acceptDraft(draft: unknown, pack: CityPack): Omit<Question, "readings"> | null {
  if (!draft || typeof draft !== "object") return null;
  const row = draft as Record<string, unknown>;
  const landmark = pack.landmarks.find((item) => item.id === row.landmarkId);
  if (!landmark) return null;
  if (typeof row.topic !== "string" || !TOPICS.has(row.topic as Topic)) return null;
  if (!Array.isArray(row.choices) || row.choices.length !== 4) return null;
  if (!row.choices.every((choice) => typeof choice === "string" && choice.trim())) return null;
  if (typeof row.correct !== "number" || row.correct < 0 || row.correct > 3) return null;
  if (typeof row.prompt !== "string" || row.prompt.trim().length < 12) return null;
  if (typeof row.fact !== "string") return null;
  const fact = landmark.facts.find((item) => item.text === row.fact && item.topic === row.topic);
  if (!fact) return null;
  const choices = row.choices as [string, string, string, string];
  if (!choices[row.correct]) return null;
  return {
    id: crypto.randomUUID(),
    landmarkId: landmark.id,
    topic: row.topic as Topic,
    prompt: row.prompt.trim(),
    choices,
    correct: row.correct as 0 | 1 | 2 | 3,
    fact: fact.text,
    sourceUrl: fact.sourceUrl,
  };
}

export function factPrompt(pack: CityPack, landmarkId?: string): string {
  const landmarks = pack.landmarks.filter((item) => !landmarkId || item.id === landmarkId);
  const cards = landmarks.flatMap((landmark) =>
    landmark.facts.map((fact) => ({
      landmarkId: landmark.id,
      name: landmark.name,
      topic: fact.topic,
      fact: fact.text,
    })),
  );
  return [
    "Write one multiple-choice question as JSON only.",
    "Use a fact string copied exactly from the cards. Do not add facts.",
    "JSON keys: landmarkId, topic, prompt, choices (4 strings), correct (0-3), fact.",
    "The correct choice must be supported by that exact fact.",
    JSON.stringify(cards),
  ].join("\n");
}

export function responseText(body: unknown): string {
  if (!body || typeof body !== "object") return "";
  const record = body as { output_text?: unknown; output?: unknown };
  if (typeof record.output_text === "string") return record.output_text;
  const chunks: string[] = [];
  if (Array.isArray(record.output)) {
    for (const item of record.output) {
      const content = (item as { content?: unknown }).content;
      if (!Array.isArray(content)) continue;
      for (const part of content) {
        const text = (part as { text?: unknown }).text;
        if (typeof text === "string") chunks.push(text);
      }
    }
  }
  return chunks.join("\n");
}

export function parseDraftJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

export async function draftQuestion(landmarkId?: string): Promise<
  { ok: true; draft: Omit<Question, "readings"> } | { ok: false; status: number; error: string }
> {
  const key = process.env.XAI_API_KEY;
  if (!key) return { ok: false, status: 503, error: "XAI_API_KEY is not set. The quiz still plays." };
  const pack = loadCity("los-angeles");
  const response = await fetch("https://api.grok.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: "grok-4.7", input: factPrompt(pack, landmarkId) }),
  });
  if (!response.ok) return { ok: false, status: 502, error: "The model did not answer." };
  const draft = acceptDraft(parseDraftJson(responseText(await response.json())), pack);
  if (!draft) return { ok: false, status: 422, error: "Draft left the fact cards and was dropped." };
  return { ok: true, draft };
}
