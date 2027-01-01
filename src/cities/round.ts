import { haversineMiles } from "./geo";
import type { CityPack, Question, RoundOptions } from "./types";

function shuffle<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const swap = copy[i];
    copy[i] = copy[j];
    copy[j] = swap;
  }
  return copy;
}

function matches(
  pack: CityPack,
  question: Question,
  topic: RoundOptions["topic"],
  neighborhoodId?: string,
): boolean {
  if (topic && topic !== "mixed" && question.topic !== topic) return false;
  if (!neighborhoodId) return true;
  const landmark = pack.landmarks.find((item) => item.id === question.landmarkId);
  return landmark?.neighborhoodId === neighborhoodId;
}

export function buildRound(pack: CityPack, options: RoundOptions = {}): Question[] {
  const length = options.length ?? 8;
  const rng = options.rng ?? Math.random;
  let pool = pack.questions.filter((question) =>
    matches(pack, question, options.topic, options.neighborhoodId),
  );
  if (pool.length === 0) {
    pool = pack.questions.filter((question) => matches(pack, question, options.topic));
  }
  if (pool.length === 0) pool = [...pack.questions];

  if (options.origin) {
    const origin = options.origin;
    pool = [...pool].sort((a, b) => {
      const landmarkA = pack.landmarks.find((item) => item.id === a.landmarkId)!;
      const landmarkB = pack.landmarks.find((item) => item.id === b.landmarkId)!;
      return haversineMiles(origin, landmarkA) - haversineMiles(origin, landmarkB);
    });
  } else {
    pool = shuffle(pool, rng);
  }

  const seen = new Set<string>();
  const round: Question[] = [];
  for (const question of pool) {
    if (seen.has(question.id)) continue;
    seen.add(question.id);
    round.push(question);
    if (round.length === length) break;
  }
  return round;
}

export function isCorrect(question: Question, choice: number): boolean {
  return choice === question.correct;
}

export function openNeighborhoods(pack: CityPack): string[] {
  const open = new Set<string>();
  for (const question of pack.questions) {
    const landmark = pack.landmarks.find((item) => item.id === question.landmarkId);
    if (landmark) open.add(landmark.neighborhoodId);
  }
  return pack.neighborhoods.map((item) => item.id).filter((id) => open.has(id));
}
