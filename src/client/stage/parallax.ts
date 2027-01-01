/**
 * One place decides how a pointer moves a layer.
 * Pointer +1 (right edge) times a positive parallax returns a positive x.
 * Near uses a larger parallax than far, so the near offset is larger
 * and the sign matches.
 */
export function layerOffset(
  pointer: number,
  parallax: number,
  reducedMotion: boolean,
): number {
  if (reducedMotion) return 0;
  const clamped = Math.max(-1, Math.min(1, pointer));
  return clamped * parallax;
}
