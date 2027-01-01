import type { Landmark, Question, Reading } from "../cities/types";

export function keepGoing(question: Question, landmark: Landmark | undefined): Reading[] {
  const seen = new Set<string>();
  const readings: Reading[] = [];
  for (const reading of [...(landmark?.readings ?? []), ...question.readings]) {
    if (seen.has(reading.url)) continue;
    seen.add(reading.url);
    readings.push(reading);
  }
  return readings;
}
