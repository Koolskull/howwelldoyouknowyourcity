export type Attempt = {
  landmarkId: string;
  correct: boolean;
  at: number;
};

export type MapMark = {
  landmarkId: string;
  name: string;
  lat: number;
  lng: number;
  state: "right" | "wrong";
  pinNote?: string;
};

export function marksFromAttempts(
  attempts: Attempt[],
  places: { id: string; name: string; lat: number; lng: number; pinNote?: string }[],
): MapMark[] {
  const latest = new Map<string, Attempt>();
  const ordered = [...attempts].sort((a, b) => a.at - b.at);
  for (const attempt of ordered) latest.set(attempt.landmarkId, attempt);
  const marks: MapMark[] = [];
  for (const attempt of latest.values()) {
    const place = places.find((item) => item.id === attempt.landmarkId);
    if (!place) continue;
    marks.push({
      landmarkId: place.id,
      name: place.name,
      lat: place.lat,
      lng: place.lng,
      pinNote: place.pinNote,
      state: attempt.correct ? "right" : "wrong",
    });
  }
  return marks;
}
