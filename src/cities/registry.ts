import type { CityPack } from "./types";
import { validatePack } from "./validate";
import { losAngeles } from "./los-angeles/pack";

const packs: Record<string, CityPack> = {
  [losAngeles.id]: losAngeles,
};

export function listCities(): CityPack[] {
  return Object.values(packs);
}

export function loadCity(id: string): CityPack {
  const pack = packs[id];
  if (!pack) throw new Error(`unknown city ${id}`);
  validatePack(pack);
  return pack;
}
