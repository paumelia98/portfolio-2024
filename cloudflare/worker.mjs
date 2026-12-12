import {match} from '@formatjs/intl-localematcher';
import Negotiator from 'negotiator';
import {defaultLocale, locales} from '../src/locales.mjs';

function preferredLocale(request, cookieLocale) {
  if (locales.includes(cookieLocale)) return cookieLocale;

  const languages = new Negotiator({headers: {
    'accept-language': request.headers.get('accept-language') ?? undefined
  }}).languages();

  try {
    return match(languages, locales, defaultLocale);
  } catch {
    return defaultLocale;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cookieLocale = request.headers.get('Cookie')?.match(/(?:^|;\s*)NEXT_LOCALE=([^;]+)/)?.[1];
    const pathLocale = url.pathname.slice(1);
    const locale = locales.includes(pathLocale) ? pathLocale : preferredLocale(request, cookieLocale);

    let response;
    if (url.pathname === '/') {
      url.pathname = `/${locale}`;
      response = new Response(null, {
        status: 307,
        headers: {Location: url.href, 'Cache-Control': 'private, no-store', Vary: 'Accept-Language, Cookie'}
      });
    } else {
      const asset = await env.ASSETS.fetch(request);
      if (!asset.ok) return asset;
      response = new Response(asset.body, asset);
    }

    const alternateLinks = locales.map((language) =>
      `<${url.origin}/${language}${url.search}>; rel="alternate"; hreflang="${language}"`
    );
    alternateLinks.push(`<${url.origin}/${url.search}>; rel="alternate"; hreflang="x-default"`);
    response.headers.set('Link', alternateLinks.join(', '));
    if (cookieLocale !== locale) {
      response.headers.append('Set-Cookie', `NEXT_LOCALE=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`);
      response.headers.set('Cache-Control', 'private, no-store');
    }
    return response;
  }
};
