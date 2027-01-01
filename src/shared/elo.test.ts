import { expect, test } from "bun:test";
import { nextElo, soloDelta } from "./elo";

test("a win against an equal rating climbs", () => {
  const next = nextElo(1000, 1000, 1);
  expect(next.a).toBeGreaterThan(1000);
  expect(next.b).toBeLessThan(1000);
  expect(next.a + next.b).toBe(2000);
});

test("solo points reward a correct answer more than they punish a miss", () => {
  expect(soloDelta(true)).toBeGreaterThan(Math.abs(soloDelta(false)));
});
