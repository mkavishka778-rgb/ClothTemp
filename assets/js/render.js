/* Builds every section from the configuration. Sections without data are not rendered. */
(function () {
  const S = window.SITE;
  const { cfg, has, esc, icon, links, safeUrl } = S;
  const b = cfg.business;
  const c = cfg.contact;

  const img = (src, alt, extra = "") =>
    has(src) ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" ${extra}>` : "";

  const heading = (eyebrow, title, intro = "", id = "") => `
    <header class="section-head">
      <p class="eyebrow reveal">${esc(eyebrow)}</p>
      <h2 ${id ? `id="${id}-title"` : ""} class="reveal split" data-split>${esc(title)}</h2>
      ${has(intro) ? `<p class="lede reveal" style="--i:2">${esc(intro)}</p>` : ""}
    </header>`;

  /* ---------- data checks (decide which sections exist) ---------- */
  const a = cfg.about;
  const hasAbout = [a.intro, a.story, a.mission, a.vision, a.experience].some(has) ||
    (a.values || []).length || (a.whyChooseUs || []).length;
  const galleryItems = (cfg.gallery.items || []).filter((g) => has(g.src));
  const hasGallery = galleryItems.length > 0;
  const hasReviews = S.reviews.length > 0 || has(cfg.reviews.profileUrl);
  const hasServices = S.services.length > 0;

  const hasContact =
    [c.phone, c.whatsapp, c.email, S.addressLine].some(has) ||
    (cfg.hours.days || []).length > 0 ||
    ["facebook", "instagram", "tiktok", "youtube", "linkedin", "website"].some((k) => has(cfg.social[k])) ||
    !!links.embed;

  const nav = [{ id: "home", label: "Home" }];
  if (hasAbout) nav.push({ id: "about", label: "About" });
  if (hasServices) nav.push({ id: "services", label: "Services" });
  if (hasGallery) nav.push({ id: "gallery", label: "Gallery" });
  if (hasReviews) nav.push({ id: "reviews", label: "Reviews" });
  if (hasContact) nav.push({ id: "contact", label: "Contact" });
  S.nav = nav;

  /* ---------- header ---------- */
  const navCta = links.wa
    ? `<a class="btn btn-glass btn-sm magnet" href="${esc(links.wa)}" target="_blank" rel="noopener">${icon("chat")}<span>WhatsApp</span></a>`
    : links.tel
    ? `<a class="btn btn-glass btn-sm magnet" href="${esc(links.tel)}">${icon("phone")}<span>Call</span></a>`
    : `<a class="btn btn-glass btn-sm magnet" href="#contact"><span>Contact</span></a>`;

  const logo = has(b.logo) ? `<img src="${esc(b.logo)}" alt="" width="36" height="36">` : "";
  const brand = `<a class="brand" href="#home" aria-label="${esc(b.name)} - home">${logo}<span>${esc(b.name)}</span></a>`;

  document.getElementById("site-header").innerHTML = `
    <header class="nav-wrap">
      <nav class="nav glass" aria-label="Main">
        ${brand}
        <ul class="nav-links">
          ${nav.map((n) => `<li><a href="#${n.id}" data-nav="${n.id}">${esc(n.label)}</a></li>`).join("")}
          <li class="nav-indicator" aria-hidden="true"></li>
        </ul>
        <div class="nav-cta">${navCta}</div>
        <button class="burger" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu">
          <span></span><span></span>
        </button>
      </nav>
      <div id="mobile-menu" class="mobile-menu glass" aria-hidden="true">
        <ul>
          ${nav.map((n) => `<li><a href="#${n.id}" data-nav="${n.id}">${esc(n.label)}</a></li>`).join("")}
        </ul>
        <div class="mobile-cta">${navCta}</div>
      </div>
    </header>`;

  /* ---------- hero ---------- */
  const h = cfg.hero;
  const p1 = has(h.primaryCta.label) ? h.primaryCta.label : S.preset.primaryCta;
  const heroCards = (h.cards || [])
    .map((cd) => ({ ...cd, text: S.fill(cd.text) }))
    .filter((cd) => has(cd.text));
  const heroCardsHtml = heroCards
    .map(
      (cd, i) => `
      <div class="float-card glass fc-${i % 2}">
        <span class="fc-ico">${icon(cd.icon || "check")}</span>
        <div><strong>${esc(cd.title)}</strong><span>${esc(cd.text)}</span></div>
      </div>`
    )
    .join("");

  const hero = `
  <section id="home" class="hero" aria-labelledby="hero-title">
    <div class="hero-media" aria-hidden="${has(h.imageAlt) ? "false" : "true"}">
      ${has(h.image) ? `<img class="hero-img" src="${esc(h.image)}" alt="${esc(h.imageAlt || "")}" fetchpriority="high" decoding="async" data-parallax="0.08">` : ""}
      <div class="hero-shade"></div>
      <div class="hero-blur" style="${has(h.image) ? `background-image:url('${esc(h.image)}')` : ""}"></div>
    </div>
    <div class="container hero-inner">
      <div class="hero-copy">
        <p class="eyebrow reveal">${esc(has(b.tagline) ? b.tagline : S.preset.label)}</p>
        <h1 id="hero-title" class="reveal split" data-split>${esc(S.headline)}</h1>
        <p class="hero-name reveal" style="--i:2">${esc(b.name)}</p>
        ${has(b.description) ? `<p class="lede reveal" style="--i:3">${esc(b.description)}</p>` : ""}
        <div class="btn-row reveal" style="--i:4">
          <a class="btn btn-primary magnet" href="${esc(safeUrl(h.primaryCta.target) || "#services")}">${esc(p1)}${icon("arrow")}</a>
          <a class="btn btn-glass magnet" href="${esc(safeUrl(h.secondaryCta.target) || "#contact")}">${esc(h.secondaryCta.label || "Contact Us")}</a>
        </div>
        ${h.imageIsSample && has(h.image) ? `<p class="sample-note reveal" style="--i:5">Placeholder image - replace with a real photo of your business.</p>` : ""}
      </div>
      <div class="hero-cards">${heroCardsHtml}</div>
    </div>
  </section>`;

  /* ---------- statistics (verified values only) ---------- */
  const st = cfg.stats;
  const statItems = [];
  if (typeof st.googleRating === "number") statItems.push({ v: st.googleRating, d: 1, label: "Google rating", suffix: "/5" });
  if (typeof st.googleReviews === "number") statItems.push({ v: st.googleReviews, d: 0, label: "Google reviews" });
  if (typeof st.customers === "number") statItems.push({ v: st.customers, d: 0, label: "Customers served", suffix: "+" });
  if (typeof st.completedProjects === "number") statItems.push({ v: st.completedProjects, d: 0, label: "Projects completed", suffix: "+" });
  if (typeof st.yearsExperience === "number") statItems.push({ v: st.yearsExperience, d: 0, label: "Years of experience" });
  if (S.services.length) statItems.push({ v: S.services.length, d: 0, label: S.services.length === 1 ? "Service" : "Services" });
  const statsHtml = statItems.length
    ? `<section class="stats" aria-label="Business statistics"><div class="container stats-grid" data-n="${statItems.length}">
        ${statItems
          .map(
            (s, i) => `
          <div class="stat glass reveal magnet" style="--i:${i}">
            <strong><span data-count="${s.v}" data-decimals="${s.d}">${s.v.toFixed(s.d)}</span>${s.suffix ? `<small>${esc(s.suffix)}</small>` : ""}</strong>
            <span>${esc(s.label)}</span>
          </div>`
          )
          .join("")}
      </div></section>`
    : "";

  /* ---------- about ---------- */
  const listCards = (arr) =>
    (arr || [])
      .filter((x) => has(x.title) || has(x.text))
      .map(
        (x, i) => `
      <li class="mini glass reveal magnet" style="--i:${i}">
        ${has(x.title) ? `<h4>${esc(x.title)}</h4>` : ""}${has(x.text) ? `<p>${esc(x.text)}</p>` : ""}
      </li>`
      )
      .join("");
  const aboutBlock = (title, text) => (has(text) ? `<div class="about-block reveal"><h3>${esc(title)}</h3><p>${esc(text)}</p></div>` : "");

  const about = hasAbout
    ? `
  <section id="about" class="section" aria-labelledby="about-title">
    <div class="container">
      ${heading("About us", "About " + b.name, "", "about")}
      <div class="about-grid ${has(a.image) ? "has-img" : ""}">
        <div class="about-text">
          ${has(a.intro) ? `<p class="lede reveal">${esc(a.intro)}</p>` : ""}
          ${aboutBlock("Our story", a.story)}
          ${aboutBlock("Mission", a.mission)}
          ${aboutBlock("Vision", a.vision)}
          ${aboutBlock("Experience", a.experience)}
          ${has(b.established) ? `<p class="fact reveal">Established <strong>${esc(b.established)}</strong></p>` : ""}
          ${has(b.registration) ? `<p class="fact reveal">${esc(b.registration)}</p>` : ""}
        </div>
        ${has(a.image) ? `<figure class="about-img reveal clip">${img(a.image, b.name)}</figure>` : ""}
      </div>
      ${(a.values || []).length ? `<h3 class="sub reveal">Core values</h3><ul class="mini-grid">${listCards(a.values)}</ul>` : ""}
      ${(a.whyChooseUs || []).length ? `<h3 class="sub reveal">Why choose us</h3><ul class="mini-grid">${listCards(a.whyChooseUs)}</ul>` : ""}
    </div>
  </section>`
    : "";

  /* ---------- services ---------- */
  const inquiryLink = (svc) => {
    const msg = `Hello, I'd like to ask about: ${svc.name}`;
    if (c.whatsapp && links.wa) return `https://wa.me/${S.digits(c.whatsapp)}?text=${encodeURIComponent(msg)}`;
    if (links.mail) return `${links.mail}?subject=${encodeURIComponent("Enquiry: " + svc.name)}`;
    if (links.tel) return links.tel;
    return "#contact";
  };
  const services = hasServices
    ? `
  <section id="services" class="section" aria-labelledby="services-title">
    <div class="container">
      ${heading(S.servicesLabel, "What we do for you", "", "services")}
      <div class="cards" data-n="${Math.min(S.services.length, 4)}">
        ${S.services
          .map((s, i) => {
            const meta = [s.price, s.duration].filter(has);
            return `
        <article class="card glass reveal magnet" style="--i:${i % 6}">
          ${has(s.image) ? `<div class="card-media">${img(s.image, s.name)}${s.sample ? '<span class="badge">Sample</span>' : ""}</div>` : ""}
          <div class="card-body">
            <div class="tags">${has(s.category) ? `<span class="tag">${esc(s.category)}</span>` : ""}${has(s.availability) ? `<span class="tag tag-live">${esc(s.availability)}</span>` : ""}</div>
            <h3>${esc(s.name)}</h3>
            ${has(s.short) ? `<p>${esc(s.short)}</p>` : ""}
            ${meta.length ? `<p class="meta">${meta.map(esc).join(" · ")}</p>` : ""}
            ${has(s.details) ? `<details><summary>Details</summary><p>${esc(s.details)}</p></details>` : ""}
            <a class="btn btn-glass btn-sm" href="${esc(inquiryLink(s))}" ${inquiryLink(s).startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${esc(S.preset.inquiry)}${icon("arrow")}</a>
          </div>
        </article>`;
          })
          .join("")}
      </div>
    </div>
  </section>`
    : "";

  /* ---------- gallery ---------- */
  const cats = [...new Set(galleryItems.map((g) => g.category).filter(has))];
  const gallery = hasGallery
    ? `
  <section id="gallery" class="section" aria-labelledby="gallery-title">
    <div class="container">
      ${heading(S.galleryLabel, "A closer look", "", "gallery")}
      ${cats.length > 1 ? `<div class="filters reveal" role="group" aria-label="Filter gallery">
        <button class="chip active" data-filter="*" aria-pressed="true">All</button>
        ${cats.map((k) => `<button class="chip" data-filter="${esc(k)}" aria-pressed="false">${esc(k)}</button>`).join("")}
      </div>` : ""}
      <div class="masonry">
        ${galleryItems
          .map(
            (g, i) => `
          <figure class="shot reveal" data-cat="${esc(g.category || "")}" style="--i:${i % 6}">
            <button class="shot-btn magnet" data-index="${i}" aria-label="Open image: ${esc(g.alt || "Gallery image")}">
              ${img(g.src, g.alt || "")}
              ${g.sample ? '<span class="badge">Sample</span>' : ""}
              ${has(g.caption) ? `<figcaption>${esc(g.caption)}</figcaption>` : ""}
            </button>
          </figure>`
          )
          .join("")}
      </div>
    </div>
  </section>`
    : "";

  /* ---------- reviews ---------- */
  const rv = cfg.reviews;
  const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const fmtDate = (d) => {
    const dt = new Date(d);
    return isNaN(dt) ? esc(d) : dt.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  };
  const ratingSummary =
    typeof cfg.stats.googleRating === "number"
      ? `<p class="rating-sum reveal">${S.stars(cfg.stats.googleRating)}<strong>${cfg.stats.googleRating.toFixed(1)}</strong>${typeof cfg.stats.googleReviews === "number" ? `<span>from ${cfg.stats.googleReviews} Google reviews</span>` : ""}</p>`
      : "";
  const reviews = hasReviews
    ? `
  <section id="reviews" class="section" aria-labelledby="reviews-title">
    <div class="container">
      ${heading("Reviews", S.reviews.length ? "What customers say" : "Tell us how we did", "", "reviews")}
      ${ratingSummary}
      ${S.reviews.length ? `<div class="review-grid">
        ${S.reviews
          .map(
            (r, i) => `
          <figure class="review glass reveal magnet" style="--i:${i % 6}">
            ${S.stars(r.rating)}
            <blockquote>${esc(r.text)}</blockquote>
            <figcaption>
              ${has(r.photo) ? `<img src="${esc(r.photo)}" alt="" width="40" height="40" loading="lazy">` : `<span class="avatar" aria-hidden="true">${esc(initials(r.name))}</span>`}
              <span><strong>${esc(r.name)}</strong>${has(r.date) ? `<small>${fmtDate(r.date)}</small>` : ""}</span>
            </figcaption>
          </figure>`
          )
          .join("")}
      </div>` : `<p class="lede reveal">Been to see us? Your feedback helps other people find us and helps us improve.</p>`}
      ${has(rv.profileUrl) ? `<p class="center reveal"><a class="btn btn-glass magnet" href="${esc(rv.profileUrl)}" target="_blank" rel="noopener">${S.reviews.length ? "Read more on Google" : "Leave a Google review"}${icon("ext")}</a></p>` : ""}
    </div>
  </section>`
    : "";

  /* ---------- contact ---------- */
  const actions = [
    links.tel && `<a class="btn btn-primary magnet" href="${esc(links.tel)}">${icon("phone")}Call Now</a>`,
    links.wa && `<a class="btn btn-glass magnet" href="${esc(links.wa)}" target="_blank" rel="noopener">${icon("chat")}WhatsApp Us</a>`,
    links.mail && `<a class="btn btn-glass magnet" href="${esc(links.mail)}">${icon("mail")}Send Email</a>`,
    links.directions && `<a class="btn btn-glass magnet" href="${esc(links.directions)}" target="_blank" rel="noopener">${icon("nav")}Get Directions</a>`
  ].filter(Boolean).join("");

  const detail = (ic, label, html) => (html ? `<li>${icon(ic)}<div><span>${label}</span>${html}</div></li>` : "");
  const details = [
    detail("phone", "Phone", links.tel ? `<a href="${esc(links.tel)}">${esc(c.phone)}</a>${links.tel2 ? ` · <a href="${esc(links.tel2)}">${esc(c.phone2)}</a>` : ""}` : ""),
    detail("mail", "Email", has(c.email) ? `<a href="${esc(links.mail)}">${esc(c.email)}</a>` : ""),
    detail("pin", "Address", S.addressLine ? `<address>${esc(S.addressLine)}</address>` : "")
  ].join("");

  const hrs = cfg.hours;
  const todayIdx = (new Date().getDay() + 6) % 7;
  const hoursHtml = (hrs.days || []).length
    ? `<div class="hours">
        <h3>${icon("clock")}Opening hours</h3>
        ${has(hrs.temporaryClosure) ? `<p class="notice">${icon("alert")}<span>${esc(hrs.temporaryClosure)}</span></p>` : ""}
        <table><tbody>
          ${hrs.days.map((d, i) => `<tr class="${i === todayIdx ? "today" : ""}"><th scope="row">${esc(d.day)}</th><td>${esc(S.dayText(d))}</td></tr>`).join("")}
          ${(hrs.special || []).filter((x) => has(x.label)).map((x) => `<tr class="special"><th scope="row">${esc(x.label)}</th><td>${esc(x.text)}</td></tr>`).join("")}
        </tbody></table>
      </div>`
    : "";

  const socialDefs = [["facebook", "Facebook"], ["instagram", "Instagram"], ["tiktok", "TikTok"], ["youtube", "YouTube"], ["linkedin", "LinkedIn"], ["website", "Website"]];
  const socialLinks = socialDefs
    .filter(([k]) => has(cfg.social[k]))
    .map(([k, n]) => `<a class="social magnet" href="${esc(cfg.social[k])}" target="_blank" rel="noopener" aria-label="${n}">${icon(k === "website" ? "globe" : k)}</a>`)
    .join("");

  const formOn = cfg.form.enabled && (has(cfg.form.endpoint) || has(c.email));
  const form = formOn
    ? `<form class="form glass reveal" id="contact-form" novalidate>
        <h3>Send an enquiry</h3>
        <label>Your name<input name="name" autocomplete="name" required minlength="2"></label>
        <label>Email or phone<input name="contact" autocomplete="email" required></label>
        <label>Message<textarea name="message" rows="4" required minlength="10"></textarea></label>
        <input class="hp" name="website_url" tabindex="-1" autocomplete="off" aria-hidden="true">
        <button class="btn btn-primary" type="submit">Send enquiry${icon("arrow")}</button>
        <p class="form-status" role="status" aria-live="polite"></p>
      </form>`
    : "";

  const map = links.embed
    ? `<div class="map-wrap reveal">
        <iframe title="Map showing ${esc(b.name)}" src="${esc(links.embed)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
        <div class="map-panel glass">
          <strong>${esc(b.name)}</strong>
          ${S.addressLine ? `<span>${esc(S.addressLine)}</span>` : ""}
          <div class="btn-row">
            <a class="btn btn-primary btn-sm" href="${esc(links.directions)}" target="_blank" rel="noopener">${icon("nav")}Get Directions</a>
            <a class="btn btn-glass btn-sm" href="${esc(links.maps)}" target="_blank" rel="noopener">${icon("ext")}Open in Maps</a>
          </div>
        </div>
      </div>`
    : "";

  const contact = !hasContact ? "" : `
  <section id="contact" class="section" aria-labelledby="contact-title">
    <div class="container">
      ${heading("Contact", "Get in touch", "", "contact")}
      <div class="contact-grid">
        <div class="contact-info glass reveal">
          ${details ? `<ul class="details">${details}</ul>` : ""}
          ${actions ? `<div class="btn-row">${actions}</div>` : ""}
          ${socialLinks ? `<div class="socials">${socialLinks}</div>` : ""}
        </div>
        ${hoursHtml ? `<div class="contact-hours glass reveal" style="--i:1">${hoursHtml}</div>` : ""}
      </div>
      ${form}
      ${map}
    </div>
  </section>`;

  /* ---------- footer ---------- */
  const footer = `
  <footer class="footer">
    <div class="container footer-grid">
      <div class="f-brand">
        ${brand}
        ${has(b.description) ? `<p>${esc(b.description)}</p>` : ""}
        ${socialLinks ? `<div class="socials">${socialLinks}</div>` : ""}
      </div>
      <nav aria-label="Footer"><h4>Explore</h4><ul>${nav.map((n) => `<li><a href="#${n.id}">${esc(n.label)}</a></li>`).join("")}</ul></nav>
      ${hasServices ? `<div><h4>${esc(S.servicesLabel)}</h4><ul>${S.services.slice(0, 6).map((s) => `<li><a href="#services">${esc(s.name)}</a></li>`).join("")}</ul></div>` : ""}
      ${links.tel || links.mail || S.addressLine ? `<div><h4>Contact</h4><ul class="f-contact">
        ${links.tel ? `<li><a href="${esc(links.tel)}">${esc(c.phone)}</a></li>` : ""}
        ${links.mail ? `<li><a href="${esc(links.mail)}">${esc(c.email)}</a></li>` : ""}
        ${S.addressLine ? `<li>${esc(S.addressLine)}</li>` : ""}
      </ul></div>` : ""}
    </div>
    <div class="container footer-base">
      <p>&copy; ${new Date().getFullYear()} ${esc(b.name)}. All rights reserved.${has(b.registration) ? " " + esc(b.registration) + "." : ""}</p>
    </div>
  </footer>`;

  document.getElementById("main").innerHTML = hero + statsHtml + about + services + gallery + reviews + contact;
  document.getElementById("site-footer").innerHTML = footer;

  S.galleryItems = galleryItems;
})();
