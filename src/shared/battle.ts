export type BattlePlayer = { id: string; name: string };

export type BattleQuestion = {
  id: string;
  prompt: string;
  choices: [string, string, string, string];
  correct: 0 | 1 | 2 | 3;
  landmarkId: string;
};

export type BattlePhase = "lobby" | "buzz" | "answer" | "reveal" | "done";

export type BattleState = {
  phase: BattlePhase;
  players: BattlePlayer[];
  questions: BattleQuestion[];
  index: number;
  buzzerId: string | null;
  lockedOut: string[];
  scores: Record<string, number>;
  lastCorrect: boolean | null;
};

export function freshBattle(questions: BattleQuestion[]): BattleState {
  return {
    phase: "lobby",
    players: [],
    questions,
    index: 0,
    buzzerId: null,
    lockedOut: [],
    scores: {},
    lastCorrect: null,
  };
}

export function addPlayer(state: BattleState, player: BattlePlayer): BattleState {
  if (state.players.some((item) => item.id === player.id)) return state;
  if (state.players.length >= 2) return state;
  return {
    ...state,
    players: [...state.players, player],
    scores: { ...state.scores, [player.id]: state.scores[player.id] ?? 0 },
  };
}

export function startBattle(state: BattleState): BattleState {
  if (state.players.length < 2 || state.questions.length === 0) return state;
  return { ...state, phase: "buzz", index: 0, buzzerId: null, lockedOut: [], lastCorrect: null };
}

export function buzz(state: BattleState, userId: string): { state: BattleState; error?: string } {
  if (state.phase !== "buzz") return { state, error: "Wait for the next question." };
  if (!state.players.some((player) => player.id === userId)) return { state, error: "You are not in this room." };
  if (state.lockedOut.includes(userId)) return { state, error: "You already missed this one." };
  if (state.buzzerId) return { state, error: "The other player buzzed first." };
  return { state: { ...state, phase: "answer", buzzerId: userId } };
}

export function answer(
  state: BattleState,
  userId: string,
  choice: number,
): { state: BattleState; error?: string } {
  if (state.phase !== "answer" || state.buzzerId !== userId) {
    return { state, error: "It is not your turn." };
  }
  const question = state.questions[state.index];
  if (!question) return { state, error: "No question." };
  const correct = choice === question.correct;
  if (correct) {
    return {
      state: {
        ...state,
        phase: "reveal",
        lastCorrect: true,
        scores: { ...state.scores, [userId]: (state.scores[userId] ?? 0) + 1 },
      },
    };
  }
  const lockedOut = [...state.lockedOut, userId];
  const next = state.players.find((player) => !lockedOut.includes(player.id));
  if (!next) {
    return { state: { ...state, phase: "reveal", lockedOut, buzzerId: null, lastCorrect: false } };
  }
  return {
    state: {
      ...state,
      phase: "answer",
      lockedOut,
      buzzerId: next.id,
      lastCorrect: false,
    },
  };
}

export function timeoutBuzz(state: BattleState): BattleState {
  if (state.phase !== "buzz") return state;
  return { ...state, phase: "reveal", lastCorrect: false, buzzerId: null };
}

export function nextQuestion(state: BattleState): BattleState {
  if (state.phase !== "reveal") return state;
  const index = state.index + 1;
  if (index >= state.questions.length) return { ...state, phase: "done" };
  return {
    ...state,
    phase: "buzz",
    index,
    buzzerId: null,
    lockedOut: [],
    lastCorrect: null,
  };
}

export function winnerId(state: BattleState): string | null {
  const [first, second] = state.players;
  if (!first || !second) return null;
  const a = state.scores[first.id] ?? 0;
  const b = state.scores[second.id] ?? 0;
  if (a === b) return null;
  return a > b ? first.id : second.id;
}
