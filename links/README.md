# Short links

A small Cloudflare Worker that turns short addresses into the long GitHub ones,
for example `happendemo.com/wiki` → the wiki home page.
The full list of short names is at the top of [src/index.js](src/index.js).
Capital letters and a trailing slash don't matter (`/Wiki/` works too).
An unknown name shows a page listing every short link.

## Add or change a link

1. Add or edit a line in `LINKS` in `src/index.js`.
2. Publish from this folder:

   ```powershell
   npx wrangler deploy
   ```

Links use a temporary redirect (302), so browsers don't remember them and a changed link takes effect at once.

## The domain

`happendemo.com` (and `www.happendemo.com`) is registered with Cloudflare and attached in `wrangler.jsonc`
under `routes`. The same links also work at `https://happen-demo-links.contact-center-demo.workers.dev`.
