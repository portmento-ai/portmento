# Website pre-launch checklist

Use this checklist for the final review of the production site. Mark an item complete only after checking it on the production build or deployment where practical. Record an owner or a note next to any item that needs follow-up. In the assessment below, checked items are confirmed from the repository or build; unchecked items need follow-up or production verification.

## 1. Content and brand

- [x] The site clearly explains what Portmento does, who it is for, and what visitors should do next.
- [ ] Page titles, headings, body copy, calls to action, and button labels are final and consistent.
- [ ] Spelling, grammar, punctuation, capitalization, and terminology have been reviewed.
- [ ] Product claims, statistics, customer names, testimonials, and case studies are accurate and approved.
- [ ] Names, email addresses, phone numbers, locations, prices, dates, and other details are current.
- [ ] All links, labels, and calls to action match the destination or action they promise.
- [ ] Images, illustrations, logos, icons, and fonts are approved for use and have suitable licenses.
- [ ] Images have appropriate crops, resolution, and alternative text where informative.
- [x] Favicon, app icons, and brand assets are present and look correct at small sizes.
- [ ] No placeholder copy, sample data, broken image placeholders, TODOs, or internal notes remain.

## 2. Layout and responsive design

- [ ] Every page has been reviewed at common mobile, tablet, laptop, and wide desktop sizes.
- [ ] Navigation, menus, dialogs, forms, and other interactive elements work on touch screens.
- [ ] Content does not overflow, overlap, clip, or become difficult to read at narrow widths or high zoom.
- [ ] Text remains readable and line lengths, spacing, and hierarchy feel intentional across screen sizes.
- [ ] Images and video resize and crop appropriately without distortion.
- [ ] Sticky headers, footers, overlays, and floating buttons do not cover important content.
- [ ] Hover, focus, active, disabled, loading, success, and error states are visually clear.
- [x] Reduced-motion preferences are respected and animations do not distract from the content.
- [x] Light/dark appearance is correct wherever the site supports it. (The site currently uses a light appearance and has no theme switch.)

## 3. Links, forms, and functionality

- [ ] Every navigation item, in-page anchor, button, and external link has been followed and verified.
- [ ] Internal links resolve to the intended page; external links use the intended destination.
- [x] Contact and signup forms accept valid input and give clear validation feedback for invalid or missing input. (Required fields and email-format validation are present.)
- [ ] Successful form submission shows a clear confirmation and delivers the submission to the intended inbox or service.
- [ ] Form failure, slow response, duplicate submission, and network interruption states are handled clearly.
- [x] Keyboard users can complete and submit each form; labels and errors are associated with the right fields. (Native controls have labels; submission feedback uses a live region.)
- [ ] Form privacy copy is accurate and any consent checkbox behaves as stated.
- [x] No secret keys, private credentials, or service tokens are exposed in browser-visible code. (The Formspree form ID is client-visible by design; no private credential is present in the form code.)
- [x] The 404 page is helpful and links visitors back to a useful page.
- [ ] Any search, filtering, media controls, downloads, and other interactive features work as intended.

## 4. Accessibility

- [ ] Pages use a logical heading hierarchy and semantic landmarks for navigation, main content, and footer.
- [ ] All functionality is available with a keyboard, with a visible focus indicator and sensible focus order.
- [ ] Focus is managed correctly in menus, dialogs, and other overlays, and returns to the trigger when they close.
- [ ] Text and controls have sufficient contrast against their backgrounds.
- [x] Images have useful alternative text when meaningful and empty alternative text when decorative.
- [x] Form controls have persistent labels, instructions where needed, and understandable error messages.
- [x] Links and buttons have accessible names that describe their purpose; icon-only controls are labeled.
- [x] Color is not the only way information, status, or errors are communicated.
- [ ] Page zoom and text resizing do not hide content or functionality.
- [x] Video and audio have captions or transcripts where needed; autoplay is avoided or controllable. (No video or audio content was found.)
- [x] Pages declare the correct document language. (The root layout declares English.)

## 5. SEO and sharing

- [ ] Each indexable page has a unique, descriptive title and meta description.
- [x] Canonical URLs use the final production domain and avoid duplicate URL variants. (Code now defaults to `https://www.portmento.ai`; verify the Vercel Production environment variable and apex-to-www redirect.)
- [x] Open Graph and social preview metadata use the correct title, description, URL, and image. (Home and Events now have route-specific Open Graph URLs/titles/descriptions and share the existing preview image.)
- [ ] The production site URL is configured correctly (`NEXT_PUBLIC_SITE_URL` for this project). (Set `https://www.portmento.ai` in the Vercel Production environment.)
- [x] `robots.txt` allows intended pages to be indexed and blocks only what should stay private. (Generated by the app: production allows crawling; Vercel previews and local builds disallow crawling.)
- [x] The XML sitemap exists, contains the intended canonical URLs, and is submitted to search tools if used. (Generated sitemap includes `/` and `/events`; submit it to search tools after launch if used.)
- [x] Structured data, if present, is accurate and validates without errors. (No structured data is present in the repository.)
- [ ] Important pages are reachable through internal links; no important page is orphaned.
- [ ] Headings and page copy describe the content naturally without keyword stuffing.
- [ ] Redirects are in place for any changed or retired URLs; there are no redirect loops.
- [ ] The favicon and shared preview image render correctly when links are shared.

## 6. Performance and technical quality

- [ ] The production build completes successfully and the deployed site serves the production build.
  - **Assessment:** The production build succeeds locally. The live domain currently serves a different site, so the deployed version is not confirmed.
- [x] Images use appropriately sized, compressed formats and are not larger than their display needs. (Site images use Next.js image handling with responsive sizes.)
- [x] Fonts, scripts, and third-party resources are limited to what the site needs. (The events page embeds an external Luma calendar; review it as part of privacy and availability checks.)
- [ ] Above-the-fold content appears promptly on mobile and desktop connections.
- [ ] Layout does not jump unexpectedly while fonts, images, or other content load.
- [ ] There are no browser console errors, failed network requests, or broken resources on key pages.
- [ ] Core pages have been checked with a performance audit and notable issues addressed.
- [ ] Caching and compression are enabled where appropriate.
- [ ] The site works in current versions of the main browsers used by the audience.
- [ ] The site remains usable on slower connections and when optional third-party services fail.

## 7. Privacy, security, and compliance

- [ ] Privacy policy and terms are published if required and accurately describe actual data handling.
- [ ] Cookie consent and tracking behavior match the site's legal requirements and stated policy.
- [ ] Analytics and advertising tags collect only the intended data and respect consent choices.
- [ ] Personal data is collected only when needed, sent securely, and retained according to policy.
- [ ] Dependencies and platform settings are current; known security issues have been reviewed.
- [x] HTTPS is enabled, the certificate is valid, and HTTP redirects to HTTPS. (The current public domain redirects to its HTTPS www address; recheck after publishing.)
- [ ] Security headers and content security settings have been reviewed for the deployment.
- [ ] Error pages and logs do not expose secrets, personal data, or detailed internal stack traces.
- [ ] Spam protection and rate limits are in place for public forms where appropriate.
- [ ] Any required accessibility, privacy, or industry compliance review is complete.

## 8. Deployment and operations

- [ ] The production domain, DNS records, and hosting project point to the intended deployment.
- [ ] Required environment variables are present in production and contain production values.
- [ ] For this project, the Formspree form ID is configured and the production contact form has been verified end to end.
- [ ] The deployment uses the correct production URL and integrations, not preview or development settings.
- [ ] A fresh production build has been deployed and reviewed on the live domain.
- [ ] Any required redirects, custom 404 handling, and trailing-slash behavior work on the live domain.
- [ ] A rollback path or previous known-good deployment is available.
- [ ] Monitoring, uptime alerts, error reporting, and form delivery alerts are configured where needed.
- [ ] A backup or recovery plan exists for any content or data the site depends on.
- [ ] The team knows who owns the site and how to update content, respond to leads, and resolve incidents.

## 9. Final launch review

- [ ] Review the homepage and every important conversion path on the live production domain.
- [ ] Submit a real end-to-end contact form entry and confirm it reaches the intended destination.
- [ ] Check the live site in a private/incognito window and while signed out of any relevant services.
- [ ] Confirm analytics and consent behavior with the expected settings.
- [ ] Confirm the production pages intended for search are indexable and private/staging pages are not.
- [ ] Check the final URL in social preview tools or messaging apps.
- [ ] Remove any temporary access restrictions only when launch is approved.
- [ ] Record the launch date, deployment reference, owner, and rollback instructions.
- [ ] After launch, check forms, errors, uptime, analytics, and key pages again.

## Launch decision

- [ ] No unresolved critical issues remain.
- [ ] Any accepted follow-up items have an owner and a due date.
- [ ] The site owner has approved publishing.

## Assessment notes — 23 October 2026

This assessment covers the code in this repository, its production build, and the publicly accessible Portmento homepage. Follow-up SEO setup now defaults to `https://www.portmento.ai`, emits canonical and route-specific sharing metadata, and generates production crawler files. A production-mode Webpack build succeeds. No visible website copy was changed. I did not submit a contact form because that would send a real message through Formspree.

### Resolve before publishing

- **Confirm the intended launch site.** The public [Portmento site](https://www.portmento.ai/) currently presents AI advisory, agent development, and writing content, while this repository builds a different AI enablement and Build by Night events site. Publishing this repository to the same domain would replace the public site. Confirm that this is the intended replacement and identify any live URLs/content that must be carried over.
- **Fix the Blog destination.** The menu links to `/blog`, but this repository has no blog route, so it reaches the not-found page. Add the intended destination or remove/change that menu item before launch.
- **Fix the lint error.** `npm run lint` reports one error in `app/events/page.tsx`: the Portmento logo uses a plain anchor for in-site navigation to `/`. Use the framework link component, then rerun lint.
- **Vercel domain setup remains.** SEO metadata, canonical URLs, `robots.txt`, and the sitemap are now generated in the app using `https://www.portmento.ai` as the default. In Vercel, add `www.portmento.ai`, redirect `portmento.ai` to it, set `NEXT_PUBLIC_SITE_URL=https://www.portmento.ai` for Production, and redeploy. Submit `/sitemap.xml` to search tools after launch if you use them.
- **Confirm contact delivery.** The React form is configured with Formspree ID `maeqrkdg`, and the ID is not a secret. Confirm the Formspree notification recipient and allowed production domain, then submit a real production test and confirm receipt. The form collects a name and email; add/verify an appropriate privacy notice before collection.
- **Review the Events calendar.** The Events page embeds the Luma calendar. A prior local preview showed no upcoming events; confirm that the embed points to the right calendar and that an empty calendar is expected at launch.
- **Provide the privacy information for this version.** No privacy or terms page exists in this repository, while the live homepage links to a privacy page. Confirm whether that policy covers this site's name/email form, the Luma embed, analytics/cookies, data retention, and contact handling; publish the appropriate policy before collecting submissions.
- **Resolve the missing page heading on the not-found view.** The 404 view has a labelled main region but no semantic `<h1>`. Add a meaningful heading or confirm with an accessibility review that the image text is adequately exposed to assistive technology.
- **Review dependency security.** The last dependency installation reported nine high-severity audit findings. Review the current dependency audit and update or document any accepted findings before launch.

### Checked in the project

- The homepage has working in-page anchors for About, Work, Team, and Contact, and the workshop CTA previously noted as empty has been replaced by an About anchor. The Events links point to `/events`.
- The Formspree React integration includes required name/email fields, field/form errors, a submission state, a success message, and a honeypot. Its production delivery and error/slow-network behavior still need a real production check.
- The 404 view offers a home link. The source includes image alternative text, labelled contact fields, keyboard focus styles, and reduced-motion CSS. These source checks do not replace manual keyboard, screen reader, contrast, or zoom review.
- Current app routes in the successful build are `/`, `/events`, and the not-found route, plus generated `/robots.txt` and `/sitemap.xml`. There are no privacy, terms, or blog routes in this repository.
- Page metadata includes canonical URLs and route-specific social metadata. The app generates a sitemap for `/` and `/events`; the `/blog` link remains broken and is intentionally excluded until a real page exists.

### Needs a live-site or owner check

Still unchecked items cover final copy and factual approvals; image/logo permissions; mobile, tablet, desktop, high-zoom and cross-browser layouts; touch, keyboard and focus behavior; contrast; all link destinations; actual form delivery and failure behavior; Luma availability; live URL, DNS, hosting and production environment settings; privacy/cookie/analytics choices; security headers; social preview rendering; indexing; performance and slow-network behavior; monitoring, rollback and recovery; incident and lead ownership; private-window review; and launch approval. The deployment dashboard, Formspree inbox configuration, and hosting controls were not available in this review. Recheck post-launch monitoring items after publishing.

