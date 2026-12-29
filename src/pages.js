/*
 * Page content. All book copy comes from the author's source docs
 * ("Marketing - Jacket Copy & Descriptions.md", launch/self-pub plans).
 * Rules: no spoilers past the jacket copy; nothing invented about the author;
 * in-world text labelled "From the novel"; no invented praise.
 * TODO(Jake) markers are HTML comments — they never render on the page.
 */
module.exports = (H) => {
  const { esc, SITE } = H;
  const B = SITE.book;

  const jacket = `
    <p>In a sealed room beneath a cathedral in Turin, a scientist lifts three microscopic samples from the most famous cloth in the world. Months later, a surrogate mother in Geneva gives birth to a boy reconstructed from ancient blood.</p>
    <p class="jacket__beat">They name him Emmanuel.</p>
    <p>Across the globe, twelve strangers — a fisherman, a preacher, a nurse, an atheist neuroscientist — survive things that should have killed them, each in the moment the child reaches a new milestone. The world takes notice. Then the world takes sides. Is he the return of Christ, or a clone, a coincidence, a delusion the internet has agreed to believe? Believers gather. Skeptics arm themselves with data. A tech founder embeds among the faithful, certain that not-knowing is a problem to be solved.</p>
    <p>Only his mother refuses the question. To Maria, he is not a miracle or a fraud. He is her son.</p>
    <p class="jacket__close"><cite>The Second Cloth</cite> never tells you what to believe. It asks whether you can bear not to know.</p>`;

  const shortDesc =
    "Scientists reconstruct a child from the blood on the Shroud of Turin — and the world tears itself apart deciding whether he is God, a fraud, or a coincidence it can't stop sharing. As believers, skeptics, governments, and a billionaire converge on one small boy, only his mother refuses to ask what he is. A novel about faith, proof, and the cost of certainty.";

  const logline =
    "The Shroud of Turin is cloned into a living child, and a polarized world would rather destroy the mystery than let it stand.";

  const fromNovel = `
    <figure class="excerpt">
      <blockquote><p>You don&rsquo;t decide to open the app. Your thumb does it.</p></blockquote>
      <figcaption>From the novel</figcaption>
    </figure>`;

  const nlBand = (prefix) => `
  <section class="band band--linen" aria-labelledby="nl-band-h">
    <div class="wrap band__inner">
      <div class="band__copy">
        <p class="eyebrow">The newsletter</p>
        <h2 id="nl-band-h">Get the first chapter</h2>
        <p>Meet Emmanuel before publication day. Subscribers receive the opening chapter free, then one or two letters a month on the book, the real history of the Shroud, and the questions it refuses to settle.</p>
      </div>
      <div class="band__form">${H.newsletterForm("nl-band")}</div>
    </div>
  </section>`;

  const praise = () =>
    SITE.praise && SITE.praise.length
      ? `<section class="section praise" aria-labelledby="praise-h">
          <div class="wrap narrow">
            <h2 id="praise-h" class="eyebrow">Praise</h2>
            ${SITE.praise
              .map((p) => `<figure class="praise__item"><blockquote><p>${esc(p.quote)}</p></blockquote><figcaption>${esc(p.source)}</figcaption></figure>`)
              .join("")}
          </div>
        </section>`
      : `<!-- Praise section hidden: add real, permissioned blurbs to SITE.praise in site.config.js. Never invent blurbs. -->`;

  const retailers = () =>
    SITE.retailers && SITE.retailers.length
      ? `<ul class="retailers">${SITE.retailers.map((r) => `<li><a class="btn btn--ghost" href="${esc(r.url)}">${esc(r.name)}</a></li>`).join("")}</ul>`
      : `<p>${H.preorder("", "btn btn--ghost")}</p>
         <p class="muted small">Links to retailers will appear here when pre-orders open.</p>`;

  const metaRows = () => {
    const tbd = '<span class="muted">TBD</span>';
    const isbn = B.isbn || {};
    const rows = [
      ["Title", `<cite>${esc(B.title)}</cite>`],
      ["Author", esc(SITE.author)],
      ["Publication date", esc(B.launchDateDisplay)],
      ["Genre", esc(B.genre)],
      ["Length", esc(B.wordCount)],
      ["Pages", B.pageCount ? esc(B.pageCount) : tbd],
      ["Formats", esc(B.formats)],
      ["Publisher", B.imprint ? esc(B.imprint) : tbd],
      ["ISBN (ebook)", isbn.ebook ? esc(isbn.ebook) : tbd],
      ["ISBN (paperback)", isbn.paperback ? esc(isbn.paperback) : tbd],
      ["Press contact", H.contact("pressEmail", "TBD")],
    ];
    return `<dl class="meta">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
  };

  return [
    // ── HOME ────────────────────────────────────────────────────────────
    {
      slug: "home",
      path: "",
      title: "Home",
      ld: "book",
      description: `${B.hook} The Second Cloth, a novel by J. T. Umbrage — ${B.launchDateDisplay}.`,
      body: (prefix) => `
  <section class="hero">
    <div class="wrap hero__inner">
      <div class="hero__copy">
        <p class="eyebrow">A novel · ${esc(B.launchDateDisplay)}</p>
        <h1 class="hero__title"><span class="hero__the">The</span> Second Cloth</h1>
        <p class="hero__hook">${esc(B.hook)}</p>
        <div class="actions">
          <a class="btn btn--primary" href="${prefix}newsletter/">Get the first chapter</a>
          ${H.preorder(prefix)}
        </div>
      </div>
      <div class="hero__book">${H.cover(prefix, { eager: true })}</div>
    </div>
  </section>

  <section class="section opening" aria-labelledby="opening-h">
    <div class="wrap narrow">
      <h2 id="opening-h" class="visually-hidden">About the book</h2>
      <p class="lede">In a sealed room beneath a cathedral in Turin, a scientist lifts three microscopic samples from the most famous cloth in the world. Months later, a surrogate mother in Geneva gives birth to a boy reconstructed from ancient blood.</p>
      <p class="jacket__beat">They name him Emmanuel.</p>
      <p class="center"><a class="link-arrow" href="${prefix}book/">Read more about the book</a></p>
    </div>
  </section>

  <section class="section section--rule">
    <div class="wrap narrow">${fromNovel}</div>
  </section>

  ${nlBand(prefix)}

  <section class="section">
    <div class="wrap trio">
      <div>
        <h2 class="h3">For book clubs</h2>
        <p>A novel built for argument. Faith and proof, motherhood, the internet&rsquo;s appetite for certainty — and no side taken.</p>
        <a class="link-arrow" href="${prefix}book/#book-clubs">Questions to start with</a>
      </div>
      <div>
        <h2 class="h3">Early readers</h2>
        <p>Review on Goodreads, Amazon, BookTok or a blog? Apply for an advance copy in exchange for an honest review.</p>
        <a class="link-arrow" href="${prefix}early-readers/">Apply for an early copy</a>
      </div>
      <div>
        <h2 class="h3">Press</h2>
        <p>Descriptions, book details and images for reviewers, booksellers and press.</p>
        <a class="link-arrow" href="${prefix}press/">Open the press kit</a>
      </div>
    </div>
  </section>`,
    },

    // ── THE BOOK ────────────────────────────────────────────────────────
    {
      slug: "book",
      path: "book/",
      title: "The Book",
      ld: "book",
      ogType: "book",
      description: shortDesc,
      body: (prefix) => `
  <section class="page-head">
    <div class="wrap book-head">
      <div class="book-head__cover">${H.cover(prefix, { eager: true })}</div>
      <div class="book-head__copy">
        <p class="eyebrow">A novel · ${esc(B.launchDateDisplay)}</p>
        <h1><cite>${esc(B.title)}</cite></h1>
        <p class="hero__hook">${esc(B.hook)}</p>
        <div class="jacket">${jacket}</div>
        <div class="actions">
          <a class="btn btn--primary" href="${prefix}newsletter/">Get the first chapter</a>
          ${H.preorder(prefix)}
        </div>
      </div>
    </div>
  </section>

  ${praise()}

  <section class="section section--rule" aria-labelledby="themes-h">
    <div class="wrap">
      <h2 id="themes-h" class="section-title">What it&rsquo;s about, underneath</h2>
      <ul class="themes">
        <li><h3>Faith and proof</h3><p>What would evidence even mean here — and who would accept it?</p></li>
        <li><h3>Misinformation</h3><p>A world that shares first and decides later, and a child at the center of the feed.</p></li>
        <li><h3>Motherhood</h3><p>One woman who refuses the question everyone else is asking.</p></li>
        <li><h3>Bioethics</h3><p>Cloning, consent, and what we owe a person made from a relic.</p></li>
        <li><h3>Polarization</h3><p>Believers and skeptics, each certain, each arming themselves.</p></li>
      </ul>
    </div>
  </section>

  <section class="section section--tint" id="book-clubs" aria-labelledby="clubs-h">
    <div class="wrap narrow">
      <p class="eyebrow">For book clubs</p>
      <h2 id="clubs-h" class="section-title">A novel that never picks a side</h2>
      <p>The book doesn&rsquo;t tell you what Emmanuel is, which is the point. Groups tend to split — and stay split. Two questions to start with:</p>
      <ol class="questions">
        <li>Would you raise him?</li>
        <li>If his DNA matched the Shroud, would that prove anything?</li>
      </ol>
      <!-- TODO(Jake): add a downloadable reading-group guide (spoiler-free questions) before launch, then link it here. -->
    </div>
  </section>

  <section class="section section--rule">
    <div class="wrap narrow">${fromNovel}</div>
  </section>

  <section class="section" id="buy" aria-labelledby="buy-h">
    <div class="wrap narrow">
      <h2 id="buy-h" class="section-title">Pre-order</h2>
      <p><cite>The Second Cloth</cite> publishes ${esc(B.launchDateDisplay)} in ${esc(B.formats.toLowerCase())}.</p>
      ${retailers()}
    </div>
  </section>

  ${nlBand(prefix)}`,
    },

    // ── EARLY READERS ───────────────────────────────────────────────────
    {
      slug: "early-readers",
      path: "early-readers/",
      title: "Early Readers",
      description: "Apply for an advance reader copy (ARC) of The Second Cloth by J. T. Umbrage in exchange for an honest review on Goodreads, Amazon, BookTok or your blog.",
      body: (prefix) => `
  <section class="page-head">
    <div class="wrap"><div class="narrow">
      <p class="eyebrow">Advance reader copies</p>
      <h1>Read it before April 13</h1>
      <p class="lede">A small number of early copies of <cite>The Second Cloth</cite> will go to readers who review — on Goodreads, Amazon, BookTok, Bookstagram or a blog.</p>
    </div></div>
  </section>
  <section class="section section--flush">
    <div class="wrap two-col">
      <div class="prose">
        <h2 class="h3">How it works</h2>
        <ul class="ticks">
          <li>Early copies are digital (ebook), sent by a private download link.</li>
          <li>They&rsquo;re expected to go out in late February 2027, ahead of publication on ${esc(B.launchDateDisplay)}.</li>
          <li>In return, please post an honest review around launch week wherever you usually review.</li>
        </ul>
        <h2 class="h3">An honest review means honest</h2>
        <p>A free copy never obliges a positive review. Love it, hate it, argue with it — the book is about people who can&rsquo;t agree, and reviews can disagree too. Most retailers ask reviewers to mention that they received a free copy; please do.</p>
        <p class="muted small">Applying doesn&rsquo;t guarantee a copy. If you&rsquo;re selected, you&rsquo;ll get an email with the download link and the dates.</p>
      </div>
      <div class="form-card">
        <h2 class="h3">Apply for an early copy</h2>
        ${H.arcForm()}
      </div>
    </div>
  </section>`,
    },

    // ── ABOUT ───────────────────────────────────────────────────────────
    {
      slug: "about",
      path: "about/",
      title: "About J. T. Umbrage",
      ld: "about",
      ogType: "profile",
      description: "About J. T. Umbrage, author of The Second Cloth — a novel about faith, proof and the cost of certainty.",
      body: (prefix) => `
  <section class="page-head">
    <div class="wrap narrow">
      <p class="eyebrow">The author</p>
      <h1>J. T. Umbrage</h1>
    </div>
  </section>
  <section class="section section--flush">
    <div class="wrap narrow prose">
      <p class="lede">J. T. Umbrage writes fiction about belief and evidence — and about what people do when the two won&rsquo;t line up. <cite>The Second Cloth</cite> is the author&rsquo;s first novel.</p>
      <!-- TODO(Jake): add 1–3 true facts if you want them public (e.g. where you live, background, what you read). Nothing here is invented; leave this out entirely if you prefer to stay fully anonymous. -->
      <p>There is no author photo here, by choice. The book is the thing. The newsletter is where the ideas behind it live: the real history and science of the Shroud of Turin, the debate between believers and skeptics, and passages from the novel.</p>
      <!-- TODO(Jake): decide whether to say publicly that "J. T. Umbrage" is a pen name. -->
      ${
        SITE.showProcessNote
          ? `<aside class="process-note" aria-labelledby="process-h"><h2 id="process-h" class="h3">How this book was made</h2><p>${esc(SITE.processNote)}</p></aside>`
          : `<!-- TODO(Jake): APPROVE OR DELETE — optional "How this book was made" note.
               Hidden until showProcessNote: true in site.config.js. Draft text:
               "${esc(SITE.processNote)}" -->`
      }
      <h2 class="h3">Contact</h2>
      <p>${H.contact("contactEmail", "An author email address is coming soon.")}</p>
      <p><a class="link-arrow" href="${prefix}newsletter/">Join the newsletter</a></p>
    </div>
  </section>`,
    },

    // ── NEWSLETTER ──────────────────────────────────────────────────────
    {
      slug: "newsletter",
      path: "newsletter/",
      title: "Newsletter",
      description: "Get the first chapter of The Second Cloth free. Join J. T. Umbrage's newsletter: one or two letters a month on the book, the Shroud of Turin, and the questions it won't settle.",
      body: (prefix) => `
  <section class="page-head">
    <div class="wrap"><div class="narrow">
      <p class="eyebrow">The newsletter</p>
      <h1>Get the first chapter</h1>
      <p class="lede">Meet Emmanuel before ${esc(B.launchDateDisplay)}. Subscribe and the opening chapter of <cite>The Second Cloth</cite> is yours, free.</p>
      <!-- TODO(Jake/Hermes): set up the lead magnet (first chapter PDF/EPUB via BookFunnel or a MailerLite automation) before switching forms on. -->
    </div></div>
  </section>
  <section class="section section--flush">
    <div class="wrap two-col">
      <div class="form-card">${H.newsletterForm("nl-page")}</div>
      <div class="prose">
        <h2 class="h3">What you&rsquo;ll get</h2>
        <ul class="ticks">
          <li>The first chapter, free, when you sign up.</li>
          <li>One or two letters a month — never more.</li>
          <li>The real history and science of the Shroud of Turin: the 1532 fire, the 1898 photograph, the 1988 carbon dating.</li>
          <li>The believer-and-skeptic debate, with a question at the end of every letter.</li>
          <li>Early-reader openings and the publication-day note.</li>
        </ul>
        <p class="muted small">Unsubscribe from any email with one click. See the <a href="${prefix}privacy/">privacy policy</a>.</p>
      </div>
    </div>
  </section>`,
    },

    // ── PRESS ───────────────────────────────────────────────────────────
    {
      slug: "press",
      path: "press/",
      title: "Press Kit",
      description: "Press kit for The Second Cloth by J. T. Umbrage: pitch, short and long descriptions, book details and images.",
      body: (prefix) => `
  <section class="page-head">
    <div class="wrap narrow">
      <p class="eyebrow">For press, reviewers &amp; booksellers</p>
      <h1>Press kit</h1>
    </div>
  </section>
  <section class="section section--flush">
    <div class="wrap narrow prose">
      <h2 class="h3">The pitch</h2>
      <p class="lede"><cite>The Second Cloth</cite> is a literary, book-club novel with a speculative premise and a thriller&rsquo;s momentum: ${esc(logline.charAt(0).toLowerCase() + logline.slice(1))} It is a story about faith, proof, misinformation and motherhood that never tells readers what to believe. Publishing ${esc(B.launchDateDisplay)}.</p>

      <h2 class="h3">Tagline</h2>
      <p><em>${esc(B.hook)}</em></p>

      <h2 class="h3">Short description <span class="muted small">(~60 words)</span></h2>
      <p>${esc(shortDesc)}</p>

      <h2 class="h3">Long description <span class="muted small">(~160 words)</span></h2>
      <div class="jacket jacket--plain">${jacket}</div>

      <h2 class="h3">Book details</h2>
      ${metaRows()}

      <h2 class="h3">About the author</h2>
      <p>J. T. Umbrage writes fiction about belief and evidence. <cite>The Second Cloth</cite> is the author&rsquo;s first novel.</p>
      <!-- TODO(Jake): extend the press bio only with facts you're happy to publish. -->

      <h2 class="h3">Images</h2>
      <ul class="downloads">
        <li><a href="${prefix}assets/img/og.jpg" download>Title card (1200 × 630, JPG)</a></li>
        <li>${
          B.cover.image
            ? `<a href="${prefix}${esc(B.cover.image)}" download>Cover (high resolution)</a>`
            : `<span class="muted">Cover image — available once the final cover is released.</span>`
        }</li>
      </ul>
      <p class="muted small">There is no author photo; please use the cover or title card.</p>

      <h2 class="h3">Contact</h2>
      <p>${H.contact("pressEmail", "Press contact email — TBD.")}</p>
      <p>Review copies: see <a href="${prefix}early-readers/">Early readers</a>.</p>
    </div>
  </section>`,
    },

    // ── PRIVACY ─────────────────────────────────────────────────────────
    {
      slug: "privacy",
      path: "privacy/",
      title: "Privacy",
      description: "Privacy policy for jtumbrage.com: what the newsletter and early-reader forms collect and how it's used.",
      body: (prefix) => `
  <section class="page-head">
    <div class="wrap narrow">
      <p class="eyebrow">Last updated December 29, 2026</p>
      <h1>Privacy</h1>
      <p class="lede">The short version: this site doesn&rsquo;t track you. The only personal information collected is what you type into a sign-up form, and it&rsquo;s used only for what the form says.</p>
    </div>
  </section>
  <section class="section section--flush">
    <div class="wrap narrow prose">
      <h2 class="h3">No tracking</h2>
      <p>This site uses no analytics, no advertising pixels and no cookies of its own. Fonts are served from this site, not from a third party.</p>

      <h2 class="h3">Hosting</h2>
      <p>The site is hosted on GitHub Pages. Like any web host, GitHub may log technical information such as your IP address when you load a page, for security and operation. See <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub&rsquo;s privacy statement</a>.</p>

      <h2 class="h3">Newsletter</h2>
      <p>If you subscribe, your email address (and first name, if you give it) is stored by our email provider, MailerLite, and used to send you the first chapter and the newsletter. Every email has a one-click unsubscribe link. See <a href="https://www.mailerlite.com/legal/privacy-policy">MailerLite&rsquo;s privacy policy</a>.</p>

      <h2 class="h3">Early-reader applications</h2>
      <p>If you apply for an advance copy, your name, email, the places you review and any profile link you provide are stored in the same way and used only to run the early-reader program: choosing readers, sending copies and reminding you of the launch date.</p>

      <h2 class="h3">What we don&rsquo;t do</h2>
      <p>We never sell or share your information with anyone other than the email provider that delivers our messages.</p>

      <h2 class="h3">Your choices</h2>
      <p>You can unsubscribe at any time, and you can ask for your information to be corrected or deleted by contacting ${H.contact("contactEmail", "the author (contact email coming soon)")}.</p>
      <!-- TODO(Jake): once contactEmail is set, this page shows it automatically. If you add analytics, update "No tracking" above. -->
    </div>
  </section>`,
    },

    // ── 404 ─────────────────────────────────────────────────────────────
    {
      slug: "notfound",
      path: "404.html",
      file: "404.html",
      absolute: true,
      noindex: true,
      title: "Page not found",
      description: "This page could not be found.",
      body: (prefix) => `
  <section class="page-head page-404">
    <div class="wrap narrow center">
      <p class="eyebrow">404</p>
      <h1>Nothing here — and no one can agree why.</h1>
      <p class="lede">The page you&rsquo;re looking for has moved or never existed.</p>
      <p class="actions actions--center"><a class="btn btn--primary" href="${prefix}">Go to the home page</a> <a class="btn btn--ghost" href="${prefix}book/">About the book</a></p>
    </div>
  </section>`,
    },
  ];
};
