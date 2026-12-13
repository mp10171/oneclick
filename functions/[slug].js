// example.com/<slug>  -> serves the business page (public/app.html)
export async function onRequestGet({ request, params, env }) {
  const slug = String(params.slug || '');
  if (slug.includes('.')) return env.ASSETS.fetch(request); // files like favicon.ico
  return env.ASSETS.fetch(new URL('/app', request.url));
}
