export function nextElo(a: number, b: number, scoreA: number, k = 24): { a: number; b: number } {
  const expectedA = 1 / (1 + 10 ** ((b - a) / 400));
  const expectedB = 1 - expectedA;
  const scoreB = 1 - scoreA;
  return {
    a: Math.round(a + k * (scoreA - expectedA)),
    b: Math.round(b + k * (scoreB - expectedB)),
  };
}

export function soloDelta(correct: boolean): number {
  return correct ? 12 : -6;
}
