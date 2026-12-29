/*
 * site.config.js — the ONE file Jake/Hermes edits to change what the site shows.
 * After editing, run `node scripts/build.js` (or just push to main: the GitHub
 * Action rebuilds and redeploys automatically).
 *
 * Every placeholder below is safe: empty values never produce a broken form,
 * a dead button or an invented fact. See DEPLOY.md for step-by-step instructions.
 */
const SITE = {
  // ── Site ────────────────────────────────────────────────────────────────
  // Canonical origin used for <link rel=canonical>, Open Graph, sitemap.
  // Preview: "https://jumbrage.github.io/jtumbrage-site"
  // After the domain is live: "https://jtumbrage.com"  (no trailing slash)
  siteUrl: "https://jumbrage.github.io/jtumbrage-site",
  // Custom domain for GitHub Pages. Leave "" until jtumbrage.com is bought and
  // DNS is pointed (DEPLOY.md §1). When set, the build writes dist/CNAME.
  customDomain: "",
  author: "J. T. Umbrage",
  // TODO(Jake): set once the author inbox exists (e.g. hello@jtumbrage.com).
  // Empty = contact lines read "coming soon" and no mailto links are shown.
  contactEmail: "",
  pressEmail: "",

  // ── Book ────────────────────────────────────────────────────────────────
  book: {
    title: "The Second Cloth",
    subtitle: "A novel",
    hook: "A child born from two-thousand-year-old blood. A world that cannot agree on what he is.",
    launchDate: "2027-04-13",           // ISO, used in JSON-LD
    launchDateDisplay: "April 13, 2027",
    preorderOpens: "March 2027",        // shown on the disabled Pre-order button
    genre: "Literary / book-club fiction with a speculative premise",
    wordCount: "~114,500 words",
    pageCount: "",                       // TODO(Jake): fill after interior layout, e.g. "396 pages"
    imprint: "",                         // TODO(Jake): imprint name once registered
    isbn: { ebook: "", paperback: "", hardcover: "", audiobook: "" }, // TODO(Jake): after Bowker block
    formats: "Ebook, paperback and audiobook (planned)",

    // COVER: leave image empty to show the typographic book mock (title set in
    // type over linen). When the final cover exists, drop it into assets/img/
    // (portrait ~1600x2400, webp or jpg) and set the path here, e.g.
    //   image: "assets/img/cover.webp"
    cover: {
      image: "",
      alt: "Cover of The Second Cloth by J. T. Umbrage",
    },
  },

  // ── Retailers / Pre-order ──────────────────────────────────────────────
  // Empty list = Pre-order button shows "Pre-orders open March 2027" (disabled).
  // Add real links when pre-orders go live, e.g.
  //   { name: "Amazon", url: "https://www.amazon.com/dp/XXXXXXXX" },
  //   { name: "Bookshop.org", url: "https://bookshop.org/..." },
  retailers: [],

  // ── Praise ─────────────────────────────────────────────────────────────
  // Real blurbs ONLY (with permission). Empty = the praise section is hidden.
  //   { quote: "…", source: "Name, Publication or Book" },
  praise: [],

  // ── Forms ──────────────────────────────────────────────────────────────
  // provider:
  //   "mailerlite" — real signups (needs accountId + the form's id below)
  //   "mailto"     — opens the visitor's email app addressed to contactEmail
  //   "off"        — tasteful "opens soon" notice instead of a form (default)
  // If "mailerlite" is set but ids are missing, the site falls back to
  // "mailto" (if contactEmail is set) or "off". It never renders a dead form.
  //
  // WHERE TO FIND THE MAILERLITE IDS (see DEPLOY.md §2):
  //   MailerLite → Forms → Embedded forms → your form → Overview → "HTML code".
  //   In the HTML, the form action looks like:
  //   https://assets.mailerlite.com/jsonp/1234567/forms/987654321098765432/subscribe
  //                                          ^accountId     ^formId
  forms: {
    provider: "off",
    mailerlite: {
      accountId: "",          // ← paste e.g. "1234567"
      newsletterFormId: "",   // ← paste the newsletter ("first chapter") form id
      arcFormId: "",          // ← paste the Early readers (ARC) form id
      // ARC form custom field keys (create these in MailerLite → Subscribers → Fields)
      arcFields: {
        reviewPlatforms: "review_platforms", // text field
        reviewLink: "review_link",           // text field (profile URL / handle)
      },
    },
  },

  // ── About page: optional process note ─────────────────────────────────
  // TODO(Jake): approve before switching on. Stays hidden while false.
  showProcessNote: false,
  processNote:
    "The Second Cloth was written by the author and developed and edited with AI assistance. The cover art was AI-generated; the typography was set by hand.",

  // ── Social ─────────────────────────────────────────────────────────────
  // TODO(Jake): add only once the accounts exist, e.g.
  //   { name: "TikTok", url: "https://www.tiktok.com/@jtumbrage" },
  social: [],

  // ── Analytics ──────────────────────────────────────────────────────────
  // None by default. To add a privacy-friendly tool later (Plausible, Fathom,
  // GoatCounter), paste its <script> tag string here AND update privacy.
  analyticsSnippet: "",
};

if (typeof module !== "undefined") module.exports = SITE;
