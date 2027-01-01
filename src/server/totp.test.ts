import { expect, test } from "bun:test";
import { randomBase32, totpCode, verifyTotp } from "./totp";

test("a fresh code verifies inside its window", () => {
  const secret = randomBase32();
  const now = Date.parse("2026-12-31T12:00:00Z");
  expect(verifyTotp(secret, totpCode(secret, now), now)).toBe(true);
  expect(verifyTotp(secret, "000000", now)).toBe(false);
});
