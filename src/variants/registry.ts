import type { VariantDefinition, VariantSlug } from './_types';
import { linear } from './linear';
import { vercel } from './vercel';

export const VARIANTS: VariantDefinition[] = [linear, vercel];

export function previewPath(slug: VariantSlug, locale: 'en' | 'ar'): string {
  return locale === 'ar' ? `/preview/${slug}/ar` : `/preview/${slug}`;
}
