# ONECLICK – Smart QR pages + Google review helper (Salon, Gym, Interior, Restaurant, Clinic, ...)

Ek j app ma ghana business. Dar business nu page: `tamaru-domain.com/<slug>`
Admin panel: `tamaru-domain.com/admin`

## Pages
- `/` → ONECLICK portfolio website ("Our work" admin mathi automatic)
- `/<slug>` → client nu business page + review helper
- `/admin` → admin console (Clients, QR, Settings, Backup/Restore)

## Features
- Business landing page: Instagram, Call, WhatsApp, Facebook, Map, Rate card, Website, Google review
- Quick appointment → WhatsApp par booking message
- Review draft: rating + service + "shu gamyu" + staff + language (English, हिन्दी, ગુજરાતી, Hinglish, Gujlish)
- Duplicate protection: je draft ekvar copy thayo hoy e te business mate fari suggest nahi thay (server + phone banne jagyae check)
- Category mujab options: salon, gym, interior, restaurant, clinic, generic
- 1-3 star par owner ne private WhatsApp feedback no option pan male (Google review no option pan chalu j rahe)
- Admin: business add/edit/delete, QR code download, aa mahine ketla reviews copy thaya

## Folder
```
public/            pages (app.html, admin.html, js, css)
src/               Cloudflare Worker (APIs + routing)
lib/shared.js      helper code
wrangler.toml      Cloudflare settings (KV id ahiya)
seed/              sample business JSON
```

## LIVE (GitHub thi automatic)
GitHub `main` branch par push thay etle Cloudflare Worker `oneclick` automatic deploy thay che.
Admin password: Cloudflare → Workers & Pages → oneclick → Settings → Variables and Secrets → Secret `ADMIN_KEY`.

## Manual deploy (terminal thi, optional)

**Jaruri:** Computer par Node.js 18+ (https://nodejs.org) ane Cloudflare account.

1. Zip extract karo, terminal ma folder kholo:
   ```
   cd oneclick
   npm install
   ```
2. Cloudflare login:
   ```
   npx wrangler login
   ```
3. KV database banavo:
   ```
   npx wrangler kv namespace create REVIEW_KV
   ```
   Output ma `id = "xxxx..."` aavse. E id `wrangler.toml` ma `PASTE_YOUR_KV_ID_HERE` ni jagyae paste karo.
4. Pages project banavo (ek j vaar):
   ```
   # (Worker mate aa step ni jarur nathi)
   ```
5. Admin password set karo (strong rakho):
   ```
   npx wrangler secret put ADMIN_KEY
   ```
6. Deploy:
   ```
   npx wrangler deploy
   ```
   Link malse: `https://oneclick.pages.dev` (jo e naam pehlathi koi e lidhelu hoy to Cloudflare `oneclick-xxxx.pages.dev` jevu naam aapse, ena par j aagal na steps karo)
7. `https://oneclick.pages.dev/admin` kholo → ADMIN_KEY nakho → **+ New business** → details bharo → Save → QR download karo.
8. Client nu page: `https://oneclick.pages.dev/<slug>`

### Google review link kya thi male?
Google Business Profile (google.com/business) → **Ask for reviews / Get more reviews** → link copy karo (`https://g.page/r/.../review`).
Athva Place ID: https://developers.google.com/maps/documentation/places/web-service/place-id

### Custom domain (optional)
Cloudflare Dashboard → Workers & Pages → oneclick → Custom domains → `review.tamaru-domain.com` umero.

### Code badlya pachi update
```
npx wrangler deploy
```

### Local testing
```
cp .dev.vars.example .dev.vars     # ADMIN_KEY local mate
npm run dev                        # http://localhost:8788/admin
```

## Navo business type umervo
`public/js/generator.js` ma `CATS` ma navi category ane `A` ma nava aspects (5 language ma) umero.

## Mahatva ni vaat (Google policy)
- Review fakt real customer j lakhe, draft edit kari shake.
- Reviews mate discount/gift na aapo, ane fakt khush customer ne j Google par na mokalo (review gating). Aa app ma badha rating mate Google option chalu j che.


## Global UI/UX refresh (redesign/global-business-ui-final)

This branch contains an additive design refresh for the ONECLICK public site, every generated business profile, and the admin console.

### Included
- Shared responsive visual layer in `public/css/refresh.css` for the home page, business profiles, and admin console.
- Per-business profile theme picker: Business brand, Rose, Ocean, Forest, and Midnight. A visitor's selection is remembered per business on that device.
- Recognizable brand marks for WhatsApp, Instagram, Facebook, Google Reviews, and Google Maps, using Simple Icons with text fallbacks.
- Improved mobile business profile layout, social action rows, spacing, buttons, and admin form surfaces.
- Existing business data, QR generation, review generator, admin APIs, and Cloudflare Worker routing are retained.

### Preview / release
- Work is isolated on `redesign/global-business-ui-final`; the `main` branch is unchanged.
- Run `npm install` and `npm run dev`, then verify the home page, admin page, and several business slugs before merging/deploying.
- Brand SVGs load from `cdn.simpleicons.org`; the page needs internet access for those logos, with text-symbol fallback if a logo fails.
