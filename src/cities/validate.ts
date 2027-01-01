import type { CityPack, Question } from "./types";

const TOPICS = new Set(["place", "history", "botany", "event"]);

export function validateQuestion(question: Question, pack: CityPack): void {
  if (!question.id) throw new Error("question missing id");
  if (question.choices.length !== 4) {
    throw new Error(`${question.id} needs 4 choices`);
  }
  if (question.correct < 0 || question.correct > 3) {
    throw new Error(`${question.id} has a bad correct index`);
  }
  if (!question.choices[question.correct]?.trim()) {
    throw new Error(`${question.id} correct choice is empty`);
  }
  const landmark = pack.landmarks.find((item) => item.id === question.landmarkId);
  if (!landmark) throw new Error(`${question.id} has an unknown landmark`);
  const fact = landmark.facts.find(
    (item) => item.text === question.fact && item.sourceUrl === question.sourceUrl,
  );
  if (!fact) throw new Error(`${question.id} fact is not on its landmark`);
  if (!TOPICS.has(question.topic)) throw new Error(`${question.id} has a bad topic`);
  if (question.readings.length < 2) {
    throw new Error(`${question.id} needs at least two footnotes`);
  }
  for (const reading of [...question.readings, ...landmark.readings]) {
    if (!reading.title.trim()) throw new Error(`${question.id} has a blank footnote`);
    if (!/^https:\/\//.test(reading.url)) {
      throw new Error(`${question.id} footnote must be https`);
    }
  }
}

export function validatePack(pack: CityPack): void {
  if (!pack.id || !pack.name || !pack.script) throw new Error("pack is missing a name");
  const near = pack.layers.find((layer) => layer.id === "near");
  const far = pack.layers.find((layer) => layer.id === "far");
  if (!near || !far || !(near.parallax > far.parallax)) {
    throw new Error("near parallax must be greater than far");
  }
  const ids = new Set<string>();
  for (const question of pack.questions) {
    if (ids.has(question.id)) throw new Error(`duplicate question ${question.id}`);
    ids.add(question.id);
    validateQuestion(question, pack);
  }
  if (pack.questions.length < 8) throw new Error("pack needs at least 8 questions");
}
