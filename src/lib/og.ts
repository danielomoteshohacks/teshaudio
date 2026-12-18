/**
 * Build-time Open Graph images (1200 x 630): what LinkedIn, WhatsApp and X
 * show when a link is shared. Same visual language as the site in dark
 * mode: warm near-black paper, ivory type with the title in the serif
 * (Newsreader), one terracotta hairline waveform, ochre used once. No blue.
 *
 * Every page card carries the portrait as a full-height panel on the right,
 * so a link pasted anywhere (LinkedIn Featured above all) shows Tesh's face
 * at a glance. Article cards keep the round byline portrait instead, because
 * the article's title is the point there.
 *
 * Satori lays out the card and turns text into vector paths, then sharp
 * rasterises it. Satori reads WOFF but not WOFF2, which is why the static
 * @fontsource/inter and @fontsource/newsreader packages are dev
 * dependencies alongside the variable ones the pages use.
 */
import satori from 'satori';
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { site } from './site';

const require = createRequire(import.meta.url);
const font = (family: 'inter' | 'newsreader', weight: number) =>
  readFile(require.resolve(`@fontsource/${family}/files/${family}-latin-${weight}-normal.woff`));

let fonts: Awaited<ReturnType<typeof loadFonts>> | undefined;
async function loadFonts() {
  return [
    { name: 'Inter', data: await font('inter', 500), weight: 500 as const, style: 'normal' as const },
    { name: 'Inter', data: await font('inter', 600), weight: 600 as const, style: 'normal' as const },
    { name: 'Newsreader', data: await font('newsreader', 400), weight: 400 as const, style: 'normal' as const },
  ];
}

type Node = { type: string; props: Record<string, unknown> & { children?: unknown } };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, children },
});

// Token values repeated here because Satori cannot read CSS custom properties
// (dark mode values from tokens.css).
const color = {
  bg: '#12100e',
  text: '#ece5d9',
  text2: '#b2a796',
  text3: '#9b907f',
  line: '#2c2723',
  accent: '#df8f6b',
  warm: '#d9b16e',
};

/** The signature waveform as an SVG data URL (Satori renders it as an image). */
function waveform(width: number, height: number) {
  const mid = height / 2;
  let d = '';
  for (let x = 0; x <= width; x += 3) {
    const t = x / width;
    const env = 0.08 + 0.9 * Math.exp(-(((t - 0.3) / 0.09) ** 2)) + 0.55 * Math.exp(-(((t - 0.72) / 0.07) ** 2));
    const wave = Math.sin(x * 0.21) * 0.7 + Math.sin(x * 0.067) * 0.3;
    d += `${x ? 'L' : 'M'}${x} ${(mid - Math.min(1, env) * (mid - 2) * wave).toFixed(1)}`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><path d="${d}" fill="none" stroke="${color.line}" stroke-width="1.5"/><clipPath id="c"><rect x="${width * 0.2}" width="${width * 0.2}" height="${height}"/></clipPath><path d="${d}" fill="none" stroke="${color.accent}" stroke-width="2" clip-path="url(#c)"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

let avatar: string | undefined;
let portrait: string | undefined;
// Read from the project root: at build time this module runs from a
// compiled chunk. The files are the prepared portrait crops (see
// scripts/prepare-portrait.mjs), inlined because Satori cannot fetch files.
const portraitFile = (name: string) => join(process.cwd(), 'src', 'assets', 'portrait', name);
// The panel is the full card height at 4:5, so it is exactly the hero crop.
const PANEL = { width: 504, height: 630 };
async function loadAvatar() {
  const buffer = await sharp(portraitFile('avatar-192.jpg')).resize(104, 104).jpeg({ quality: 88 }).toBuffer();
  return `data:image/jpeg;base64,${buffer.toString('base64')}`;
}
async function loadPortrait() {
  // From the 720px hero crop: one clean Lanczos step down to the panel's
  // own size, so Satori never has to scale the photo.
  const buffer = await sharp(portraitFile('hero-720.jpg'))
    .resize(PANEL.width, PANEL.height, { kernel: 'lanczos3' })
    .jpeg({ quality: 90 })
    .toBuffer();
  return `data:image/jpeg;base64,${buffer.toString('base64')}`;
}

async function toPng(card: Node) {
  fonts ??= await loadFonts();
  const svg = await satori(card as never, { width: 1200, height: 630, fonts });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}

const frame = (children: Node[]) =>
  h(
    'div',
    {
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '64px 80px 56px',
      boxSizing: 'border-box',
      backgroundColor: color.bg,
      color: color.text,
      fontFamily: 'Inter',
    },
    children,
  );

const kicker = (text: string) =>
  h('div', { display: 'flex', alignItems: 'center', gap: '14px', fontSize: '26px', fontWeight: 500, color: color.text3 }, [
    h('div', { display: 'flex', width: '9px', height: '9px', borderRadius: '999px', backgroundColor: color.warm }),
    text,
  ]);

const footer = (left: Node, width = 1040) =>
  h('div', { display: 'flex', flexDirection: 'column', gap: '28px', width: `${width}px` }, [
    { type: 'img', props: { src: waveform(width, 44), width, height: 44 } },
    h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, [
      left,
      h('div', { display: 'flex', fontSize: '24px', color: color.text3 }, new URL(site.url).host),
    ]),
  ]);

/**
 * A page card: a kicker, a large serif title, the role line and the
 * address, with the portrait as a full-height panel on the right. The
 * panel's left edge carries a soft shade into the paper so the photo sits
 * in the card rather than beside it.
 */
export async function renderOgImage({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  portrait ??= await loadPortrait();
  const textWidth = 1200 - PANEL.width - 80 - 56;
  const size = title.length > 34 ? 60 : title.length > 18 ? 72 : 84;
  return toPng(
    h('div', { width: '100%', height: '100%', display: 'flex', backgroundColor: color.bg, fontFamily: 'Inter', color: color.text }, [
      h(
        'div',
        {
          width: `${1200 - PANEL.width}px`,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 56px 56px 80px',
          boxSizing: 'border-box',
        },
        [
          kicker(eyebrow),
          h('div', { display: 'flex', flexDirection: 'column', gap: '22px', width: `${textWidth}px` }, [
            h(
              'div',
              { display: 'flex', fontFamily: 'Newsreader', fontSize: `${size}px`, fontWeight: 400, lineHeight: 1.02, letterSpacing: '-0.02em' },
              title,
            ),
            subtitle
              ? h('div', { display: 'flex', fontSize: '27px', fontWeight: 500, lineHeight: 1.3, color: color.text2 }, subtitle)
              : h('div', { display: 'flex' }),
          ]),
          footer(h('div', { display: 'flex', fontSize: '24px', fontWeight: 600 }, site.fullName), textWidth),
        ],
      ),
      h('div', { width: `${PANEL.width}px`, height: '100%', display: 'flex', position: 'relative' }, [
        { type: 'img', props: { src: portrait, width: PANEL.width, height: PANEL.height } },
        h('div', {
          position: 'absolute',
          top: 0,
          left: 0,
          width: '120px',
          height: '100%',
          display: 'flex',
          backgroundImage: `linear-gradient(90deg, ${color.bg}, rgba(18, 16, 14, 0))`,
        }),
      ]),
    ]),
  );
}

/** An article card: kicker, title, subtitle and a byline with the portrait. */
export async function renderArticleOgImage({
  eyebrow,
  title,
  subtitle,
  meta,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  meta: string;
}) {
  avatar ??= await loadAvatar();
  const size = title.length > 56 ? 56 : title.length > 36 ? 66 : 80;
  return toPng(
    frame([
      kicker(eyebrow),
      h('div', { display: 'flex', flexDirection: 'column', gap: '22px' }, [
        h('div', { display: 'flex', fontFamily: 'Newsreader', fontSize: `${size + 6}px`, fontWeight: 400, lineHeight: 1.04, letterSpacing: '-0.02em', maxWidth: '1020px' }, title),
        h('div', { display: 'flex', fontSize: '30px', fontWeight: 500, lineHeight: 1.3, color: color.text2, maxWidth: '940px' }, subtitle),
      ]),
      footer(
        h('div', { display: 'flex', alignItems: 'center', gap: '18px' }, [
          { type: 'img', props: { src: avatar, width: 52, height: 52, style: { borderRadius: '999px', border: `1px solid ${color.line}` } } },
          h('div', { display: 'flex', fontSize: '24px', fontWeight: 600 }, site.fullName),
          h('div', { display: 'flex', fontSize: '24px', color: color.text3 }, meta),
        ]),
      ),
    ]),
  );
}
