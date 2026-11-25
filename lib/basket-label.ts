export type BasketLabels = { empty: string; one: string; other: string };

/** The basket's spoken label and its count in locale digits: 3 in English, ۳ in Farsi. */
export function formatBasketLabel(
  locale: string,
  labels: BasketLabels,
  total: number,
) {
  const count = new Intl.NumberFormat(locale).format(total);
  const template =
    total === 0 ? labels.empty : total === 1 ? labels.one : labels.other;
  return { count, label: template.replace("{count}", count) };
}
