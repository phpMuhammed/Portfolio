// Renders favicon.ico and apple-touch-icon.png from public/favicon.svg.
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync } from 'node:fs';

const publicFile = (name) => new URL(`../public/${name}`, import.meta.url);
// The dark-scheme rule is for browsers; the raster icons use the default colours.
const svg = readFileSync(publicFile('favicon.svg'), 'utf8').replace(/<style>[\s\S]*?<\/style>/, '');

const render = (source, size, background) =>
  new Resvg(source, { fitTo: { mode: 'width', value: size }, background }).render().asPng();

const sizes = [16, 32, 48];
const images = sizes.map((size) => render(svg, size));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((size, i) => {
  const at = 6 + 16 * i;
  header.writeUInt8(size, at);
  header.writeUInt8(size, at + 1);
  header.writeUInt16LE(1, at + 4); // colour planes
  header.writeUInt16LE(32, at + 6); // bits per pixel
  header.writeUInt32LE(images[i].length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += images[i].length;
});
writeFileSync(publicFile('favicon.ico'), Buffer.concat([header, ...images]));

const padded = svg.replace('viewBox="1 6 92 92"', 'viewBox="-21 -16 136 136"');
writeFileSync(publicFile('apple-touch-icon.png'), render(padded, 180, '#ffffff'));
