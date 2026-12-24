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

const FIELDS = ['#005fd6', '#8cc414', '#f5c33e'];

const mark = `data:image/svg+xml;base64,${readFileSync(path.join(outDir, 'favicon.svg')).toString('base64')}`;

const box = (style, children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

// satori has no bidi support: it lays words out left to right. For Arabic, place each run
// ourselves from the right; non-breaking spaces keep a run's words in order. It also measures
// Arabic before joining the letters, so those boxes come out too wide: `shifts` (one per run,
// in pixels) closes the space. Check the image by eye after changing Arabic text here.
const line = (style, text, shifts) =>
  shifts
    ? box(
        { ...style, flexDirection: 'row-reverse' },
        text
          .match(/[A-Za-z-]+(?: [A-Za-z-]+)*|[^A-Za-z]+/g)
          .map((run, i) => box({ marginRight: shifts[i] }, run.trim().replaceAll(' ', '\u00a0')))
      )
    : box(style, text);

function buildTree({ name, title, projects, dir, nameShifts, titleShifts }) {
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
        line({ fontSize: 80, fontWeight: 600 }, name, nameShifts),
        line({ fontSize: 38, fontWeight: 500, marginTop: 12 }, title, titleShifts),
      ]),
      {
        type: 'img',
        props: { src: mark, width: 128, height: 128, style: { position: 'absolute', top: 40, [dir === 'rtl' ? 'left' : 'right']: 40 } },
      },
      box({ flex: 1 }, dir === 'rtl' ? fields.reverse() : fields),
    ]
  );
}

const images = [
  {
    file: 'og-en.png',
    name: 'Mohammed Musabeh',
    title: 'Senior AI-Assisted Full-Stack Engineer',
    projects: ['iStoria', 'CapTab', 'Darent'],
    dir: 'ltr',
  },
  {
    file: 'og-ar.png',
    name: 'محمد مصبح',
    title: 'مهندس Full-Stack أول، يطوّر بمساعدة الذكاء الاصطناعي',
    projects: ['iStoria', 'CapTab', 'Darent'],
    dir: 'rtl',
    nameShifts: [-67],
    titleShifts: [-10, 11, -108],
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
