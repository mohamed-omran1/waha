export type NumeralStyle = "western" | "arabic_indic";

export type FormatLocaleOptions = {
  locale: string;
  numeralStyle?: NumeralStyle;
};

const NUMERAL_SYSTEM: Record<NumeralStyle, string> = {
  western: "latn",
  arabic_indic: "arab",
};

function toIntlLocale(locale: string, numeralStyle?: NumeralStyle): string {
  if (!numeralStyle) {
    return locale;
  }

  return `${locale}-u-nu-${NUMERAL_SYSTEM[numeralStyle]}`;
}

export function formatNumber(value: number, options: FormatLocaleOptions): string {
  const { locale, numeralStyle } = options;

  return new Intl.NumberFormat(toIntlLocale(locale, numeralStyle)).format(value);
}

export function formatDate(
  value: Date | number | string,
  options: FormatLocaleOptions & {
    dateStyle?: Intl.DateTimeFormatOptions["dateStyle"];
    timeZone?: string;
  },
): string {
  const { locale, numeralStyle, dateStyle = "medium", timeZone } = options;

  return new Intl.DateTimeFormat(toIntlLocale(locale, numeralStyle), {
    dateStyle,
    timeZone,
  }).format(new Date(value));
}

export function formatRelative(
  value: Date | number,
  options: FormatLocaleOptions & { now?: Date | number },
): string {
  const { locale, numeralStyle, now = Date.now() } = options;
  const target = value instanceof Date ? value.getTime() : value;
  const base = now instanceof Date ? now.getTime() : now;
  const diffSeconds = Math.round((target - base) / 1000);
  const absSeconds = Math.abs(diffSeconds);
  const formatter = new Intl.RelativeTimeFormat(toIntlLocale(locale, numeralStyle), {
    numeric: "auto",
  });

  if (absSeconds < 60) {
    return formatter.format(diffSeconds, "second");
  }

  const diffMinutes = Math.round(diffSeconds / 60);
  if (Math.abs(diffMinutes) < 60) {
    return formatter.format(diffMinutes, "minute");
  }

  const diffHours = Math.round(diffMinutes / 60);
  if (Math.abs(diffHours) < 24) {
    return formatter.format(diffHours, "hour");
  }

  const diffDays = Math.round(diffHours / 24);
  if (Math.abs(diffDays) < 30) {
    return formatter.format(diffDays, "day");
  }

  const diffMonths = Math.round(diffDays / 30);
  if (Math.abs(diffMonths) < 12) {
    return formatter.format(diffMonths, "month");
  }

  return formatter.format(Math.round(diffMonths / 12), "year");
}
