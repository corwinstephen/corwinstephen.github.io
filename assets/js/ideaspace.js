// "Ideaspace, before AI" and "Ideaspace, after AI": particles turning in many small eddies across the whole width.
// Further down the page, sweepers named Claude, ChatGPT and Gemini stand at an edge that keeps narrowing
// and sweep back every particle that leans out, until all of them form one column as wide as the line of text below it.
// Progress comes from how far the reader has scrolled through the figure; time keeps the particles moving.
(() => {
  const fig = document.querySelector(".ideaspace");
  if (!fig) return;
  const canvas = fig.querySelector("canvas");
  // The column ends exactly as wide as the line of text below the scene.
  const line = document.querySelector(".ideaspace-after");
  // The theme scrolls inside its own box (.w), not the window.
  const scroller = fig.closest(".w") || document.scrollingElement;
  const isDoc = scroller === document.scrollingElement;
  const scrollTarget = isDoc ? window : scroller;
  const viewTop = () => (isDoc ? 0 : scroller.getBoundingClientRect().top);

  const css = getComputedStyle(fig);
  const INK = css.getPropertyValue("--ink").trim();
  const FAINT = css.getPropertyValue("--faint").trim();
  const PAPER = css.getPropertyValue("--paper").trim();
  const MONO = css.getPropertyValue("--mono").trim();
  const FONT = `12px ${MONO}`;
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const frac = (v) => v - Math.floor(v);
  const prng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // The figure spans the scrolling box's full width (without its scrollbar), centred on the post.
  const fitWidth = () => fig.style.setProperty("--ideaspace-w", `${scroller.clientWidth}px`);
  fitWidth();
  addEventListener("resize", fitWidth);

  // Every particle travels along the flow from where it was born: it fades in, moves on, fades out and
  // starts again where it began. Thousands at once, each on its own clock, so no one particle is watched and
  // the whole reads as one movement. The flow itself is set by where the reader has scrolled to.
  const STEPS = 30, STEP = 2.6, BINS = 6;

  // An eddy: turning one way, with petals (a wave in how far out it swings) and a lean in or out.
  function eddy(n, x, y, t, v, k) {
    const dx = x - n.x, dy = y - n.y, lim = n.r * 2.6;
    if (dx > lim || dx < -lim || dy > lim || dy < -lim) return;
    const d2 = dx * dx + dy * dy, w = Math.exp(-d2 / (n.r * n.r * 1.6)) * k;
    if (w < 0.003) return;
    const d = Math.sqrt(d2) + 1, ux = dx / d, uy = dy / d;
    const rad = n.spiral + (n.out || 0) + (n.ring ? n.ring * Math.exp(-(((d - n.r) / (0.45 * n.r)) ** 2)) : 0) + (n.petal ? n.petal * Math.sin(n.k * Math.atan2(dy, dx) + t * n.spin + n.ph) : 0);
    v[0] += w * (-uy * n.rot + ux * rad);
    v[1] += w * (ux * n.rot + uy * rad);
  }
  // A slow, wide drift everywhere, so nothing is ever still.
  function drift(x, y, t, v, k) {
    const a = Math.sin(x * 0.0045 + t * 0.13) * 2.2 + Math.cos(y * 0.005 - t * 0.11) * 2.2 + Math.sin((x + y) * 0.002 + t * 0.07);
    v[0] += Math.cos(a) * k; v[1] += Math.sin(a) * k;
  }
  // A sweeper's broom: where it is, the flow is pushed back the way he faces.
  function broom(b, x, y, v, k) {
    const dx = x - b.x, dy = y - b.y, lim = b.r * 2.5;
    if (b.k <= 0.01 || dx > lim || dx < -lim || dy > lim || dy < -lim) return;
    const w = Math.exp(-(dx * dx + dy * dy) / (b.r * b.r)) * k * b.k;
    if (w < 0.003) return;
    const c = (b.rot || 0) * 0.7;
    v[0] += w * (b.fx * 3.4 - b.fy * c); v[1] += w * (b.fy * 3.4 + b.fx * c);
  }
  // Every few sweeps, a sweeper hops to another fixed spot.
  const spot = (t, ph) => (((Math.floor(t / 2.6 + ph * 0.37) % 3) + 3) % 3) - 1;
  // The arm and broom tip about the shoulder in three quick steps, then hold; bursts of three to five sweeps.
  const SWING = [125, 102, 78, 55].map((a) => (a * Math.PI) / 180), REACH = 21.5, SX = 1, SY = -20;
  const TIP = 0.04, BACK = 0.07, FWD = BACK + 3 * TIP, CYCLE = FWD + 0.12, PAUSE = 0.35;
  const burstLength = (n) => n * CYCLE + PAUSE;
  const PATTERN = [3, 5, 4, 3, 4, 5], PLEN = PATTERN.reduce((s, n) => s + burstLength(n), 0);
  function swing(t, ph) {
    let b = (((t + ph * PLEN) % PLEN) + PLEN) % PLEN;
    for (const n of PATTERN) { if (b < burstLength(n)) return inBurst(b, n); b -= burstLength(n); }
    return inBurst(0, 3);
  }
  function inBurst(b, n) {
    if (b >= n * CYCLE) return { i: 0, push: false };
    const c = b % CYCLE;
    if (c < BACK) return { i: 0, push: false };
    if (c < FWD) return { i: 1 + Math.floor((c - BACK) / TIP), push: true };
    return { i: 3, push: c < FWD + 0.06 };
  }
  const broomAt = (i) => [SX + Math.cos(SWING[i]) * REACH, SY + Math.sin(SWING[i]) * REACH];
  // Each particle's path is worked out afresh every frame, so the push glides between spots and swells
  // slowly, while the figure itself still hops and sweeps in steps.
  const glide = (t, ph) => {
    const u = t / 2.6 + ph * 0.37, k = Math.floor(u), at = (j) => (((j % 3) + 3) % 3) - 1;
    return lerp(at(k - 1), at(k), smooth(0, 0.4, u - k));
  };
  const steady = (t, ph) => 1.3 + 0.5 * Math.sin(t * 2.1 + ph * 2.3);
  // Thin line work: an open head, one curve for the body, one line for the front leg, then whatever the
  // worker is doing with their arm. Everything moves in quick steps, like footage of a job sped up.
  const FIG = 1.1;
  const HAMMER = 0.5, SHOVE = 0.45; // seconds per blow, per shove
  const hammerUp = (t, ph) => frac(t / HAMMER + ph * 0.31) < 0.6;
  const shoving = (t, ph) => frac(t / SHOVE + ph * 0.43) < 0.5;
  function drawWorker(ctx, s, w) {
    const alpha = s.alpha ?? 1; if (alpha < 0.02) return;
    const d = s.d ?? (s.fx >= 0 ? 1 : -1), { t, ph, kind } = s, y = s.y, P = new Path2D();
    const x = s.x + (kind === "shove" && shoving(t, ph) ? d * 3 : 0);
    const X = (u) => x + d * u;
    if (kind === "shove") { // leaning into it
      P.moveTo(X(6), y - 19.5); P.quadraticCurveTo(X(1.5), y - 9, X(-10), y);
      P.moveTo(X(2.5), y - 9.5); P.lineTo(X(5), y);
      P.moveTo(X(8) + 3, y - 23.5); P.arc(X(8), y - 23.5, 3, 0, 6.283);
    } else {
      P.moveTo(X(0.5), y - 22); P.quadraticCurveTo(X(-0.6), y - 10.5, X(-5), y);
      P.moveTo(X(0.6), y - 11); P.lineTo(X(6), y);
      P.moveTo(X(0) + 3, y - 26.5); P.arc(X(0), y - 26.5, 3, 0, 6.283);
    }
    if (kind === "sweep") { // arm and broom, one piece, and the broom's head
      const i = swing(t, ph).i, a = SWING[i], ux = Math.cos(a), uy = Math.sin(a), [bx, by] = broomAt(i);
      P.moveTo(X(SX - ux * 5), y + SY - uy * 5); P.lineTo(X(bx), y + by);
      P.moveTo(X(bx - 4), y + by + 0.5); P.lineTo(X(bx + 4), y + by + 0.5);
    } else if (kind === "hose") { // arm out to the nozzle, the hose trailing back to the ground, and the spray
      P.moveTo(X(1), y - 19); P.lineTo(X(9), y - 15); P.lineTo(X(13), y - 16);
      P.moveTo(X(9), y - 15); P.quadraticCurveTo(X(-3), y - 5, X(-12), y);
      const k = Math.floor(t * 14 + ph * 3);
      for (let j = 0; j < 3; j++) {
        const a = (j - 1) * 0.22 + 0.06, r = 4 + (((k + j * 2) % 4) + 4) % 4 * 3.5;
        P.moveTo(X(13 + Math.cos(a) * r), y - 16 + Math.sin(a) * r);
        P.lineTo(X(13 + Math.cos(a) * (r + 2.5)), y - 16 + Math.sin(a) * (r + 2.5));
      }
    } else if (kind === "hammer") { // raised behind the head, then brought down in front, and the blow
      const up = hammerUp(t, ph), a = up ? -1.85 : 0.55, ux = Math.cos(a), uy = Math.sin(a);
      const hx = 1 + ux * 17, hy = -19 + uy * 17;
      P.moveTo(X(1), y - 19); P.lineTo(X(hx), y + hy);
      P.moveTo(X(hx - uy * 3.5), y + hy + ux * 3.5); P.lineTo(X(hx + uy * 3.5), y + hy - ux * 3.5);
      if (!up) { P.moveTo(X(hx + 4), y + hy - 4); P.lineTo(X(hx + 7), y + hy - 7); P.moveTo(X(hx + 5), y + hy + 1); P.lineTo(X(hx + 9), y + hy + 1); }
    } else if (kind === "shove") { // arm straight out, palm flat against the crowd
      P.moveTo(X(5), y - 17); P.lineTo(X(15), y - 18);
      P.moveTo(X(15), y - 20.5); P.lineTo(X(15), y - 15.5);
    }
    ctx.globalAlpha = alpha; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.save(); ctx.translate(s.x, y); ctx.scale(FIG, FIG); ctx.translate(-s.x, -y);
    ctx.strokeStyle = PAPER; ctx.lineWidth = 4; ctx.stroke(P);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.45; ctx.stroke(P);
    ctx.restore();
    if (s.name) {
      ctx.font = FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const tw = ctx.measureText(s.name).width, lx = clamp(s.x, tw / 2 + 4, w - tw / 2 - 4);
      ctx.fillStyle = PAPER; ctx.fillRect(lx - tw / 2 - 5, y + 5, tw + 10, 15);
      ctx.fillStyle = FAINT; ctx.fillText(s.name, Math.round(lx), Math.round(y + 13));
    }
    ctx.globalAlpha = 1;
  }
  // How hard each kind of work pushes. It swells and eases rather than snapping, because every particle's
  // path is worked out afresh each frame and a snap would make them all jump.
  const effort = {
    sweep: (t, ph) => steady(t, ph),
    hose: (t, ph) => 1.5 + 0.2 * Math.sin(t * 9 + ph),
    hammer: (t, ph) => 1 + 0.8 * Math.cos(6.283 * (t / HAMMER + ph * 0.31 - 0.8)),
    shove: (t, ph) => 1.2 + 0.6 * Math.cos(6.283 * (t / SHOVE + ph * 0.43 - 0.25)),
  };
  const textHalf = () => { const r = line.getBoundingClientRect(), c = canvas.getBoundingClientRect(); return [r.left - c.left + r.width / 2, r.width / 2]; };
  const randomEddy = (R, x, y, r) => ({ x, y, r, out: 0.18, ring: 0.6, rot: R() < 0.5 ? 1 : -1, k: 2 + ((R() * 8) | 0), petal: 0.25 + R() * 0.65, spiral: (R() - 0.5) * 0.6, spin: (R() - 0.5) * 1.6, ph: R() * 6.28 });

  function scene(sc) {
    const ctx = canvas.getContext("2d");
    // Time keeps the particles moving, and scrolling moves them on too, so the change happens as you scroll.
    const clock = () => (REDUCED ? 0 : performance.now() / 1000 + scroller.scrollTop * 0.0016);
    let w = 0, h = 0, parts = [];
    const v = [0, 0];
    const fit = () => {
      const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      sc.layout(w, h);
      const R = prng(sc.seed), n = Math.round(clamp((w * h) / 150, 1200, 6000));
      parts = Array.from({ length: n }, (_, i) => Object.assign(sc.particle(R, i), { size: 0.7 + R() * 0.9 }));
    };
    const draw = (t) => {
      const st = sc.state(t);
      const paths = Array.from({ length: BINS }, () => new Path2D());
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, w, h);
      const p0 = { x: 0, y: 0, phase: 0, per: 1 };
      for (const p of parts) {
        sc.start(p, st, p0);
        const a = frac(t / p0.per + p0.phase), alpha = Math.sin(Math.PI * a);
        if (alpha < 0.06) continue;
        const n = a * STEPS; // whole steps, then the part of the next one, so it glides rather than hops
        let x = p0.x, y = p0.y;
        for (let i = 0; i < n; i++) {
          v[0] = 0; v[1] = 0; sc.field(x, y, st, v);
          const m = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, n - i) * STEP;
          x += (v[0] / m) * s; y += (v[1] / m) * s;
        }
        const P = paths[Math.min(BINS - 1, (alpha * BINS) | 0)], r = p.size;
        if (sc.edge) x = sc.edge(x, r, st);
        P.moveTo(x + r, y); P.arc(x, y, r, 0, 6.283);
      }
      ctx.fillStyle = INK;
      for (let b = 0; b < BINS; b++) { ctx.globalAlpha = ((b + 1) / BINS) * 0.85; ctx.fill(paths[b]); }
      ctx.globalAlpha = 1;
      for (const s of sc.figures(st)) drawWorker(ctx, s, w);
    };
    fit();
    let vis = false, last = 0;
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(fig);
    addEventListener("resize", () => { fit(); draw(clock()); });
    if (REDUCED) { scrollTarget.addEventListener("scroll", () => { if (vis) draw(0); }, { passive: true }); draw(0); return; }
    const tick = (now) => { if (vis && now - last > 32) { last = now; draw(clock()); } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  // How far through the figure the reader is, 0 to 1; reduced motion gets three still stages instead.
  const stage = (v, n) => (REDUCED ? Math.min(n - 1, Math.floor(v * n)) / (n - 1) : v);

  // Everyone at work on one column: six workers down each side, each doing their own kind of work.
  const WORKERS = [
    ["Claude", -1, "sweep"], ["ChatGPT", 1, "hammer"],
    ["Copilot", -1, "hose"], ["Gemini", 1, "sweep"],
    ["Grok", -1, "hammer"], ["Meta AI", 1, "shove"],
    ["Mistral", -1, "shove"], ["Perplexity", 1, "hose"],
    ["DeepSeek", -1, "sweep"], ["Qwen", 1, "hammer"],
    ["Pi", -1, "hose"], ["Kimi", 1, "shove"],
  ];
  const PER_SIDE = WORKERS.length / 2, FIG_H = 58; // a figure and its name, top to bottom
  let W, H, cx, hw, eddies;
  scene({
    seed: 23,
    layout(w, h) {
      W = w; H = h; [cx, hw] = textHalf();
      const R = prng(5), narrow = w < 600, cols = narrow ? 2 : 4, rows = narrow ? 4 : 3, r = Math.min(w, h) * 0.1;
      eddies = [];
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) eddies.push(randomEddy(R, ((i + 0.5 + (R() - 0.5) * 0.5) / cols) * w, ((j + 0.5 + (R() - 0.5) * 0.4) / rows) * h, r));
    },
    particle(R) { const y = R() * (H + 60) - 30; return { x: R() * W, y, ph: R(), per: 3.5 + R() * 3, sync: frac((y / H) * 1.5) }; },
    state(t) {
      const top = fig.getBoundingClientRect().top - viewTop();
      const p = stage(clamp(-top / (fig.offsetHeight - scroller.clientHeight), 0, 1), 3);
      const e = smooth(0.08, 0.85, p), late = smooth(0.75, 0.95, p), edge = lerp(W * 0.44, hw, e), a = smooth(0.04, 0.3, p);
      // They stand at the edge of what's allowed, which narrows as you scroll, and push back in. Each hops
      // between spots now and then, never far enough to reach the next worker on that side.
      const gap = (0.88 * H) / PER_SIDE, hop = clamp((gap - FIG_H) / 2, 0, 0.025 * H);
      const men = WORKERS.map(([name, side, kind], i) => {
        const j = i >> 1, base = (0.06 + (0.88 * (j + (side < 0 ? 0.25 : 0.75))) / PER_SIDE) * H;
        const y = base + hop * spot(t, i), py = base + hop * glide(t, i);
        return { x: cx + side * (edge + 26), y: y + 14, fx: -side, fy: 0, t, ph: i, alpha: a, name, kind,
          push: { x: cx + side * (edge + 4), y: py, r: gap * 0.5, fx: -side, fy: 0.15, k: a * (1 - late) * effort[kind](t, i) } }; // once everyone is in, there's nothing left to push
      });
      return { t, p, e, late, men };
    },
    // The further down, the more of everyone is drawn into the column, and the more they move as one.
    start(p, st, o) {
      const e = st.e;
      o.x = lerp(p.x, cx + (p.x - cx) * (hw / (W / 2)), Math.pow(e, 1.6)); o.y = p.y;
      o.phase = lerp(p.ph, p.sync, e * e); o.per = lerp(p.per, 4.5, e);
    },
    field(x, y, st, v) {
      const e = st.e, f = 1 - e;
      if (f > 0.01) { for (const n of eddies) eddy(n, x, y, st.t, v, f); drift(x, y, st.t, v, 0.12 * f); }
      if (e > 0.01) {
        const dx = x - cx, ad = Math.abs(dx);
        v[0] += e * (ad < hw ? (-dx / hw) * 0.08 : -Math.sign(dx) * 0.5);
        v[1] += e;
        if (ad > hw * 0.8) v[0] += Math.sign(dx) * 0.75 * e * (1 - st.late); // still trying to get out, until there's no trying left
      }
      for (const m of st.men) broom(m.push, x, y, v, 2.2);
    },
    // At the end the column's sides are straight, exactly as wide as the line below.
    edge: (x, r, st) => lerp(x, clamp(x, cx - hw + r, cx + hw - r), st.late),
    figures: (st) => st.men,
  });
})();
