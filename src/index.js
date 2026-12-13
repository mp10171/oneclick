// OneClick Worker: static files come from /public (assets), APIs + business pages handled here
import { onRequestGet as businessGet } from './api/business.js';
import { onRequestPost as reviewPost } from './api/review.js';
import { onRequest as adminApi } from './api/admin.js';
import { listPublic, getSite, saveSite } from './api/public.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname;
    let m;

    if ((m = p.match(/^\/api\/business\/([^/]+)\/?$/)) && request.method === 'GET')
      return businessGet({ request, env, params: { slug: decodeURIComponent(m[1]) } });
    if (p === '/api/review' && request.method === 'POST') return reviewPost({ request, env });
    if (p === '/api/admin/businesses') return adminApi({ request, env });
    if (p === '/api/businesses' && request.method === 'GET') return listPublic({ request, env });
    if (p === '/api/site' && request.method === 'GET') return getSite({ request, env });
    if (p === '/api/admin/site' && request.method === 'POST') return saveSite({ request, env });
    if (p.startsWith('/api/')) return Response.json({ error: 'not_found' }, { status: 404 });

    // /Admin, /THEHAIRSPACE -> lowercase URL par redirect
    if (/^\/[^/.]+\/?$/.test(p) && p !== p.toLowerCase())
      return Response.redirect(new URL(p.toLowerCase() + url.search, url).toString(), 301);

    // tamaru-domain.com/<slug>  -> business page
    if (/^\/[a-z0-9][a-z0-9-]{1,48}\/?$/i.test(p))
      return env.ASSETS.fetch(new Request(new URL('/app', url)));

    return env.ASSETS.fetch(request);
  }
};
