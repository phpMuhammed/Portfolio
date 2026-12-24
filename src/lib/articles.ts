import type { Locale } from '../content/types.ts';

/** Articles live in `src/articles/<locale>/<slug>.md`. */
export function splitId(id: string): { locale: Locale; slug: string } {
  const [locale, ...rest] = id.split('/');
  const slug = rest.join('/');
  if ((locale !== 'en' && locale !== 'ar') || !slug) {
    throw new Error(`Article "${id}" must be inside src/articles/en or src/articles/ar`);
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
