import { describe, expect, test } from "bun:test";
import { haversineMiles } from "./geo";
import { loadCity } from "./registry";
import { buildRound, isCorrect, openNeighborhoods } from "./round";
import type { CityPack, Question } from "./types";
import { validatePack } from "./validate";

describe("los angeles pack", () => {
  test("registers and has a full round", () => {
    const pack = loadCity("los-angeles");
    expect(pack.script).toBe("Los Angeles");
    expect(pack.questions.length).toBeGreaterThanOrEqual(8);
    const round = buildRound(pack, { rng: () => 0.2 });
    expect(round).toHaveLength(8);
    expect(new Set(round.map((question) => question.id)).size).toBe(8);
  });

  test("rejects a short choice list", () => {
    const pack = loadCity("los-angeles");
    const broken: CityPack = {
      ...pack,
      questions: pack.questions.map((question, index) =>
        index === 0 ? { ...question, choices: ["only", "three", "here"] as unknown as Question["choices"] } : question,
      ),
    };
    expect(() => validatePack(broken)).toThrow(/4 choices/);
  });
});

describe("rounds", () => {
  const pack = loadCity("los-angeles");

  test("topic filter stays on topic", () => {
    const round = buildRound(pack, { topic: "botany", length: 8, rng: () => 0.4 });
    expect(round.length).toBeGreaterThan(0);
    expect(round.every((question) => question.topic === "botany")).toBe(true);
  });

  test("neighborhood filter stays in the neighborhood", () => {
    const round = buildRound(pack, { neighborhoodId: "south-la", length: 8, rng: () => 0.1 });
    expect(round.length).toBeGreaterThan(0);
    for (const question of round) {
      const landmark = pack.landmarks.find((item) => item.id === question.landmarkId);
      expect(landmark?.neighborhoodId).toBe("south-la");
    }
  });

  test("an empty neighborhood falls back to a mixed round", () => {
    const round = buildRound(pack, { neighborhoodId: "harbor", length: 8, rng: () => 0.3 });
    expect(round).toHaveLength(8);
  });

  test("near me ranks the closer landmark first", () => {
    const pier = pack.landmarks.find((item) => item.id === "santa-monica-pier")!;
    const watts = pack.landmarks.find((item) => item.id === "watts-towers")!;
    expect(haversineMiles(pier, pier)).toBeLessThan(haversineMiles(pier, watts));
    const round = buildRound(pack, {
      origin: { lat: pier.lat, lng: pier.lng },
      length: 4,
    });
    expect(round[0]?.landmarkId).toBe("santa-monica-pier");
  });

  test("harbor and valley stay closed until they have questions", () => {
    const open = openNeighborhoods(pack);
    expect(open).toContain("hollywood");
    expect(open).toContain("south-la");
    expect(open).not.toContain("harbor");
    expect(open).not.toContain("valley");
  });

  test("only the keyed choice is correct", () => {
    const question = pack.questions[0]!;
    expect(isCorrect(question, question.correct)).toBe(true);
    expect(isCorrect(question, (question.correct + 1) % 4)).toBe(false);
  });
});
