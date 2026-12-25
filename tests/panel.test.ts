import test from 'node:test';
import assert from 'node:assert/strict';
import { withPanel } from '../src/lib/panel.ts';

const project = (scene: string) => ({ name: 'n', problem: 'p', did: ['d'], role: 'r', dates: 'x', tech: 't', links: [], scene });
const base = {
  locale: 'en',
  meta: { title: 'a', description: 'b' },
  identity: { name: 'n', title: 't', location: 'l', availability: 'v' },
  contact: { email: 'e', phone: 'p', github: 'g', linkedin: 'l' },
  hero: { statement: [{ text: 'I ' }, { text: 'build', scene: 'istoria' }], facts: [{ scene: 'istoria', name: 'n', fact: 'f' }], hireLabel: 'Hire' },
  work: { heading: 'Work', istoria: project('one'), captab: project('two'), darent: project('three') },
  experience: { heading: 'Experience', entries: [{ company: 'c', logo: 'l', role: 'r', dates: 'd', summary: 's' }] },
  about: { heading: 'About', summary: 's', skills: [{ label: 'l', items: 'i' }], education: 'e', languages: 'l' },
} as any;
const panel = () =>
  structuredClone({
    meta: base.meta,
    identity: { ...base.identity, location: 'Gaza' },
    contact: base.contact,
    hero: { statement: [{ text: 'I ', scene: null }, { text: 'make', scene: 'istoria' }], facts: base.hero.facts },
    work: Object.fromEntries(['istoria', 'captab', 'darent'].map((id) => [id, (({ scene, ...rest }) => rest)(project(id))])),
    experience: base.experience.entries,
    about: { summary: 's2', skills: base.about.skills, education: 'e', languages: 'l' },
  }) as any;

test('without the panel the site keeps its own text', () => {
  assert.equal(withPanel(base), base);
});

test('panel text replaces the site text and leaves labels and scenes alone', () => {
  const site = withPanel(base, panel()) as any;
  assert.equal(site.identity.location, 'Gaza');
  assert.deepEqual(site.hero.statement, [{ text: 'I ' }, { text: 'make', scene: 'istoria' }]);
  assert.equal(site.hero.hireLabel, 'Hire');
  assert.equal(site.work.captab.scene, 'two');
  assert.equal(site.experience.heading, 'Experience');
  assert.equal(site.about.heading, 'About');
});

test('missing or misshapen panel text stops the build', () => {
  for (const spoil of [
    (p: any) => delete p.identity.name,
    (p: any) => (p.meta.title = ''),
    (p: any) => (p.work.darent.did = 'text'),
    (p: any) => (p.experience[0].role = null),
    (p: any) => p.hero.statement.reverse(),
  ]) {
    const bad = panel();
    spoil(bad);
    assert.throws(() => withPanel(base, bad), /Panel content/);
  }
});
