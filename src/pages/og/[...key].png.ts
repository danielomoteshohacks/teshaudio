/**
 * /og/[key].png: one Open Graph image per page, generated at build time.
 * BaseLayout derives the key from the page URL ("projects/soundstage"), so
 * every new page or entry gets a card automatically.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { renderArticleOgImage, renderOgImage } from '../../lib/og';
import { copy, site } from '../../lib/site';
import { story } from '../../data/story';
import { getPublishedProjects, getPublishedWriting } from '../../lib/content';
import { kindLabel, readingTime, statusLabel } from '../../lib/format';

const kickerLine = `${site.name} · ${site.city}`;
// The role line under the name, from the same sentence as the site title.
const role = 'Music producer and composer';

export const getStaticPaths = (async () => {
  const pages = [
    { key: 'home', eyebrow: kickerLine, title: site.fullName, subtitle: role },
    { key: 'about', eyebrow: 'About', title: `${site.fullName}, known as ${site.name}`, subtitle: role },
    // Story had no card before, so its link preview showed no image at all.
    { key: 'story', eyebrow: story.title, title: site.fullName, subtitle: role },
    { key: 'projects', eyebrow: kickerLine, title: copy.projects.title, subtitle: copy.projects.lead },
    { key: 'writing', eyebrow: kickerLine, title: copy.writing.title, subtitle: copy.writing.lead },
  ];
  const projects = (await getPublishedProjects()).map((p) => ({
    key: `projects/${p.id}`,
    eyebrow: statusLabel[p.data.status],
    title: p.data.title,
    subtitle: p.data.tagline,
  }));
  // Writing gets the richer article card: subtitle, byline, reading time.
  const writing = (await getPublishedWriting({ includeUnlisted: true })).map((w) => ({
    key: `writing/${w.id}`,
    eyebrow: kindLabel[w.data.kind],
    title: w.data.title,
    article: { subtitle: w.data.description, meta: readingTime(w.body) },
  }));

  return [...pages, ...projects, ...writing].map(({ key, ...props }) => ({ params: { key }, props }));
}) satisfies GetStaticPaths;

type Props = { eyebrow: string; title: string; subtitle?: string; article?: { subtitle: string; meta: string } };

export const GET: APIRoute = async ({ props }) => {
  const { eyebrow, title, subtitle, article } = props as Props;
  const png = article
    ? await renderArticleOgImage({ eyebrow, title, ...article })
    : await renderOgImage({ eyebrow, title, subtitle });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
