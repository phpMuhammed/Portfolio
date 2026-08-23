import type { VariantDefinition, VariantSlug } from './_types';
import { linear } from './linear';
import { vercel } from './vercel';
import { volt } from './volt';
import { resend } from './resend';
import { raycast } from './raycast';

export const VARIANTS: VariantDefinition[] = [linear, vercel, volt, resend, raycast];

export function previewPath(slug: VariantSlug, locale: 'en' | 'ar'): string {
  return locale === 'ar' ? `/preview/${slug}/ar` : `/preview/${slug}`;
}
