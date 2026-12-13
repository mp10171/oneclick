import { SLUG_RE, json } from '../../../lib/shared.js';
// GET /api/business/:slug  -> public business config
export async function onRequestGet({ params, env }) {
  const slug = String(params.slug || '').toLowerCase();
  if (!SLUG_RE.test(slug)) return json({ error: 'not_found' }, 404);
  const data = await env.REVIEW_KV.get('biz:' + slug, 'json');
  if (!data || data.active === false) return json({ error: 'not_found' }, 404);
  return Response.json(data, { headers: { 'cache-control': 'public, max-age=60' } });
}
