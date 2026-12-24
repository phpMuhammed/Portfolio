import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '..', 'public');
const fontsDir = path.resolve(__dirname, '..', 'node_modules', '@fontsource');
mkdirSync(outDir, { recursive: true });

const WIDTH = 1200;
const HEIGHT = 630;

function loadFont(pkg, file) {
  return readFileSync(path.join(fontsDir, pkg, 'files', file));
}

const font = (name, pkg, subset, weight) => ({
  name,
  weight,
  style: 'normal',
  data: loadFont(pkg, `${pkg}-${subset}-${weight}-normal.woff`),
});

const fonts = ['arabic', 'latin'].flatMap((subset) => [
  font(`Alexandria ${subset}`, 'alexandria', subset, 500),
  font(`Alexandria ${subset}`, 'alexandria', subset, 600),
]);

const NAME_GAP = -55;
const FIELDS = ['#005fd6', '#8cc414', '#f5c33e'];

const box = (style, children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

// satori has no bidi support: it lays words out left to right. For Arabic, place each
// word ourselves from the right, keeping a run of Latin words together. It also measures
// Arabic before joining the letters, so boxes come out too wide: `gap` corrects for that.
const line = (style, text, dir, gap = style.fontSize * 0.28) =>
  dir === 'rtl'
    ? box(
        { ...style, flexDirection: 'row-reverse' },
        text.match(/[A-Za-z]+(?: [A-Za-z]+)*|\S+/g).map((word, i) => box({ marginRight: i ? gap : 0 }, word))
      )
    : box(style, text);

function buildTree({ name, title, projects, dir }) {
  const align = dir === 'rtl' ? 'flex-end' : 'flex-start';
  const fields = projects.map((project, i) =>
    box(
      {
        flex: 1,
        alignItems: 'flex-end',
        justifyContent: align,
        padding: '0 40px 32px',
        backgroundColor: FIELDS[i],
        color: i === 0 ? '#ffffff' : '#14171a',
        fontSize: 44,
        fontWeight: 600,
      },
      project
    )
  );

  return box(
    { width: WIDTH, height: HEIGHT, flexDirection: 'column', backgroundColor: '#fbfcfc', color: '#14171a', fontFamily: 'Alexandria latin, Alexandria arabic' },
    [
      box({ height: 390, flexDirection: 'column', justifyContent: 'center', alignItems: align, padding: '0 40px' }, [
        line({ fontSize: 88, fontWeight: 600 }, name, dir, NAME_GAP),
        line({ fontSize: 38, fontWeight: 500, marginTop: 12 }, title, dir),
      ]),
      box({ flex: 1 }, dir === 'rtl' ? fields.reverse() : fields),
    ]
  );
}

const images = [
  {
    file: 'og-en.png',
    name: 'Mohammed Musabeh',
    title: 'Senior Full Stack Developer',
    projects: ['iStoria', 'CapTab', 'Darent'],
    dir: 'ltr',
  },
  {
    file: 'og-ar.png',
    name: 'محمد مصبح',
    title: 'مطوّر Full Stack أول',
    projects: ['iStoria', 'CapTab', 'Darent'],
    dir: 'rtl',
  },
];

for (const image of images) {
  const svg = await satori(buildTree(image), { width: WIDTH, height: HEIGHT, fonts });
  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: WIDTH } });
  const png = resvg.render().asPng();
  const outPath = path.join(outDir, image.file);
  writeFileSync(outPath, png);
  console.log(`Generated ${outPath}`);
}
