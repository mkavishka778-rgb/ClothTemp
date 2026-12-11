/* Helpers + resolved configuration (config merged with the category preset). */
(function () {
  const raw = window.SITE_CONFIG;
  const presets = window.CATEGORY_PRESETS;
  const preset = presets[raw.business.category] || presets.other;

  const has = (v) => v !== undefined && v !== null && String(v).trim() !== "";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const digits = (s) => String(s ?? "").replace(/\D/g, "");
  const safeUrl = (u) => (/^(https?:|mailto:|tel:|#|assets\/|\.\/|\/)/i.test(String(u)) ? u : "");

  const c = raw.contact;
  const addressLine = [c.address, c.district, c.city, c.country].filter(has).join(", ");

  const links = {
    tel: has(c.phone) ? "tel:" + c.phone.replace(/[^\d+]/g, "") : "",
    tel2: has(c.phone2) ? "tel:" + c.phone2.replace(/[^\d+]/g, "") : "",
    wa: has(c.whatsapp) ? `https://wa.me/${digits(c.whatsapp)}${has(c.whatsappMessage) ? "?text=" + encodeURIComponent(c.whatsappMessage) : ""}` : "",
    mail: has(c.email) ? "mailto:" + c.email : "",
    directions: "",
    maps: "",
    embed: ""
  };
  const hasCoords = typeof c.lat === "number" && typeof c.lng === "number";
  const place = hasCoords ? `${c.lat},${c.lng}` : addressLine;
  if (has(place)) {
    links.directions = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(place);
    links.maps = has(c.mapsUrl) ? c.mapsUrl : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(place);
    // Basic embed - no API key needed. Prefer the exact embed URL you paste into config.
    links.embed = has(c.mapsEmbedUrl) ? c.mapsEmbedUrl : "https://www.google.com/maps?q=" + encodeURIComponent(place) + "&output=embed";
  }

  const accent = has(raw.brand.accent) ? raw.brand.accent : preset.accent;
  const accent2 = has(raw.brand.accent2) ? raw.brand.accent2 : preset.accent2;

  const services = raw.services || [];
  const reviews = (raw.reviews.items || []).filter((r) => has(r.name) && has(r.text));

  const fmtTime = (t) => {
    if (!has(t)) return "";
    const [h, m] = t.split(":").map(Number);
    const d = new Date(2000, 0, 1, h, m);
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  };
  const dayText = (d) => (d.closed || !has(d.open) ? "Closed" : `${fmtTime(d.open)} – ${fmtTime(d.close)}`);
  const todayHours = () => {
    const days = raw.hours.days || [];
    if (!days.length) return "";
    const idx = (new Date().getDay() + 6) % 7; // Monday = 0
    const d = days[idx];
    return d ? `Today: ${dayText(d)}` : "";
  };

  const fill = (t) =>
    String(t ?? "")
      .replace("{city}", has(c.city) ? [c.district, c.city].filter(has).join(", ") : "")
      .replace("{todayHours}", todayHours())
      .replace("{address}", addressLine);

  const icons = {
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l1.9-5.5A8.4 8.4 0 1 1 21 11.5z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    nav: '<path d="m3 11 19-9-9 19-2-8-8-2z"/>',
    ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    youtube: '<path d="M22.5 6.4a2.8 2.8 0 0 0-2-2C18.8 4 12 4 12 4s-6.800 0-8.500.4a2.800 2.800 0 0 0-2 2C1 8.100 1 12 1 12s0 3.900.5 5.600a2.800 2.800 0 0 0 2 2C5.200 20 12 20 12 20s6.800 0 8.500-.4a2.800 2.800 0 0 0 2-2C23 15.900 23 12 23 12s0-3.900-.5-5.600z"/><path d="m10 15 5-3-5-3z"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/>',
    tiktok: '<path d="M9 12a4 4 0 1 0 4 4V3a5 5 0 0 0 5 5"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>'
  };
  const icon = (name, cls = "") =>
    `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ""}</svg>`;

  const stars = (n) => {
    const r = Math.max(0, Math.min(5, Number(n) || 0));
    return `<span class="stars" role="img" aria-label="${r} out of 5 stars">${[1, 2, 3, 4, 5]
      .map((i) => `<span class="${i <= Math.round(r) ? "on" : ""}">${icon("star")}</span>`)
      .join("")}</span>`;
  };

  window.SITE = {
    cfg: raw, preset, has, esc, digits, safeUrl, links, addressLine, accent, accent2,
    services, reviews, icon, stars, fill, dayText, todayHours,
    theme: raw.theme === "light" ? "light" : "dark",
    servicesLabel: preset.servicesLabel,
    galleryLabel: preset.galleryLabel,
    headline: has(raw.hero.headline) ? raw.hero.headline : preset.headline
  };
})();
