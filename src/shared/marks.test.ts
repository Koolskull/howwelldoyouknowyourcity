import { expect, test } from "bun:test";
import { marksFromAttempts } from "./marks";

const places = [
  { id: "pier", name: "Pier", lat: 1, lng: 2 },
  { id: "tower", name: "Tower", lat: 3, lng: 4 },
];

test("a later correct answer turns a miss into a check", () => {
  const marks = marksFromAttempts(
    [
      { landmarkId: "pier", correct: false, at: 1 },
      { landmarkId: "pier", correct: true, at: 2 },
      { landmarkId: "tower", correct: false, at: 3 },
    ],
    places,
  );
  expect(marks.find((mark) => mark.landmarkId === "pier")?.state).toBe("right");
  expect(marks.find((mark) => mark.landmarkId === "tower")?.state).toBe("wrong");
});
