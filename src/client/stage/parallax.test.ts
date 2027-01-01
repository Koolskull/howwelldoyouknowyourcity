import { expect, test } from "bun:test";
import { layerOffset } from "./parallax";

test("pointer at the right edge moves near farther than far, same direction", () => {
  const near = layerOffset(1, 0.36, false);
  const far = layerOffset(1, 0.08, false);
  expect(near).toBeGreaterThan(0);
  expect(far).toBeGreaterThan(0);
  expect(Math.sign(near)).toBe(Math.sign(far));
  expect(near).toBeGreaterThan(far);
});

test("reduced motion holds every layer still", () => {
  expect(layerOffset(1, 0.36, true)).toBe(0);
  expect(layerOffset(-1, 0.08, true)).toBe(0);
});
