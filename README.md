# ONECLICK – Smart QR pages + Google review helper (Salon, Gym, Interior, Restaurant, Clinic, ...)

Many businesses in one app. Each business gets its own page: `your-domain.com/<slug>`
Admin panel: `your-domain.com/admin`

## Pages
- `/` → ONECLICK portfolio website ("Our work" is filled automatically from the admin)
- `/<slug>` → the client's business page + review helper
- `/admin` → admin console (Clients, QR, Settings, Backup/Restore)

## Features
- Business landing page: Rate card, AI Google Review, Instagram, Facebook, Map, Call, WhatsApp, Website, Google reviews
- Quick appointment → booking message on WhatsApp
- Review draft: rating + service + "what you liked" + staff + language (English, हिन्दी, ગુજરાતી, Hinglish, Gujlish)
- Duplicate protection: a draft that has been copied once is never suggested again for that business (checked on both the server and the phone)
- Options by category: salon, gym, interior, restaurant, clinic, generic
- For 1-3 stars, customers also get the option to send private feedback to the owner on WhatsApp (the Google review option stays available too)
- Admin: add/edit/delete businesses, download QR codes and standee PDFs, see how many reviews were copied this month

## Folder
```
public/            pages (app.html, admin.html, js, css)
src/               Cloudflare Worker (APIs + routing)
lib/shared.js      helper code
wrangler.toml      Cloudflare settings (KV id is here)
seed/              sample business JSON
```

## Live
Live URL: https://oneclick.mp10171.workers.dev
If Cloudflare Builds is connected to GitHub, every push to the `main` branch deploys the `oneclick` Worker automatically.
Admin password: Cloudflare → Workers & Pages → oneclick → Settings → Variables and Secrets → Secret `ADMIN_KEY`.

## Manual deploy (from a terminal)

**Requirements:** Node.js 18+ (https://nodejs.org) on your computer and a Cloudflare account.

1. Get the code and open the folder in a terminal:
   ```
   git clone https://github.com/mp10171/oneclick
   cd oneclick
   npm install
   ```
2. Log in to Cloudflare:
   ```
   npx wrangler login
   ```
3. KV database (only for a brand-new setup; this project already has one in `wrangler.toml`):
   ```
   npx wrangler kv namespace create REVIEW_KV
   ```
   The output shows `id = "xxxx..."`. Paste that id into `wrangler.toml` as the `id` of `REVIEW_KV`.
4. Set the admin password (only for a brand-new setup; use a strong one):
   ```
   npx wrangler secret put ADMIN_KEY
   ```
5. Deploy:
   ```
   npx wrangler deploy
   ```
   Wrangler prints the live link, e.g. `https://oneclick.<your-subdomain>.workers.dev`.
6. Open `/admin` on that link → enter the ADMIN_KEY → **+ New business** → fill in the details → Save → download the QR / standee PDF.
7. The client's page: `https://oneclick.<your-subdomain>.workers.dev/<slug>`

### Where do I get the Google review link?
Google Business Profile (google.com/business) → **Ask for reviews / Get more reviews** → copy the link (`https://g.page/r/.../review`).
Or use the Place ID: https://developers.google.com/maps/documentation/places/web-service/place-id

### Custom domain (optional)
Cloudflare Dashboard → Workers & Pages → oneclick → Settings → Domains & Routes → add e.g. `review.your-domain.com`.

### Updating after code changes
```
git pull
npx wrangler deploy
```

### Local testing
```
cp .dev.vars.example .dev.vars     # local ADMIN_KEY
npm run dev                        # http://localhost:8787/admin
```

## Adding a new business type
In `public/js/generator.js`, add the new category to `CATS` and its new aspects to `A` (in all 5 languages).

## Important (Google policy)
- Only real customers should write reviews; they can edit the draft.
- Don't give discounts or gifts for reviews, and don't send only happy customers to Google (review gating). This app keeps the Google option open for every rating.
