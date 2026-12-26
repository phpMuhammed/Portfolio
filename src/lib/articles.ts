import type { Locale } from '../content/types.ts';

/** Articles come from the panel as `.generated/articles/<locale>/<slug>.md`. */
export function splitId(id: string): { locale: Locale; slug: string } {
  const [locale, ...rest] = id.split('/');
  const slug = rest.join('/');
  if ((locale !== 'en' && locale !== 'ar') || !slug) {
    throw new Error(`Article "${id}" must be in the en or ar folder`);
  }
  return { locale, slug };
}

export function articlePath(locale: Locale, slug?: string): string {
  const base = locale === 'ar' ? '/ar/articles/' : '/articles/';
  return slug ? `${base}${slug}/` : base;
}

export function publishedIn<T extends { id: string; data: { date: Date; draft: boolean } }>(
  all: T[],
  locale: Locale
): T[] {
  return all
    .filter((entry) => !entry.data.draft && splitId(entry.id).locale === locale)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** What a page in `locale` lists. Arabic pages also show English articles that have no Arabic version. */
export function listedIn<T extends { id: string; data: { date: Date; draft: boolean } }>(all: T[], locale: Locale): T[] {
  const own = publishedIn(all, locale);
  if (locale === 'en') return own;

  const translated = new Set(own.map((entry) => splitId(entry.id).slug));
  const english = publishedIn(all, 'en').filter((entry) => !translated.has(splitId(entry.id).slug));
  return [...own, ...english].sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
