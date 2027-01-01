import { expect, test } from "bun:test";
import { addPlayer, answer, buzz, freshBattle, nextQuestion, startBattle, winnerId } from "./battle";

const questions = [
  {
    id: "q1",
    prompt: "One?",
    choices: ["a", "b", "c", "d"] as [string, string, string, string],
    correct: 1 as const,
    landmarkId: "pier",
  },
  {
    id: "q2",
    prompt: "Two?",
    choices: ["a", "b", "c", "d"] as [string, string, string, string],
    correct: 0 as const,
    landmarkId: "tower",
  },
];

function room() {
  let state = freshBattle(questions);
  state = addPlayer(state, { id: "ada", name: "Ada" });
  state = addPlayer(state, { id: "bea", name: "Bea" });
  return startBattle(state);
}

test("first buzz owns the answer, a miss passes the turn", () => {
  let state = room();
  state = buzz(state, "bea").state;
  expect(state.buzzerId).toBe("bea");
  expect(buzz(state, "ada").error).toBeTruthy();
  state = answer(state, "bea", 0).state;
  expect(state.phase).toBe("answer");
  expect(state.buzzerId).toBe("ada");
  state = answer(state, "ada", 1).state;
  expect(state.phase).toBe("reveal");
  expect(state.scores.ada).toBe(1);
  expect(state.scores.bea).toBe(0);
});

test("two misses reveal with nobody scoring", () => {
  let state = room();
  state = buzz(state, "ada").state;
  state = answer(state, "ada", 0).state;
  state = answer(state, "bea", 0).state;
  expect(state.phase).toBe("reveal");
  expect(state.scores.ada).toBe(0);
  expect(state.scores.bea).toBe(0);
});

test("the higher score wins the match", () => {
  let state = room();
  state = buzz(state, "ada").state;
  state = answer(state, "ada", 1).state;
  state = nextQuestion(state);
  state = buzz(state, "ada").state;
  state = answer(state, "ada", 0).state;
  state = nextQuestion(state);
  expect(state.phase).toBe("done");
  expect(winnerId(state)).toBe("ada");
});
