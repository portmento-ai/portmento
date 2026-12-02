# Portmento website

Next.js website built with the supplied shadcn/ui preset and Portmento media.

## Run locally

Run npm install, then npm run dev. The site is available at http://localhost:3000.

## Contact form

The React contact form uses Formspree form ID `maeqrkdg` and collects a name and email address. Formspree sends submissions to the notification destination configured for that form. The integration uses `@formspree/react`; no Formspree environment variable is needed. Confirm the notification destination and allowed site domain in the Formspree dashboard before publishing.

## Site preview metadata

The production site URL defaults to `https://www.portmento.ai`. Set `NEXT_PUBLIC_SITE_URL` to the canonical origin in the Vercel Production environment. The app uses it for canonical URLs, social metadata, `robots.txt`, and `sitemap.xml`. Vercel Preview and local builds are configured as `noindex` and their `robots.txt` disallows crawling; the production build allows crawling and lists the sitemap.

In Vercel, add `www.portmento.ai` as the production domain and redirect `portmento.ai` to it. Set `NEXT_PUBLIC_SITE_URL=https://www.portmento.ai` for Production deployments, then redeploy so generated metadata and crawler files use the production origin.
