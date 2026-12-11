/* Applies brand colours + SEO metadata from the configuration. Only verified data goes into structured data. */
(function () {
  const S = window.SITE;
  const { cfg, has } = S;
  const b = cfg.business, c = cfg.contact;
  const root = document.documentElement;

  root.style.setProperty("--accent", S.accent);
  root.style.setProperty("--accent-2", S.accent2);
  root.dataset.theme = S.theme;

  const title = has(b.tagline) ? `${b.name} | ${b.tagline}` : b.name;
  const desc = has(b.description) ? b.description : `${b.name} - ${S.preset.label}`;
  document.title = title;

  const setMeta = (sel, attr, val) => {
    let el = document.head.querySelector(sel);
    if (!el) {
      el = document.createElement("meta");
      const m = sel.match(/\[(name|property)="([^"]+)"\]/);
      el.setAttribute(m[1], m[2]);
      document.head.appendChild(el);
    }
    el.setAttribute(attr, val);
  };
  const abs = (p) => {
    if (!has(p)) return "";
    try { return new URL(p, has(b.siteUrl) ? b.siteUrl.replace(/\/?$/, "/") : location.href).href; } catch (e) { return p; }
  };

  setMeta('meta[name="description"]', "content", desc.slice(0, 300));
  setMeta('meta[name="theme-color"]', "content", S.theme === "light" ? "#ffffff" : "#080808");
  setMeta('meta[property="og:title"]', "content", title);
  setMeta('meta[property="og:description"]', "content", desc.slice(0, 300));
  setMeta('meta[property="og:site_name"]', "content", b.name);
  if (has(b.ogImage)) setMeta('meta[property="og:image"]', "content", abs(b.ogImage));
  if (has(b.siteUrl)) {
    setMeta('meta[property="og:url"]', "content", b.siteUrl);
    let can = document.head.querySelector('link[rel="canonical"]');
    if (!can) { can = document.createElement("link"); can.rel = "canonical"; document.head.appendChild(can); }
    can.href = b.siteUrl;
  }
  if (has(b.favicon)) {
    const fav = document.head.querySelector('link[rel="icon"]');
    if (fav) { fav.href = b.favicon; fav.removeAttribute("type"); }
  }

  /* ---- Schema.org LocalBusiness ---- */
  const ld = { "@context": "https://schema.org", "@type": "LocalBusiness", name: b.name };
  if (has(b.description)) ld.description = b.description;
  if (has(b.siteUrl)) ld.url = b.siteUrl;
  if (has(b.logo)) ld.logo = abs(b.logo);
  if (has(b.ogImage)) ld.image = abs(b.ogImage);
  if (has(c.phone)) ld.telephone = c.phone;
  if (has(c.email)) ld.email = c.email;
  if (has(b.established)) ld.foundingDate = b.established;

  const addr = {};
  if (has(c.address)) addr.streetAddress = c.address;
  if (has(c.city)) addr.addressLocality = c.city;
  if (has(c.district)) addr.addressRegion = c.district;
  if (has(c.country)) addr.addressCountry = c.country;
  if (Object.keys(addr).length) ld.address = { "@type": "PostalAddress", ...addr };

  if (typeof c.lat === "number" && typeof c.lng === "number") ld.geo = { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lng };

  const open = (cfg.hours.days || []).filter((d) => !d.closed && has(d.open) && has(d.close))
    .map((d) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: d.day, opens: d.open, closes: d.close }));
  if (open.length) ld.openingHoursSpecification = open;

  const same = ["facebook", "instagram", "tiktok", "youtube", "linkedin"].map((k) => cfg.social[k]).filter(has);
  if (same.length) ld.sameAs = same;

  const st = cfg.stats;
  if (typeof st.googleRating === "number" && typeof st.googleReviews === "number" && st.googleReviews > 0) {
    ld.aggregateRating = { "@type": "AggregateRating", ratingValue: st.googleRating, reviewCount: st.googleReviews };
  }

  const tag = document.createElement("script");
  tag.type = "application/ld+json";
  tag.textContent = JSON.stringify(ld);
  document.head.appendChild(tag);
})();
