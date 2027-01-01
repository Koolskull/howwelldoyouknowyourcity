import { layerOffset } from "./parallax";

/** Camera sits on +z. Identity rotation looks down −z. Planes stay unrotated and face +z. */
export const CAMERA_Z = 8;
export const PARALLAX_SCALE = 2.4;

export function layerShift(pointer: number, parallax: number, reducedMotion: boolean): number {
  return layerOffset(pointer, parallax, reducedMotion) * PARALLAX_SCALE;
}
