import type { Locale } from '../content/types.ts';

interface ArticleInfo {
  site: URL;
  locale: Locale;
  title: string;
  description: string;
  path: string;
  image: string;
  published: Date;
  updated: Date;
  author: { name: string; jobTitle: string; path: string; sameAs: string[] };
  index: { name: string; path: string };
}

/** What Google reads to show an article with its author, dates and place in the site. */
export function articleSchema({ site, locale, title, description, path, image, published, updated, author, index }: ArticleInfo) {
  const absolute = (value: string) => new URL(value, site).toString();
  const crumbs = [
    { name: author.name, path: author.path },
    { name: index.name, path: index.path },
    { name: title, path },
  ];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: title,
        description,
        image: [absolute(image)],
        datePublished: published.toISOString(),
        dateModified: updated.toISOString(),
        inLanguage: locale,
        mainEntityOfPage: absolute(path),
        author: {
          '@type': 'Person',
          name: author.name,
          jobTitle: author.jobTitle,
          url: absolute(author.path),
          sameAs: author.sameAs,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((crumb, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: crumb.name,
          item: absolute(crumb.path),
        })),
      },
    ],
  };
}

/** JSON for a script tag. Escaping "<" keeps text such as "</script>" from ending the tag early. */
export const jsonLd = (value: object): string => JSON.stringify(value).replaceAll('<', '\\u003c');
