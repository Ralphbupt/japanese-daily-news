import type { APIRoute } from 'astro';
import { getAllEpisodes } from '../lib/episodes';
import { lp, type Lang } from '../lib/i18n';

// Temporary (2026-12-23): the episode pages that were in Google's index when they got
// noindex on 2026-12-22, so Google comes back and sees it. Submitted in Search Console only;
// not in robots.txt, so other search engines don't get it. Delete this file, and the entry in
// Search Console, once the pages have left the index.
const SITE = 'https://podcast.jpnotes.dev';
const LANGS: Lang[] = ['en', 'zh'];
const NOINDEX_AT = '2026-12-22T02:40:36+00:00';   // the deploy that added the tag

export const GET: APIRoute = async () => {
  const old = (d: string) => d <= '2026-12-22';   // later episodes were never indexable
  const paths = [
    ...getAllEpisodes().filter(ep => old(ep.date)).map(ep => `/ep/${ep.paddedNum}/`),
    ...getAllEpisodes('nihongo').filter(ep => old(ep.date)).map(ep => `/nihongo/ep/${ep.paddedNum}/`),
  ];
  const urls = paths.flatMap(p => LANGS.map(l => `  <url><loc>${SITE}${lp(p, l)}</loc><lastmod>${NOINDEX_AT}</lastmod></url>`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
