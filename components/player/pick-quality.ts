/** The picture the person chose, or the largest when none is chosen yet. */
export function pickQuality<T extends { height: number }>(
  qualities: T[],
  chosen: number | null,
): T {
  return qualities.find((item) => item.height === chosen) ?? qualities[0];
}
