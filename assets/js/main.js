/* Interactions: mobile menu, active section, gallery filter + lightbox, contact form. */
(function () {
  const S = window.SITE;
  const { cfg, has } = S;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- drop buttons whose target section is hidden (no data) ---------- */
  $$('.hero .btn-row a[href^="#"], .nav-cta a[href^="#"], .mobile-cta a[href^="#"]').forEach((a) => {
    if (!document.querySelector(a.getAttribute("href"))) a.remove();
  });

  /* ---------- mobile menu ---------- */
  const burger = $(".burger");
  const menu = $("#mobile-menu");
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.setAttribute("aria-hidden", !open);
    menu.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    menu.inert = !open;
  };
  setMenu(false);
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  $$("#mobile-menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", (e) => {
    if (menu.classList.contains("open") && !e.target.closest(".nav-wrap")) setMenu(false);
  });
  window.addEventListener("resize", () => { if (window.innerWidth > 860) setMenu(false); });

  /* ---------- active section + sliding indicator ---------- */
  const links = $$(".nav-links a");
  const indicator = $(".nav-indicator");
  const moveIndicator = (a) => {
    if (!a || !indicator) return;
    indicator.style.width = a.offsetWidth + "px";
    indicator.style.transform = `translateX(${a.offsetLeft}px)`;
    indicator.style.opacity = 1;
  };
  let activeId = "home";
  const setActive = (id) => {
    activeId = id;
    $$("[data-nav]").forEach((a) => {
      const on = a.dataset.nav === id;
      a.classList.toggle("active", on);
      on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
    });
    moveIndicator(links.find((a) => a.dataset.nav === id));
  };
  const sections = S.nav.map((n) => document.getElementById(n.id)).filter(Boolean);
  const spy = () => {
    const mid = window.innerHeight * 0.4;
    let cur = sections[0].id;
    for (const s of sections) if (s.getBoundingClientRect().top <= mid) cur = s.id;
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = sections[sections.length - 1].id;
    if (cur !== activeId) setActive(cur);
  };
  window.addEventListener("scroll", spy, { passive: true });
  window.addEventListener("resize", () => moveIndicator(links.find((a) => a.dataset.nav === activeId)));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setActive(activeId));
  setActive("home");
  spy();

  /* ---------- gallery filter ---------- */
  const shots = $$(".shot");
  $$(".chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      const f = chip.dataset.filter;
      $$(".chip").forEach((c) => { c.classList.toggle("active", c === chip); c.setAttribute("aria-pressed", c === chip); });
      shots.forEach((s) => { s.hidden = !(f === "*" || s.dataset.cat === f); });
    })
  );

  /* ---------- lightbox ---------- */
  const lb = $("#lightbox");
  const items = S.galleryItems || [];
  let idx = 0, lastFocus = null;
  const visibleIdx = () => shots.filter((s) => !s.hidden).map((s) => +$(".shot-btn", s).dataset.index);
  const paint = () => {
    const g = items[idx];
    const list = visibleIdx();
    lb.innerHTML = `
      <button class="lb-close" aria-label="Close viewer">${S.icon("close")}</button>
      ${list.length > 1 ? `<button class="lb-nav lb-prev" aria-label="Previous image">${S.icon("left")}</button><button class="lb-nav lb-next" aria-label="Next image">${S.icon("right")}</button>` : ""}
      <figure><img src="${S.esc(g.src)}" alt="${S.esc(g.alt || "")}">
        ${has(g.caption) || g.sample ? `<figcaption>${S.esc(g.caption || "")}${g.sample ? " (sample image)" : ""}</figcaption>` : ""}
      </figure>`;
    $(".lb-close", lb).focus();
  };
  const openLb = (i) => { lastFocus = document.activeElement; idx = i; lb.hidden = false; document.body.classList.add("lb-open"); paint(); };
  const closeLb = () => { lb.hidden = true; document.body.classList.remove("lb-open"); if (lastFocus) lastFocus.focus(); };
  const step = (dir) => {
    const list = visibleIdx();
    if (list.length < 2) return;
    idx = list[(list.indexOf(idx) + dir + list.length) % list.length];
    paint();
  };
  $$(".shot-btn").forEach((b) => b.addEventListener("click", () => openLb(+b.dataset.index)));
  lb.addEventListener("click", (e) => {
    if (e.target.closest(".lb-close") || e.target === lb) closeLb();
    else if (e.target.closest(".lb-prev")) step(-1);
    else if (e.target.closest(".lb-next")) step(1);
  });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
    if (e.key === "Tab") { // keep focus inside the dialog
      const f = $$("button", lb);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let tx = 0;
  lb.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });

  /* ---------- contact form ---------- */
  const form = $("#contact-form");
  if (form) {
    const status = $(".form-status", form);
    const say = (msg, ok) => { status.textContent = msg; status.className = "form-status " + (ok ? "ok" : "err"); };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      if (d.website_url) return; // honeypot: bots fill this in
      const name = (d.name || "").trim(), contact = (d.contact || "").trim(), message = (d.message || "").trim();
      if (name.length < 2) return say("Please enter your name.", false);
      if (contact.length < 5) return say("Please enter an email address or phone number.", false);
      if (message.length < 10) return say("Please write a little more in your message (at least 10 characters).", false);

      if (has(cfg.form.endpoint)) {
        const btn = $("button[type=submit]", form);
        btn.disabled = true; say("Sending…", true);
        try {
          const res = await fetch(cfg.form.endpoint, {
            method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" },
            body: JSON.stringify({ name, contact, message })
          });
          if (!res.ok) throw new Error(res.status);
          form.reset(); say("Thank you - your message has been sent.", true);
        } catch (err) {
          say("Sorry, the message could not be sent. Please call or email us directly.", false);
        } finally { btn.disabled = false; }
      } else {
        // No backend connected: open the visitor's email app, and say so honestly.
        const subject = encodeURIComponent("Website enquiry from " + name);
        const body = encodeURIComponent(`${message}\n\nName: ${name}\nContact: ${contact}`);
        say("Your email app should open with the message ready. Press send there to deliver it.", true);
        window.location.href = `mailto:${cfg.contact.email}?subject=${subject}&body=${body}`;
      }
    });
  }
})();
