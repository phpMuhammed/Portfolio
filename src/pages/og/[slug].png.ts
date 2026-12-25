// The image shown when an English article is shared.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import type { APIRoute } from 'astro';
import satori from 'satori';
import { en } from '../../content/en';
import { splitId } from '../../lib/articles';
import { getPublished } from '../../lib/collection';

export async function getStaticPaths() {
  return (await getPublished('en')).map((article) => ({
    params: { slug: splitId(article.id).slug },
    props: { title: article.data.title },
  }));
}

const file = (name: string) => readFileSync(path.join(process.cwd(), name));
const font = (weight: 500 | 600) => ({
  name: 'Alexandria',
  weight,
  style: 'normal' as const,
  data: file(`node_modules/@fontsource/alexandria/files/alexandria-latin-${weight}-normal.woff`),
});
const box = (style: object, children: unknown) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

export const GET: APIRoute = async ({ props }) => {
  const mark = `data:image/svg+xml;base64,${file('public/favicon.svg').toString('base64')}`;
  const tree = box(
    { width: 1200, height: 630, flexDirection: 'column', backgroundColor: '#fbfcfc', color: '#14171a', fontFamily: 'Alexandria' },
    [
      box({ flex: 1, alignItems: 'center', padding: '0 64px', fontSize: props.title.length > 80 ? 54 : 66, fontWeight: 600, lineHeight: 1.2 }, props.title),
      box({ alignItems: 'center', padding: '0 64px 48px', fontSize: 32, fontWeight: 500 }, [
        { type: 'img', props: { src: mark, width: 72, height: 72, style: { marginRight: 24 } } },
        en.identity.name,
      ]),
      box({ height: 28 }, ['#005fd6', '#8cc414', '#f5c33e'].map((color) => box({ flex: 1, backgroundColor: color }, ''))),
    ]
  );
  const svg = await satori(tree as Parameters<typeof satori>[0], { width: 1200, height: 630, fonts: [font(500), font(600)] });
  return new Response(new Uint8Array(new Resvg(svg).render().asPng()), { headers: { 'Content-Type': 'image/png' } });
};
