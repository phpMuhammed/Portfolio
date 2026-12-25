// Fetches the site's content from the admin panel before a build.
// Without PORTFOLIO_API the site uses the text in src/content. With it, any problem stops the
// build, so the version already online stays as it is.
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const generated = path.join(root, '.generated');
const media = path.join(root, 'public', 'media');
const api = process.env.PORTFOLIO_API?.replace(/\/+$/, '');

const get = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response;
};

// Both folders hold only files written by this script.
await rm(generated, { recursive: true, force: true });
await rm(media, { recursive: true, force: true });

if (!api) {
  console.log('PORTFOLIO_API is not set: using the text in src/content.');
} else {
  const site = await (await get(`${api}/api/site`)).json();
  if (!site.content?.en || !site.content?.ar || !Array.isArray(site.articles)) throw new Error('The panel sent incomplete content.');

  await mkdir(generated, { recursive: true });
  await writeFile(
    path.join(generated, 'site.json'),
    JSON.stringify({ content: site.content, messagesUrl: `${api}/api/messages` })
  );

  const images = new Set();
  const lastmod = {};
  for (const article of site.articles) {
    if (!/^(en|ar)$/.test(article.locale) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(article.slug)) {
      throw new Error(`Unexpected article address: ${article.locale}/${article.slug}`);
    }
    // Images are copied into the site, so articles do not depend on the panel's server.
    // Markdown images get a relative path, which lets Astro resize them.
    const body = article.body.replaceAll(/(!\[[^\]]*\]\()?https?:\/\/[^\s)"'<>]+\/storage\/articles\/([\w.-]+)/g, (match, image = '', name) => {
      if (!match.startsWith(`${image}${api}/storage/articles/`)) return match;
      images.add(name);
      return image ? `${image}../../media/${name}` : `/media/${name}`;
    });
    const { title, description, date, updated = date } = article;
    // JSON is valid YAML, which keeps quotes and colons in titles safe.
    const front = Object.entries({ title, description, date, updated }).map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
    lastmod[`${article.locale === 'ar' ? '/ar' : ''}/articles/${article.slug}/`] = updated;
    const folder = path.join(generated, 'articles', article.locale);
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, `${article.slug}.md`), `---\n${front.join('\n')}\n---\n\n${body}\n`);
  }

  await writeFile(path.join(generated, 'lastmod.json'), JSON.stringify(lastmod));

  const folders = [path.join(generated, 'media'), media];
  if (images.size > 0) for (const folder of folders) await mkdir(folder, { recursive: true });
  for (const name of images) {
    const file = Buffer.from(await (await get(`${api}/storage/articles/${name}`)).arrayBuffer());
    for (const folder of folders) await writeFile(path.join(folder, name), file);
  }

  if (site.cv) {
    const pdf = Buffer.from(await (await get(site.cv)).arrayBuffer());
    if (pdf.subarray(0, 5).toString() !== '%PDF-') throw new Error('The CV from the panel is not a PDF.');
    await writeFile(path.join(root, 'public', 'cv', 'Mohammed_Musabeh_CV.pdf'), pdf);
  }
  console.log(`Content pulled from the panel: ${site.articles.length} article(s), ${images.size} image(s)${site.cv ? ', CV' : ''}.`);
}
