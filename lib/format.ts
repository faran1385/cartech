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

/** A video's length: 7:30 in English, ۷:۳۰ in Farsi. */
export function formatClock(locale: string, totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  return `${formatNumber(locale, minutes)}:${formatNumber(locale, totalSeconds % 60, 2)}`;
}

/** 40% in English, ۴۰٪ in Farsi. Takes 0 to 100. */
export function formatPercent(locale: string, value: number) {
  return new Intl.NumberFormat(locale, { style: "percent" }).format(
    value / 100,
  );
}

type WaitLabels = {
  /** "{hours} h {minutes} min" */
  hoursMinutes: string;
  /** "{minutes} min {seconds} s" */
  minutesSeconds: string;
  /** "{seconds} s" */
  seconds: string;
};

/**
 * How long is left to wait: 3 h 42 min, then 5 min 09 s, then 12 s. Minutes are
 * rounded up while it is hours, so it never says less than there is.
 */
export function formatWait(
  locale: string,
  totalSeconds: number,
  labels: WaitLabels,
) {
  const left = Math.max(0, Math.ceil(totalSeconds));
  if (left >= 3600) {
    const minutes = Math.ceil(left / 60);
    return labels.hoursMinutes
      .replace("{hours}", formatNumber(locale, Math.floor(minutes / 60)))
      .replace("{minutes}", formatNumber(locale, minutes % 60, 2));
  }
  if (left >= 60) {
    return labels.minutesSeconds
      .replace("{minutes}", formatNumber(locale, Math.floor(left / 60)))
      .replace("{seconds}", formatNumber(locale, left % 60, 2));
  }
  return labels.seconds.replace("{seconds}", formatNumber(locale, left));
}
