# jtumbrage-site

Author website for **J. T. Umbrage** — *The Second Cloth* (April 13, 2027).

- Plain HTML/CSS + ~100 lines of JS, built by a zero-dependency Node script.
- One config file: [`site.config.js`](site.config.js) (cover, forms, retailers, praise, contact).
- Deploys to GitHub Pages via Actions on every push to `main`.
- Preview: https://jumbrage.github.io/jtumbrage-site/

See **[DEPLOY.md](DEPLOY.md)** (domain, MailerLite, retailer links) and **[TODO.md](TODO.md)** (what Jake still needs to supply).

```
site.config.js        ← edit this
src/pages.js          page content
scripts/build.js      layout, SEO/OG/JSON-LD, forms, sitemap → dist/
assets/               css, js, self-hosted fonts, linen textures, og image, icons
src/og/               HTML sources for the OG card + favicon (rendered by headless Chrome)
docs/screens/         desktop + mobile screenshots
```

Content rules: no images of Jesus or the Shroud face; nothing past the jacket copy; in-world text is labelled "From the novel"; no invented blurbs or biography. Linen texture derived from AI-generated cover concept art (`Cover Concepts/01-thread.png`); no figures.
