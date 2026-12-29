# DEPLOY.md — jtumbrage.com

The site is a zero-dependency static build. **All switches live in `site.config.js`.**
Edit it, commit, push to `main` → the GitHub Action (`.github/workflows/pages.yml`)
builds `dist/`, validates the HTML and deploys to GitHub Pages (~1 minute).

- Preview: https://jumbrage.github.io/jtumbrage-site/
- Local: `node scripts/build.js && python3 -m http.server 8080 -d dist` → http://localhost:8080/
  (all links are relative, so it works at a subpath or at a domain root)

---

## 1. Point jtumbrage.com at GitHub Pages (after buying the domain)

1. **Verify the domain with GitHub first** (prevents domain takeover):
   GitHub → your avatar → Settings → Pages → *Add a domain* → `jtumbrage.com`.
   GitHub shows a TXT record like `_github-pages-challenge-jumbrage` → add it at your registrar, then click *Verify*.
2. **DNS records at the registrar** (delete any parking A/CNAME records first):

   | Type  | Host / Name | Value |
   |-------|-------------|-------|
   | A     | `@`   | `185.199.108.153` |
   | A     | `@`   | `185.199.109.153` |
   | A     | `@`   | `185.199.110.153` |
   | A     | `@`   | `185.199.111.153` |
   | AAAA  | `@`   | `2606:50c0:8000::153` |
   | AAAA  | `@`   | `2606:50c0:8001::153` |
   | AAAA  | `@`   | `2606:50c0:8002::153` |
   | AAAA  | `@`   | `2606:50c0:8003::153` |
   | CNAME | `www` | `jumbrage.github.io` |

3. **Tell the site its new address** — in `site.config.js`:
   ```js
   siteUrl: "https://jtumbrage.com",
   customDomain: "jtumbrage.com",   // build writes dist/CNAME
   ```
   Commit + push.
4. **Set the custom domain on the repo** (workflow-based Pages reads it from settings, not the CNAME file):
   ```sh
   gh api repos/jumbrage/jtumbrage-site/pages -X PUT -f cname=jtumbrage.com
   ```
   or repo → Settings → Pages → Custom domain → `jtumbrage.com` → Save.
5. Wait for DNS (minutes to a few hours), then tick **Enforce HTTPS** in Settings → Pages
   (`gh api repos/jumbrage/jtumbrage-site/pages -X PUT -F https_enforced=true`).
6. Check: `curl -sI https://jtumbrage.com | head -1` → `HTTP/2 200`; `https://www.jtumbrage.com` redirects to the apex.

## 2. Turn on the forms (MailerLite)

Until this is done the site shows a calm "Sign-ups open soon" notice — never a broken form.

1. MailerLite (free plan) → **Subscribers → Fields** → create two **text** fields:
   `review_platforms` and `review_link` (the keys must match `forms.mailerlite.arcFields` in the config).
2. **Subscribers → Groups**: create `Newsletter` and `ARC applicants`.
3. **Forms → Embedded forms → Create**:
   - *Newsletter — first chapter*: fields **Email** (required) + **Name**; group `Newsletter`.
     Turn on double opt-in. Set up the welcome automation that delivers the first chapter
     (BookFunnel link or file) — see TODO.md.
   - *Early readers (ARC)*: fields **Name**, **Email**, **review_platforms**, **review_link**
     (add them to the form even if hidden, so MailerLite accepts the values); group `ARC applicants`.
4. For each form open **Overview → HTML code** and find the `<form action=…>` URL:
   ```
   https://assets.mailerlite.com/jsonp/1234567/forms/987654321098765432/subscribe
                                        ^^^^^^^       ^^^^^^^^^^^^^^^^^^
                                        accountId     formId
   ```
5. Paste into `site.config.js`:
   ```js
   forms: {
     provider: "mailerlite",
     mailerlite: {
       accountId: "1234567",
       newsletterFormId: "987654321098765432",
       arcFormId: "123456789012345678",
       ...
   ```
   Commit + push. Then **test each form once with your own email** on the live site and
   confirm the subscriber appears in MailerLite with the platforms field filled.
   (These are public form IDs, not secrets — safe to commit.)

Fallbacks: `provider: "mailto"` + `contactEmail` set → forms open the visitor's email app
addressed to you. `provider: "off"` → notice only. If `mailerlite` is chosen but the IDs are
missing, the build falls back automatically.

Preview the MailerLite form design without touching the config:
`node scripts/build.js --out dist-demo --override tests/forms-demo.override.json`

## 3. Pre-order / retailer links

In `site.config.js`:
```js
retailers: [
  { name: "Amazon", url: "https://www.amazon.com/dp/XXXXXXXXXX" },
  { name: "Bookshop.org", url: "https://bookshop.org/p/books/..." },
  { name: "Apple Books", url: "https://books.apple.com/..." },
],
```
With at least one link, the "Pre-orders open March 2027" placeholder becomes a live
**Pre-order** button and the Book page lists every retailer.

## 4. Other swaps

| What | Where in `site.config.js` |
|---|---|
| Final cover | drop file in `assets/img/` (portrait, ~1600×2400 webp/jpg) → `book.cover.image: "assets/img/cover.webp"`. Then update the OG card: replace the `.book` div in `src/og/og.html` with the cover image and run `bash scripts/make_og.sh`. |
| Praise / blurbs | `praise: [{ quote, source }]` — real, permissioned quotes only. Section stays hidden while empty. |
| Page count, imprint, ISBNs | `book.pageCount`, `book.imprint`, `book.isbn.*` (ISBN also flows into the schema.org JSON-LD). |
| Contact / press email | `contactEmail`, `pressEmail` |
| Social links | `social: [{ name, url }]` (footer + JSON-LD `sameAs`) |
| "How this book was made" note | `showProcessNote: true` (text in `processNote`) — Jake to approve first. |
| Analytics | `analyticsSnippet` (privacy-friendly only) **and** edit the "No tracking" section of the privacy page in `src/pages.js`. |

## 5. Maintenance scripts

- `node scripts/build.js` — build to `dist/`
- `npx --yes html-validate@9 "dist/**/*.html"` — validate
- `python3 scripts/screens.py` — desktop (1440) + mobile (390) screenshots → `docs/screens/`
- `bash scripts/make_og.sh` — re-render `assets/img/og.jpg` + favicons via headless Chrome
- `python3 scripts/make_images.py` — regenerate linen webp textures from the cover concept art
- `bash scripts/fetch_fonts.sh` — re-download self-hosted fonts
- `python3 scripts/contrast.py` — palette contrast check
