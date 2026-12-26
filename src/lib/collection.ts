import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '../content/types';
import { articlePath, listedIn, publishedIn, splitId } from './articles';

export const getPublished = async (locale: Locale) => publishedIn(await getCollection('articles'), locale);

export const getListed = async (locale: Locale) => listedIn(await getCollection('articles'), locale);

export interface ArticleRoute {
  article?: CollectionEntry<'articles'>;
  articles: CollectionEntry<'articles'>[];
  altPath?: string;
}

/** Index plus one page per article, or no routes at all when nothing is published. */
export async function articleRoutes(locale: Locale) {
  const articles = await getListed(locale);
  if (articles.length === 0) return [];

  const other: Locale = locale === 'en' ? 'ar' : 'en';
  const translated = new Set((await getPublished(other)).map((entry) => splitId(entry.id).slug));

  const index = {
    params: { slug: undefined as string | undefined },
    props: { articles, altPath: (await getListed(other)).length > 0 ? articlePath(other) : undefined } as ArticleRoute,
  };
  const pages = (await getPublished(locale)).map((article) => {
    const { slug } = splitId(article.id);
    return {
      params: { slug: slug as string | undefined },
      props: { articles, article, altPath: translated.has(slug) ? articlePath(other, slug) : undefined } as ArticleRoute,
    };
  });
  return [index, ...pages];
}
