export type Topic = "place" | "history" | "botany" | "event";

export type Reading = {
  title: string;
  url: string;
  note: string;
  kind: "article" | "business" | "place";
};

export type Fact = {
  topic: Topic;
  text: string;
  sourceUrl: string;
};

export type Landmark = {
  id: string;
  name: string;
  neighborhoodId: string;
  lat: number;
  lng: number;
  pinNote?: string;
  plate?: string;
  facts: Fact[];
  readings: Reading[];
};

export type Question = {
  id: string;
  landmarkId: string;
  topic: Topic;
  prompt: string;
  choices: [string, string, string, string];
  correct: 0 | 1 | 2 | 3;
  fact: string;
  sourceUrl: string;
  readings: Reading[];
};

export type CityEvent = {
  id: string;
  name: string;
  landmarkId: string;
  summary: string;
  sourceUrl: string;
  reviewed: string;
};

export type Layer = {
  id: "title" | "sky" | "far" | "mid" | "near";
  z: number;
  parallax: number;
  src?: string;
};

export type CityPack = {
  id: string;
  name: string;
  script: string;
  bounds: { north: number; south: number; east: number; west: number };
  center: { lat: number; lng: number };
  neighborhoods: { id: string; name: string }[];
  layers: Layer[];
  landmarks: Landmark[];
  questions: Question[];
  events: CityEvent[];
  titleFrames: string[];
};

export type RoundOptions = {
  topic?: Topic | "mixed";
  neighborhoodId?: string;
  origin?: { lat: number; lng: number };
  length?: number;
  rng?: () => number;
};
