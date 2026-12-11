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

  /* ---------- gravity-dot cursor ---------- */
  const canvas = document.getElementById("gravity-dots");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!canvas || reduce || !finePointer) { canvas && canvas.remove(); return; }

  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  const N = 14;
  const dots = Array.from({ length: N }, () => ({ x: -100, y: -100, vx: 0, vy: 0 }));
  const mouse = { x: -100, y: -100, seen: false, last: 0 };
  let magnets = [], magAt = 0, running = false;
  const sel = ".magnet, .btn, .card, .stat, .review, .chip, .social, .mini";

  const refreshMagnets = (now) => {
    if (now - magAt < 250) return;
    magAt = now;
    magnets = [...document.querySelectorAll(sel)].map((el) => el.getBoundingClientRect())
      .filter((r) => r.width && r.bottom > -150 && r.top < H + 150 && r.right > 0 && r.left < W);
  };

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.last = performance.now();
    if (!mouse.seen) { mouse.seen = true; dots.forEach((d) => { d.x = mouse.x; d.y = mouse.y; }); }
    if (!running) { running = true; requestAnimationFrame(frame); }
  }, { passive: true });
  document.addEventListener("mouseleave", () => { mouse.seen = false; });

  const color = () => getComputedStyle(root).getPropertyValue("--accent").trim() || "#ffffff";
  let col = color();

  function frame(now) {
    refreshMagnets(now);
    ctx.clearRect(0, 0, W, H);

    // Find the nearest element within pulling range of the pointer
    let tx = mouse.x, ty = mouse.y, near = null, best = 1e9;
    for (const r of magnets) {
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = Math.max(r.left - mouse.x, 0, mouse.x - r.right);
      const dy = Math.max(r.top - mouse.y, 0, mouse.y - r.bottom);
      const dist = Math.hypot(dx, dy);
      if (dist < 90 && dist < best) { best = dist; near = { cx, cy, dist }; }
    }
    if (near) { const pull = (1 - near.dist / 90) * 0.28; tx += (near.cx - tx) * pull; ty += (near.cy - ty) * pull; }

    let energy = 0;
    for (let i = 0; i < N; i++) {
      const d = dots[i];
      const gx = i === 0 ? tx : dots[i - 1].x;
      const gy = i === 0 ? ty : dots[i - 1].y;
      const k = i === 0 ? 0.22 : 0.16 - i * 0.004;              // spring stiffness
      d.vx += (gx - d.x) * k;
      d.vy += (gy - d.y) * k + (i ? 0.05 * i : 0);              // slight gravity sag in the tail
      if (near && i > 0) {                                      // attraction toward the hovered element
        d.vx += (near.cx - d.x) * 0.0016 * (1 - near.dist / 90);
        d.vy += (near.cy - d.y) * 0.0016 * (1 - near.dist / 90);
      }
      d.vx *= 0.68; d.vy *= 0.68;
      d.x += d.vx; d.y += d.vy;
      energy += Math.abs(d.vx) + Math.abs(d.vy);

      const t = 1 - i / N;
      ctx.globalAlpha = (mouse.seen ? 0.85 : 0) * t;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 1.6 + t * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (energy < 0.4 && now - mouse.last > 1500) { running = false; ctx.clearRect(0, 0, W, H); return; }
    requestAnimationFrame(frame);
  }
  window.addEventListener("scroll", () => { magAt = 0; }, { passive: true });
})();
