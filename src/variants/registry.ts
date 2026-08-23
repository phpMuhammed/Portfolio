import type { VariantDefinition, VariantSlug } from './_types';
import { linear } from './linear';

export const VARIANTS: VariantDefinition[] = [linear];

export function previewPath(slug: VariantSlug, locale: 'en' | 'ar'): string {
  return locale === 'ar' ? `/preview/${slug}/ar` : `/preview/${slug}`;
}
