/* Motion: split text, scroll reveal (both directions), parallax, counters, gravity-dot cursor. */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  if (reduce) root.classList.add("reduce-motion");

  /* ---------- split headings into words for the text reveal ---------- */
  document.querySelectorAll("[data-split]").forEach((el) => {
    const text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.innerHTML = text
      .split(/\s+/)
      .map((w, i) => `<span class="w" aria-hidden="true"><span style="--w:${i}">${w.replace(/[&<>]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[ch]))}</span></span>`)
      .join(" ");
  });

  /* ---------- scroll direction (reveals enter from the correct side) ---------- */
  let lastY = window.scrollY;
  root.dataset.dir = "down";

  /* ---------- reveal on scroll, reversed when leaving ---------- */
  const targets = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach((t) => t.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("in", e.isIntersecting)),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    targets.forEach((t) => io.observe(t));
  }

  /* ---------- parallax (uses the independent `translate` property) ---------- */
  const para = [...document.querySelectorAll("[data-parallax]")];
  let ticking = false;
  const runParallax = () => {
    ticking = false;
    const vh = window.innerHeight;
    para.forEach((el) => {
      const f = parseFloat(el.dataset.parallax) || 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const off = (r.top + r.height / 2 - vh / 2) * f * -1;
      el.style.translate = `0 ${off.toFixed(1)}px`;
    });
  };
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 4) { root.dataset.dir = y > lastY ? "down" : "up"; lastY = y; }
      document.body.classList.toggle("scrolled", y > 24);
      if (!reduce && !ticking) { ticking = true; requestAnimationFrame(runParallax); }
    },
    { passive: true }
  );
  if (!reduce) runParallax();

  /* ---------- animated counters (once each) ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const run = (el) => {
    const end = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || "0", 10);
    const dur = 1600;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = (end * ease(p)).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = end.toFixed(dec);
    };
    requestAnimationFrame(step);
  };
  if (!reduce && "IntersectionObserver" in window) {
    const cio = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { cio.unobserve(e.target); el0(e.target); }
      }),
      { threshold: 0.6 }
    );
    const el0 = (el) => run(el);
    counters.forEach((el) => { el.textContent = (0).toFixed(parseInt(el.dataset.decimals || "0", 10)); cio.observe(el); });
  }

  /* ---------- gravity-dot field ----------
     A grid of dots that only shows around the pointer (and fades out along its path).
     Dots are pushed away from the cursor like a gravity well, then spring back. */
  const canvas = document.getElementById("gravity-dots");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!canvas || reduce || !finePointer) { canvas && canvas.remove(); return; }

  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = 1, cols = 0, rows = 0, n = 0;
  let ox, oy, px, py, vx, vy, heat;
  const SP = 22;                                   // grid spacing in px

  const build = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / SP) + 2; rows = Math.ceil(H / SP) + 2; n = cols * rows;
    ox = new Float32Array(n); oy = new Float32Array(n); px = new Float32Array(n); py = new Float32Array(n);
    vx = new Float32Array(n); vy = new Float32Array(n); heat = new Float32Array(n);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const k = r * cols + c;
      ox[k] = px[k] = c * SP - SP / 2 + (W % SP) / 2;
      oy[k] = py[k] = r * SP - SP / 2 + (H % SP) / 2;
    }
  };
  build();
  let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 120); });

  const mouse = { x: -999, y: -999, seen: false, last: 0, hot: false };
  let running = false;
  const HOT = ".magnet, .btn, .card, .stat, .review, .chip, .social, .mini, .shot-btn, a, button";

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = true; mouse.last = performance.now();
    mouse.hot = !!(e.target.closest && e.target.closest(HOT));   // stronger pull/red over interactive things
    if (!running) { running = true; requestAnimationFrame(frame); }
  }, { passive: true });
  document.addEventListener("mouseleave", () => { mouse.seen = false; mouse.hot = false; });

  const isLight = () => root.dataset.theme === "light";
  const LEVELS = 6;
  const buckets = Array.from({ length: LEVELS * 2 }, () => []);
  let hotAmt = 0;                                  // eased 0..1 so the field grows smoothly over buttons/cards

  function frame(now) {
    ctx.clearRect(0, 0, W, H);
    hotAmt += ((mouse.hot ? 1 : 0) - hotAmt) * 0.12;
    const glowR = 230 + hotAmt * 70;               // spotlight radius
    const pushR = 120 + hotAmt * 50;               // radius of the empty "hole"
    const mx = mouse.x, my = mouse.y, live = mouse.seen;
    const g2 = glowR * glowR;
    buckets.forEach((b) => (b.length = 0));
    let active = 0;

    for (let k = 0; k < n; k++) {
      // spotlight falloff measured from the dot's home position (stable pattern)
      let h = heat[k] * 0.972;
      if (live) {
        const hx = ox[k] - mx, hy = oy[k] - my, hd2 = hx * hx + hy * hy;
        if (hd2 < g2) { const t = 1 - Math.sqrt(hd2) / glowR; const v = t * t; if (v > h) h = v; }
      }
      heat[k] = h;

      let x = px[k], y = py[k], u = vx[k], v = vy[k];
      const rx = ox[k] - x, ry = oy[k] - y;
      const settled = Math.abs(rx) + Math.abs(ry) < 0.05 && Math.abs(u) + Math.abs(v) < 0.05;
      if (h < 0.012 && settled) continue;          // invisible and at rest: nothing to do

      // gravity well: dots are pushed away from the pointer, then spring home
      u += rx * 0.07; v += ry * 0.07;
      if (live) {
        const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy;
        if (d2 < pushR * pushR) {
          const d = Math.sqrt(d2) || 1, f = Math.pow(1 - d / pushR, 2) * 3.4;
          u += (dx / d) * f; v += (dy / d) * f;
        }
      }
      u *= 0.8; v *= 0.8; x += u; y += v;
      px[k] = x; py[k] = y; vx[k] = u; vy[k] = v;

      if (h < 0.012) continue;
      active++;
      const disp = Math.abs(x - ox[k]) + Math.abs(y - oy[k]);
      const lvl = Math.min(LEVELS - 1, Math.floor(h * LEVELS));
      buckets[lvl * 2 + (disp > 7 ? 1 : 0)].push(x, y);   // displaced dots turn red
    }

    const base = isLight() ? "17,17,17" : "255,255,255";
    const red = getComputedStyle(root).getPropertyValue("--accent").trim() || "#e5202e";
    for (let b = 0; b < buckets.length; b++) {
      const pts = buckets[b];
      if (!pts.length) continue;
      const lvl = b >> 1, isRed = b & 1, a = 0.3 + ((lvl + 1) / LEVELS) * 0.7, r = 1.1 + lvl * 0.35;
      ctx.globalAlpha = a;
      ctx.fillStyle = isRed ? red : `rgb(${base})`;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i += 2) { ctx.moveTo(pts[i] + r, pts[i + 1]); ctx.arc(pts[i], pts[i + 1], r, 0, 6.2832); }
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (!active && now - mouse.last > 600) { running = false; return; }
    requestAnimationFrame(frame);
  }
})();
