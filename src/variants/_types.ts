import type { SiteContent } from '../content/types';

export type VariantSlug = 'linear' | 'vercel' | 'volt' | 'resend' | 'raycast';

/** Every section component (Hero, Work, Skills, About, Contact) receives this. */
export interface VariantSectionProps {
  content: SiteContent;
}

export interface VariantHeaderProps extends VariantSectionProps {
  /** Absolute path to the other locale of THIS variant, e.g. "/preview/linear/ar". */
  altHref: string;
  /** Absolute path to this variant's own page in the current locale — use for the logo link. */
  previewHref: string;
}

export interface VariantFooterProps extends VariantSectionProps {
  previewHref: string;
}

/**
 * Astro components have no useful public type to import here, so they are typed
 * loosely. The route files render them directly, which type-checks fine.
 */
export type VariantComponent = unknown;

export interface VariantDefinition {
  slug: VariantSlug;
  /** Display name on the compare hub and switcher, e.g. "Linear". */
  label: string;
  /** One sentence describing the direction, shown on /preview. */
  blurb: string;
  /** The source the direction came from, e.g. "https://linear.app". */
  reference: string;
  Header: VariantComponent;
  Footer: VariantComponent;
  /** Ordered: Hero, Work, Skills, About, Contact. */
  sections: VariantComponent[];
}
