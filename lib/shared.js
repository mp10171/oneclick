export const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,48}$/;
export const norm = t => String(t || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export async function sha(t) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(norm(t)));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
export const month = () => new Date().toISOString().slice(0, 7);
export const json = (d, s = 200) => Response.json(d, { status: s });
export function isAdmin(request, env) {
  const k = request.headers.get('x-admin-key') || '';
  return !!env.ADMIN_KEY && k.length > 0 && k === env.ADMIN_KEY;
}
