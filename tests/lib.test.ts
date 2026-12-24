import test from 'node:test';
import assert from 'node:assert/strict';
import { lanes, sell, toggleLink, visibleMarks, MAX_MARKS } from '../src/lib/scenes.ts';
import { buildMailto } from '../src/lib/enquiry.ts';
import { splitId, articlePath, publishedIn } from '../src/lib/articles.ts';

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
