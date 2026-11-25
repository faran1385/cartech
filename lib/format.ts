/** Locale digits: 3 in English, ۳ in Farsi. */
export function formatNumber(locale: string, value: number, minDigits = 1) {
  return new Intl.NumberFormat(locale, {
    minimumIntegerDigits: minDigits,
  }).format(value);
}

type DurationLabels = {
  duration: string;
  minutesOnly: string;
  /** 2 pads the minutes after an hour: "2 h 05 min". */
  minutesDigits: number;
};

export function formatDuration(
  locale: string,
  totalMinutes: number,
  labels: DurationLabels,
) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) {
    return labels.minutesOnly.replace(
      "{minutes}",
      formatNumber(locale, minutes),
    );
  }
  return labels.duration
    .replace("{hours}", formatNumber(locale, hours))
    .replace("{minutes}", formatNumber(locale, minutes, labels.minutesDigits));
}
