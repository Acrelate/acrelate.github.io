import type { APIRoute } from 'astro';
import { routes } from '../data/routes';
import { SITE } from '../data/site';
import { hrefFor, locales, localeMeta } from '../i18n/ui';

export const GET: APIRoute = () => {
  const entries = routes.flatMap(({ path }) => {
    const alternates = locales.map((lang) =>
      `<xhtml:link rel="alternate" hreflang="${localeMeta[lang].htmlLang}" href="${SITE.url}${hrefFor(lang, path)}"/>`,
    );
    return locales.map((lang) => `<url><loc>${SITE.url}${hrefFor(lang, path)}</loc>${alternates.join('')}</url>`);
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
