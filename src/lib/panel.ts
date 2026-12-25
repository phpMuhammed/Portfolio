import type { SiteContent } from '../content/types.ts';

/** What the admin panel edits. Labels and scene wording stay in the code. */
export interface PanelContent {
  meta: SiteContent['meta'];
  identity: SiteContent['identity'];
  contact: SiteContent['contact'];
  hero: Pick<SiteContent['hero'], 'statement' | 'facts'>;
  work: Record<'istoria' | 'captab' | 'darent', Omit<SiteContent['work']['istoria'], 'scene'>>;
  experience: SiteContent['experience']['entries'];
  about: Pick<SiteContent['about'], 'summary' | 'skills' | 'education' | 'languages'>;
}

const PROJECTS = ['istoria', 'captab', 'darent'] as const;

/** Throws unless `value` has the shape of `model`, so a bad edit stops the build instead of reaching visitors. */
function assertShape(value: unknown, model: unknown, path: string): void {
  if (typeof model === 'string') {
    if (typeof value !== 'string' || value === '') throw new Error(`Panel content: ${path} must be text`);
  } else if (Array.isArray(model)) {
    if (!Array.isArray(value)) throw new Error(`Panel content: ${path} must be a list`);
    value.forEach((item, i) => assertShape(item, model[0], `${path}.${i}`));
  } else if (model && typeof model === 'object') {
    if (!value || typeof value !== 'object') throw new Error(`Panel content: ${path} is missing`);
    for (const [key, child] of Object.entries(model)) {
      assertShape((value as Record<string, unknown>)[key], child, `${path}.${key}`);
    }
  }
}

const scenes = (parts: { scene?: string | null }[]) => parts.map(({ scene }) => scene ?? '').join();

export function withPanel(base: SiteContent, panel?: PanelContent): SiteContent {
  if (!panel) return base;

  const project = { name: '', problem: '', did: [''], role: '', dates: '', tech: '', links: [{ label: '', href: '' }] };
  assertShape(
    panel,
    {
      meta: base.meta,
      identity: base.identity,
      contact: base.contact,
      hero: { statement: [{ text: '' }], facts: [{ name: '', fact: '' }] },
      work: { istoria: project, captab: project, darent: project },
      experience: [{ company: '', logo: '', role: '', dates: '', summary: '' }],
      about: { summary: '', skills: [{ label: '', items: '' }], education: '', languages: '' },
    },
    base.locale
  );
  if (scenes(panel.hero.statement) !== scenes(base.hero.statement) || scenes(panel.hero.facts) !== scenes(base.hero.facts)) {
    throw new Error(`Panel content: ${base.locale}.hero no longer matches the three scenes`);
  }

  const work = { ...base.work };
  for (const id of PROJECTS) Object.assign(work, { [id]: { ...base.work[id], ...panel.work[id] } });

  return {
    ...base,
    meta: panel.meta,
    identity: panel.identity,
    contact: panel.contact,
    hero: {
      ...base.hero,
      statement: panel.hero.statement.map(({ text, scene }) => (scene ? { text, scene } : { text })),
      facts: panel.hero.facts,
    },
    work,
    experience: { ...base.experience, entries: panel.experience },
    about: { ...base.about, ...panel.about },
  };
}
