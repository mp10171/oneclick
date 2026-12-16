import { SLUG_RE, month, json, isAdmin } from '../../lib/shared.js';
// Admin API (header x-admin-key required)
// GET    -> list businesses with this month's copied-review count
// POST   -> create / update business  (body = business config)
// DELETE ?slug=xyz -> delete business
const list = v => (Array.isArray(v) ? v : String(v || '').split(','))
  .map(s => String(s).trim()).filter(Boolean).slice(0, 20);
const str = (v, n = 300) => String(v || '').trim().slice(0, n);

export async function onRequest({ request, env }) {
  if (!isAdmin(request, env)) return json({ error: 'unauthorized' }, 401);
  const KV = env.REVIEW_KV;

  if (request.method === 'GET') {
    const out = []; let cursor;
    do {
      const r = await KV.list({ prefix: 'biz:', cursor });
      for (const k of r.keys) {
        const b = await KV.get(k.name, 'json'); if (!b) continue;
        b.reviewsThisMonth = parseInt((await KV.get(`stat:${b.slug}:${month()}`)) || '0', 10);
        out.push(b);
      }
      cursor = r.list_complete ? null : r.cursor;
    } while (cursor);
    out.sort((a, b) => a.name.localeCompare(b.name));
    return json({ businesses: out });
  }

  if (request.method === 'POST') {
    let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
    const slug = str(b.slug, 50).toLowerCase();
    if (['admin', 'app', 'index', 'api', 'js', 'css'].includes(slug)) return json({ error: 'This slug is reserved, choose another name' }, 400);
    if (!SLUG_RE.test(slug)) return json({ error: 'Slug can only use a-z, 0-9 and - (2-50 characters)' }, 400);
    if (!str(b.name)) return json({ error: 'Business name is required' }, 400);
    if (!str(b.googleReviewUrl) && !str(b.placeId)) return json({ error: 'Google review link or Place ID is required' }, 400);
    const cfg = {
      slug, name: str(b.name, 80), city: str(b.city, 60), tagline: str(b.tagline, 120),
      category: str(b.category, 20) || 'generic', services: list(b.services), staff: list(b.staff),
      googleReviewUrl: str(b.googleReviewUrl, 500), placeId: str(b.placeId, 200),
      phone: str(b.phone, 20), whatsapp: str(b.whatsapp, 20), instagram: str(b.instagram, 300),
      facebook: str(b.facebook, 300), mapUrl: str(b.mapUrl, 500), rateCardUrl: str(b.rateCardUrl, 500),
      website: str(b.website, 300), logoUrl: str(b.logoUrl, 500), themeColor: str(b.themeColor, 20),
      description: str(b.description, 220),
      featured: b.featured === true || b.featured === 'on' || b.featured === 'true',
      showInPortfolio: !(b.showInPortfolio === false || b.showInPortfolio === 'false'),
      active: b.active !== false, updatedAt: new Date().toISOString()
    };
    await KV.put('biz:' + slug, JSON.stringify(cfg));
    return json({ ok: true, business: cfg });
  }

  if (request.method === 'DELETE') {
    const slug = new URL(request.url).searchParams.get('slug') || '';
    if (!SLUG_RE.test(slug)) return json({ error: 'bad_slug' }, 400);
    await KV.delete('biz:' + slug);
    return json({ ok: true });
  }
  return json({ error: 'method' }, 405);
}
