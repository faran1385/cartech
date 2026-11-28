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

/** Whole prices: $49 in English, locale digits in Farsi. */
export function formatPrice(locale: string, value: number, currency: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
  }).format(value);
}

/** Always one decimal: 4.0, ۴٫۸. */
export function formatRating(locale: string, value: number) {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
}

/** Picks the singular or plural template and fills in {count}. */
export function formatCount(
  locale: string,
  labels: { one: string; other: string },
  total: number,
) {
  const template = total === 1 ? labels.one : labels.other;
  return template.replace("{count}", formatNumber(locale, total));
}
