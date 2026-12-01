/** A stretch of a video that has been played, in seconds. */
export type Range = [start: number, end: number];

/** Gaps this small come from how often the player reports its time. */
const GAP = 0.5;

/** Puts stretches in order and joins the ones that touch or overlap. */
export function mergeRanges(ranges: Range[]): Range[] {
  const sorted = ranges
    .filter(([start, end]) => end > start)
    .sort((a, b) => a[0] - b[0]);
  const merged: Range[] = [];
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1] + GAP) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}

/**
 * How much of the video has been played, 0 to 100. Skipped parts do not count,
 * and 100 means all of it; the last second is allowed for rounding.
 */
export function watchedShare(ranges: Range[], duration: number) {
  const seconds = mergeRanges(ranges).reduce(
    (sum, [start, end]) =>
      sum + Math.min(end, duration) - Math.min(start, duration),
    0,
  );
  if (seconds >= duration - 1) return 100;
  return Math.min(99, Math.floor((seconds / duration) * 100));
}

/** What the account already knows, as a stretch from the start. */
export function rangesFromPercent(percent: number, duration: number): Range[] {
  return percent > 0 ? [[0, (percent / 100) * duration]] : [];
}

/** The stretches of the video the browser has downloaded, in seconds. */
export function readBuffered(buffered: TimeRanges): Range[] {
  const ranges: Range[] = [];
  for (let index = 0; index < buffered.length; index++) {
    ranges.push([buffered.start(index), buffered.end(index)]);
  }
  return ranges;
}
