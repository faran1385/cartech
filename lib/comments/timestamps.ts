/** A piece of a comment: plain text, or a moment in the video. */
export type TextPart = { text: string; seconds?: number };

/** 3:18 or 1:02:45, not part of a longer run of digits. */
const TIME = /(?<![\d:])(?:(\d{1,2}):)?(\d{1,2}):([0-5]\d)(?![\d:])/g;

/** Farsi and Arabic digits as Latin ones, one for one. */
function latinDigits(text: string) {
  return text.replace(/[\u06f0-\u06f9\u0660-\u0669]/g, (digit) =>
    String(digit.charCodeAt(0) & 0xf),
  );
}

/**
 * Cuts a text at the times written in it, in either kind of digits. Times past
 * the end of the video stay plain text.
 */
export function splitTimestamps(text: string, duration: number): TextPart[] {
  const parts: TextPart[] = [];
  let done = 0;
  for (const match of latinDigits(text).matchAll(TIME)) {
    const [found, hours, minutes, seconds] = match;
    if (hours !== undefined && Number(minutes) > 59) continue;
    const total =
      Number(hours ?? 0) * 3600 + Number(minutes) * 60 + Number(seconds);
    if (total > duration) continue;
    if (match.index > done) {
      parts.push({ text: text.slice(done, match.index) });
    }
    done = match.index + found.length;
    parts.push({ text: text.slice(match.index, done), seconds: total });
  }
  if (done < text.length) parts.push({ text: text.slice(done) });
  return parts;
}
