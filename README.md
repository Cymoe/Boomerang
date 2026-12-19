# Boomerang Property Services

Static website for Boomerang Property Services in Midland, Texas. Edit the files in `dist/` directly. The site has no build step, dependencies or required secrets.

## Deploy with Cloudflare Workers

Connect this repository under **Workers & Pages** and use these settings.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Worker name | `boomerang-property-services` |
| Root directory | Repository root |
| Build command | Leave blank |
| Deploy command | `npx wrangler deploy` |

The included `wrangler.jsonc` serves `dist/` as static assets. If you choose Cloudflare Pages instead, select the **None** framework preset, use `exit 0` for the build command and set the output directory to `dist`.

## Local preview

From the repository root, run `python3 -m http.server 8000 --directory dist` and open http://localhost:8000.

## Contact details

The site uses phone and SMS links. Estimate requests open a draft in the visitor’s messaging app. Visitors can also copy or download their request. The website does not store submissions or send email.

When changing the business number, update `index.html`, `app.js`, the vCard, the QR code and the vendor PDF together.
