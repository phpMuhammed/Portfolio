import test from 'node:test';
import assert from 'node:assert/strict';
import { lanes, sell, toggleLink, visibleMarks, MAX_MARKS } from '../src/lib/scenes.ts';
import { buildMailto } from '../src/lib/enquiry.ts';
import { splitId, articlePath, listedIn, publishedIn } from '../src/lib/articles.ts';
import { articleSchema, jsonLd } from '../src/lib/seo.ts';

test('under load the cache absorbs far more than the database does', () => {
  const low = lanes('low');
  const high = lanes('high');
  assert.ok(high.cache - low.cache > 5 * (high.database - low.database));
  assert.ok(high.queue > low.queue);
  assert.ok(lanes('medium').cache > low.cache && lanes('medium').cache < high.cache);
});

test('an offline sale is recorded at the pharmacy only', () => {
  const offline = toggleLink({ online: true, pharmacy: 3, server: 3 });
  assert.deepEqual(sell(offline), { online: false, pharmacy: 4, server: 3 });
});

test('an online sale reaches both sides', () => {
  assert.deepEqual(sell({ online: true, pharmacy: 3, server: 3 }), { online: true, pharmacy: 4, server: 4 });
});

test('reconnecting makes both sides match', () => {
  assert.deepEqual(toggleLink({ online: false, pharmacy: 9, server: 3 }), { online: true, pharmacy: 9, server: 9 });
});

test('marks stop growing so many sales cannot stretch the page', () => {
  assert.equal(visibleMarks(5), 5);
  assert.equal(visibleMarks(500), MAX_MARKS);
  assert.equal(MAX_MARKS, 24);
});

test('a prepared Arabic email survives encoding, with CRLF line breaks', () => {
  const url = buildMailto('a@b.co', 'فرصة عمل & استشارة', 'مرحبًا محمد،\n\nالشركة: 100%');
  assert.ok(url.startsWith('mailto:a@b.co?subject='));
  assert.ok(!url.includes('+'));
  const [, subject, body] = url.match(/subject=([^&]*)&body=(.*)$/)!;
  assert.equal(decodeURIComponent(subject), 'فرصة عمل & استشارة');
  assert.equal(decodeURIComponent(body), 'مرحبًا محمد،\r\n\r\nالشركة: 100%');
});

test('article ids and paths', () => {
  assert.deepEqual(splitId('ar/offline-sync'), { locale: 'ar', slug: 'offline-sync' });
  assert.equal(articlePath('en'), '/articles/');
  assert.equal(articlePath('ar', 'x'), '/ar/articles/x/');
  assert.throws(() => splitId('fr/x'));
});

test('only published articles in the page language, newest first', () => {
  const post = (id: string, day: string, draft = false) => ({ id, data: { date: new Date(day), draft } });
  const all = [post('en/old', '2026-01-01'), post('ar/a', '2026-05-01'), post('en/new', '2026-06-01'), post('en/wip', '2026-07-01', true)];
  assert.deepEqual(publishedIn(all, 'en').map((p) => p.id), ['en/new', 'en/old']);
  assert.deepEqual(publishedIn(all.slice(0, 1), 'ar'), []);
});

test('article data for search engines has full addresses, dates and author', () => {
  const day = new Date('2026-12-26');
  const [post, crumbs] = articleSchema({
    site: new URL('https://example.com'), locale: 'en', title: 'T', description: 'D', path: '/articles/t/', image: '/og/t.png',
    published: day, updated: new Date('2027-01-02'),
    author: { name: 'M', jobTitle: 'Engineer', path: '/', sameAs: [] }, index: { name: 'Articles', path: '/articles/' },
  })['@graph'] as any[];
  assert.deepEqual(post.image, ['https://example.com/og/t.png']);
  assert.equal(post.mainEntityOfPage, 'https://example.com/articles/t/');
  assert.equal(post.datePublished.slice(0, 10), '2026-12-26');
  assert.equal(post.dateModified.slice(0, 10), '2027-01-02');
  assert.equal(post.author.url, 'https://example.com/');
  assert.deepEqual(crumbs.itemListElement.map((c: any) => c.position), [1, 2, 3]);
});

test('text in search data cannot close its script tag', () => {
  const out = jsonLd({ a: '</script><b>' });
  assert.ok(!out.includes('<'));
  assert.deepEqual(JSON.parse(out), { a: '</script><b>' });
});

test('Arabic pages also list English articles that have no translation', () => {
  const post = (id: string, day: string, draft = false) => ({ id, data: { date: new Date(day), draft } });
  const all = [post('en/a', '2026-01-01'), post('en/b', '2026-03-01'), post('ar/a', '2026-02-01'), post('en/wip', '2026-04-01', true)];
  assert.deepEqual(listedIn(all, 'ar').map((p) => p.id), ['en/b', 'ar/a']);
  assert.deepEqual(listedIn(all, 'en').map((p) => p.id), ['en/b', 'en/a']);
});
