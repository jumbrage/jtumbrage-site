#!/usr/bin/env node
/*
 * Static site builder — zero dependencies.
 *   node scripts/build.js                 → builds ./dist from site.config.js + src/pages.js
 *   node scripts/build.js --out X --override some.json
 *       (deep-merges a JSON override onto the config; used for test builds,
 *        e.g. previewing the MailerLite form state without editing the config)
 *
 * Paths: every page uses RELATIVE links (../assets/...), so the same build works at
 * https://jumbrage.github.io/jtumbrage-site/ and at https://jtumbrage.com/.
 * The 404 page is served from arbitrary depths, so it uses absolute paths derived
 * from siteUrl's pathname instead.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const argVal = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const OUT = path.resolve(ROOT, argVal("--out") || "dist");

delete require.cache[require.resolve(path.join(ROOT, "site.config.js"))];
let SITE = require(path.join(ROOT, "site.config.js"));
const override = argVal("--override");
if (override) SITE = deepMerge(structuredClone(SITE), JSON.parse(fs.readFileSync(override, "utf8")));

function deepMerge(a, b) {
  for (const [k, v] of Object.entries(b)) {
    if (v && typeof v === "object" && !Array.isArray(v) && a[k] && typeof a[k] === "object") deepMerge(a[k], v);
    else a[k] = v;
  }
  return a;
}

// ── helpers ─────────────────────────────────────────────────────────────
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const siteUrl = SITE.siteUrl.replace(/\/$/, "");
const basePath = new URL(siteUrl + "/").pathname; // "/jtumbrage-site/" or "/"

function resolveFormProvider() {
  const f = SITE.forms || {};
  const ml = f.mailerlite || {};
  if (f.provider === "mailerlite" && ml.accountId) return "mailerlite";
  if ((f.provider === "mailerlite" || f.provider === "mailto") && SITE.contactEmail) return "mailto";
  return "off";
}
const FORM_PROVIDER = resolveFormProvider();

const H = {
  esc,
  SITE,
  FORM_PROVIDER,
  siteUrl,
  /** Book mock or real cover. */
  cover(prefix, { eager = false, cls = "" } = {}) {
    const c = SITE.book.cover || {};
    if (c.image) {
      return `<figure class="cover ${cls}"><img src="${prefix}${esc(c.image)}" alt="${esc(c.alt)}" width="1600" height="2400" ${
        eager ? 'fetchpriority="high"' : 'loading="lazy"'
      } decoding="async"></figure>`;
    }
    return `<figure class="cover cover--mock ${cls}" role="img" aria-label="${esc(SITE.book.title)} by ${esc(SITE.author)}">
      <div class="mock" aria-hidden="true">
        <span class="mock__the">the</span>
        <span class="mock__title">Second<br>Cloth</span>
        <span class="mock__rule"></span>
        
        <span class="mock__author">J. T. Umbrage</span>
      </div>
    </figure>`;
  },
  preorder(prefix, cls = "btn btn--ghost") {
    if (SITE.retailers && SITE.retailers.length) {
      return `<a class="${cls}" href="${prefix}book/#buy">Pre-order</a>`;
    }
    return `<span class="${cls} is-disabled">Pre-orders open ${esc(SITE.book.preorderOpens)}</span>`;
  },
  contact(kind = "contactEmail", fallback = "Coming soon") {
    const e = SITE[kind] || SITE.contactEmail;
    return e ? `<a href="mailto:${esc(e)}">${esc(e)}</a>` : `<span class="muted">${esc(fallback)}</span>`;
  },
  /** Newsletter signup. variant: "band" | "page" */
  newsletterForm(id = "nl") {
    const ml = SITE.forms.mailerlite;
    if (FORM_PROVIDER === "off" || (FORM_PROVIDER === "mailerlite" && !ml.newsletterFormId)) {
      return `<div class="signup-off" role="status">
        <p><strong>Sign-ups open soon.</strong> Subscribers will get the first chapter of <cite>The Second Cloth</cite> free, ahead of publication on ${esc(SITE.book.launchDateDisplay)}.</p>
      </div>`;
    }
    const action =
      FORM_PROVIDER === "mailerlite"
        ? `https://assets.mailerlite.com/jsonp/${esc(ml.accountId)}/forms/${esc(ml.newsletterFormId)}/subscribe`
        : `mailto:${esc(SITE.contactEmail)}?subject=${encodeURIComponent("Newsletter: send me the first chapter")}`;
    return `<form class="signup" action="${action}" method="post" data-provider="${FORM_PROVIDER}" data-kind="newsletter"${
      FORM_PROVIDER === "mailto" ? ' enctype="text/plain"' : ""
    }>
      <div class="field">
        <label for="${id}-name">First name <span class="opt">(optional)</span></label>
        <input id="${id}-name" name="fields[name]" type="text" autocomplete="given-name">
      </div>
      <div class="field">
        <label for="${id}-email">Email</label>
        <input id="${id}-email" name="fields[email]" type="email" autocomplete="email" required>
      </div>
      <input type="hidden" name="ml-submit" value="1">
      <input type="hidden" name="anticsrf" value="true">
      <button class="btn btn--primary" type="submit">Get the first chapter</button>
      <p class="fineprint">One or two letters a month. Unsubscribe any time. <a href="{{PREFIX}}privacy/">Privacy</a>.</p>
      <p class="form-status" role="status" aria-live="polite"></p>
    </form>`;
  },
  arcForm() {
    const ml = SITE.forms.mailerlite;
    if (FORM_PROVIDER === "off" || (FORM_PROVIDER === "mailerlite" && !ml.arcFormId)) {
      return `<div class="signup-off" role="status">
        <p><strong>Early-reader applications open soon.</strong> Check back here, or join the newsletter to hear the moment they do.</p>
        <p><a class="btn btn--primary" href="{{PREFIX}}newsletter/">Join the newsletter</a></p>
      </div>`;
    }
    const action =
      FORM_PROVIDER === "mailerlite"
        ? `https://assets.mailerlite.com/jsonp/${esc(ml.accountId)}/forms/${esc(ml.arcFormId)}/subscribe`
        : `mailto:${esc(SITE.contactEmail)}?subject=${encodeURIComponent("Early reader (ARC) application")}`;
    const pf = ml.arcFields.reviewPlatforms;
    const lf = ml.arcFields.reviewLink;
    const platforms = ["Goodreads", "Amazon", "BookTok", "Bookstagram", "Blog", "Other"];
    return `<form class="signup signup--arc" action="${action}" method="post" data-provider="${FORM_PROVIDER}" data-kind="arc"${
      FORM_PROVIDER === "mailto" ? ' enctype="text/plain"' : ""
    }>
      <div class="field">
        <label for="arc-name">Name</label>
        <input id="arc-name" name="fields[name]" type="text" autocomplete="name" required>
      </div>
      <div class="field">
        <label for="arc-email">Email</label>
        <input id="arc-email" name="fields[email]" type="email" autocomplete="email" required>
      </div>
      <fieldset class="field field--checks">
        <legend>Where do you post reviews?</legend>
        ${platforms
          .map(
            (p, i) =>
              `<label class="check"><input type="checkbox" name="platform[]" value="${p}" data-collect="fields[${esc(pf)}]"${
                i === 0 ? "" : ""
              }> ${p}</label>`
          )
          .join("\n        ")}
        <input type="hidden" name="fields[${esc(pf)}]" value="">
      </fieldset>
      <div class="field">
        <label for="arc-link">Link to your profile or blog <span class="opt">(optional)</span></label>
        <input id="arc-link" name="fields[${esc(lf)}]" type="text" inputmode="url" autocomplete="url" placeholder="e.g. goodreads.com/yourname">
      </div>
      <label class="check check--ack"><input type="checkbox" name="honest" required> <span>I understand that an early copy comes with a request for an <strong>honest</strong> review — positive, negative or in between — and that I&rsquo;ll note I received a free copy.</span></label>
      <input type="hidden" name="ml-submit" value="1">
      <input type="hidden" name="anticsrf" value="true">
      <button class="btn btn--primary" type="submit">Apply for an early copy</button>
      <p class="fineprint">We&rsquo;ll use your email only for the early-reader program. <a href="{{PREFIX}}privacy/">Privacy</a>.</p>
      <p class="form-status" role="status" aria-live="polite"></p>
    </form>`;
  },
};

// ── layout ──────────────────────────────────────────────────────────────
const NAV = [
  ["", "Home"],
  ["book/", "The Book"],
  ["early-readers/", "Early Readers"],
  ["about/", "About"],
  ["newsletter/", "Newsletter"],
  ["press/", "Press"],
];

function jsonLd(kind) {
  const person = {
    "@type": "Person",
    "@id": `${siteUrl}/about/#author`,
    name: SITE.author,
    url: `${siteUrl}/about/`,
  };
  const book = {
    "@type": "Book",
    "@id": `${siteUrl}/book/#book`,
    name: SITE.book.title,
    author: { "@id": person["@id"] },
    url: `${siteUrl}/book/`,
    datePublished: SITE.book.launchDate,
    genre: ["Literary fiction", "Speculative fiction"],
    inLanguage: "en",
    description:
      "Scientists reconstruct a child from the blood on the Shroud of Turin — and the world tears itself apart deciding whether he is God, a fraud, or a coincidence it can't stop sharing.",
    image: SITE.book.cover.image ? `${siteUrl}/${SITE.book.cover.image}` : `${siteUrl}/assets/img/og.jpg`,
  };
  const isbns = Object.values(SITE.book.isbn || {}).filter(Boolean);
  if (isbns.length) book.isbn = isbns[0];
  if (SITE.book.pageCount) book.numberOfPages = parseInt(SITE.book.pageCount, 10) || undefined;
  if (SITE.social?.length) person.sameAs = SITE.social.map((s) => s.url);
  const graph = kind === "about" ? [person] : kind === "none" ? [] : [book, person];
  if (!graph.length) return "";
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>`;
}

function layout(page, body) {
  const depth = page.path ? page.path.split("/").filter(Boolean).length : 0;
  const prefix = page.absolute ? basePath : depth ? "../".repeat(depth) : "./";
  const title = page.path ? `${page.title} — ${SITE.book.title} · ${SITE.author}` : `${SITE.book.title} — a novel by ${SITE.author}`;
  const canonical = `${siteUrl}/${page.path}`;
  const ogImage = `${siteUrl}/assets/img/og.jpg`;
  const nav = NAV.map(
    ([p, label]) =>
      `<li><a href="${prefix}${p}"${p === page.path ? ' aria-current="page"' : ""}>${label}</a></li>`
  ).join("");
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
<meta name="theme-color" content="#f3eee5">
<meta property="og:type" content="${page.ogType || "website"}">
<meta property="og:site_name" content="${esc(SITE.author)}">
<meta property="og:title" content="${esc(page.ogTitle || title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="The Second Cloth — a novel by J. T. Umbrage. April 13, 2027.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(page.ogTitle || title)}">
<meta name="twitter:description" content="${esc(page.description)}">
<meta name="twitter:image" content="${ogImage}">
<link rel="icon" href="${prefix}favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="${prefix}assets/img/apple-touch-icon.png">
<link rel="preload" href="${prefix}assets/fonts/cormorant-garamond-normal-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${prefix}assets/css/fonts.css">
<link rel="stylesheet" href="${prefix}assets/css/site.css">
${jsonLd(page.ld || "none")}
<!-- Analytics: none by default (privacy-first). To add one, set analyticsSnippet in site.config.js and update /privacy/. -->
${SITE.analyticsSnippet || ""}
</head>
<body class="page-${page.slug}">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap site-header__inner">
    <a class="wordmark" href="${prefix}">J. T. Umbrage</a>
    <nav aria-label="Main"><ul class="nav">${nav}</ul></nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap site-footer__inner">
    <div>
      <p class="footer-title"><cite>${esc(SITE.book.title)}</cite></p>
      <p class="muted">A novel by ${esc(SITE.author)} · ${esc(SITE.book.launchDateDisplay)}</p>
    </div>
    <ul class="footer-links">
      <li><a href="${prefix}newsletter/">Newsletter</a></li>
      <li><a href="${prefix}early-readers/">Early readers</a></li>
      <li><a href="${prefix}press/">Press kit</a></li>
      <li><a href="${prefix}privacy/">Privacy</a></li>
      ${(SITE.social || []).map((s) => `<li><a href="${esc(s.url)}" rel="me">${esc(s.name)}</a></li>`).join("")}
    </ul>
    <p class="fineprint">&copy; ${new Date().getFullYear()} ${esc(SITE.author)}. All rights reserved.</p>
  </div>
</footer>
<script src="${prefix}assets/js/site.js" defer></script>
</body>
</html>
`;
  return html.replaceAll("{{PREFIX}}", prefix);
}

// ── build ───────────────────────────────────────────────────────────────
function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (e.name.startsWith(".")) continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
copyDir(path.join(ROOT, "assets"), path.join(OUT, "assets"));
for (const f of ["favicon.ico"]) if (fs.existsSync(path.join(ROOT, "assets/img", f))) fs.copyFileSync(path.join(ROOT, "assets/img", f), path.join(OUT, f));

const pages = require(path.join(ROOT, "src/pages.js"))(H);
for (const page of pages) {
  const prefixFor = page.absolute ? basePath : page.path ? "../".repeat(page.path.split("/").filter(Boolean).length) : "./";
  const body = page.body(prefixFor);
  const html = layout(page, body);
  const file = page.file || path.join(page.path, "index.html");
  fs.mkdirSync(path.dirname(path.join(OUT, file)), { recursive: true });
  fs.writeFileSync(path.join(OUT, file), html);
}

// sitemap + robots + misc
const today = new Date().toISOString().slice(0, 10);
const sm = pages
  .filter((p) => !p.noindex)
  .map((p) => `  <url><loc>${siteUrl}/${p.path}</loc><lastmod>${today}</lastmod></url>`)
  .join("\n");
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sm}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
if (SITE.customDomain) fs.writeFileSync(path.join(OUT, "CNAME"), SITE.customDomain.trim() + "\n");

console.log(`Built ${pages.length} pages → ${path.relative(ROOT, OUT)}/  (forms: ${FORM_PROVIDER}, cover: ${SITE.book.cover.image || "typographic mock"}, base: ${basePath})`);
