import type { Locale } from '../content/types.ts';

/** Arabic month names with Western digits, as used across the site. */
export const formatDate = (date: Date, locale: Locale): string =>
  new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
