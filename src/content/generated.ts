import type { PanelContent } from '../lib/panel';
import type { Locale } from './types';

// Written by scripts/pull-content.mjs. Absent when the site is built without the panel.
const files = import.meta.glob<{ content: Record<Locale, PanelContent>; messagesUrl: string }>(
  '../../.generated/site.json',
  { eager: true, import: 'default' }
);

export const generated = Object.values(files)[0];
