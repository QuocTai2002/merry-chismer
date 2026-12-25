// Bầu trời đêm tối ưu hiệu năng 60/120fps: dùng offscreen sprite thay vì tạo mới radialGradient mỗi frame & tự tạm dừng khi ẩn tab
export function startSnow(canvas) {
  const ctx = canvas.getContext("2d", { alpha: true });
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const colors = ["255,216,135", "255,165,200", "165,215,255"];
  let w = 0, h = 0, flakes = [], bokeh = [], density = 1;
  let px = 0, py = 0, tx = 0, ty = 0;
  let rafId = 0, paused = document.hidden;

  // Pre-render sprite hạt tuyết mờ & 3 sprite bokeh để vẽ bằng GPU drawImage (0 cấp phát bộ nhớ trong vòng lặp)
  function makeRadialSprite(size, stops) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const gctx = c.getContext("2d");
    const half = size / 2;
    const g = gctx.createRadialGradient(half, half, 0, half, half, half);
    for (const [pos, col] of stops) g.addColorStop(pos, col);
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, size, size);
    return c;
  }

  const flakeSprite = makeRadialSprite(32, [
    [0, "rgba(255,255,255,1)"],
    [0.55, "rgba(240,248,255,0.55)"],
    [1, "rgba(255,255,255,0)"],
  ]);

  const bokehSprites = colors.map((rgb) =>
    makeRadialSprite(64, [
      [0, `rgba(${rgb},1)`],
      [0.6, `rgba(${rgb},0.45)`],
      [1, `rgba(${rgb},0)`],
    ])
  );

  const COLS = 84;
  let pile = new Float32Array(COLS), puffs = [], piling = true;
  const PILE_MAX = 26;

  const baseFloor = (i) => {
    const t = i / (COLS - 1);
    return 14 + 6 * Math.sin(t * Math.PI * 2.1 + 0.4) + 3 * Math.cos(t * Math.PI * 4.2);
  };

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener("resize", resize, { passive: true });

  addEventListener("pointermove", (e) => { tx = e.clientX / w - 0.5; ty = e.clientY / h - 0.5; }, { passive: true });
  addEventListener("deviceorientation", (e) => {
    if (e.gamma == null) return;
    tx = Math.max(-1, Math.min(1, e.gamma / 30)) * 0.4;
    ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * 0.4;
  }, { passive: true });

  const nB = reduce ? 8 : 16;
  for (let i = 0; i < nB; i++) {
    const z = Math.random();
    bokeh.push({
      x: Math.random(), y: Math.random(), z,
      r: 3 + z * z * 28, a: 0.08 + (1 - z) * 0.2,
      ci: (Math.random() * colors.length) | 0,
      t: Math.random() * 6.28, sp: 0.004 + Math.random() * 0.01,
      vy: -(0.00004 + z * 0.00018),
    });
  }
  bokeh.sort((a, b) => a.z - b.z);

  const stars = Array.from({ length: reduce ? 24 : 52 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.72,
    r: Math.random() * 1.05 + 0.25,
    t: Math.random() * 6.28,
    sp: 0.006 + Math.random() * 0.018,
  }));

  let shooting = [];
  let shootTimer = 0;
  const spawnShoot = () => {
    if (!reduce && !paused && shooting.length < 2) {
      shooting.push({
        x: Math.random() * w * 0.75 + w * 0.2,
        y: Math.random() * h * 0.32,
        vx: -(5.5 + Math.random() * 4.5),
        vy: 2.6 + Math.random() * 2.4,
        life: 1,
        len: 105 + Math.random() * 95,
        c: colors[(Math.random() * colors.length) | 0],
      });
    }
    shootTimer = setTimeout(spawnShoot, 2800 + Math.random() * 3400);
  };
  spawnShoot();

  const makeFlake = () => {
    const z = Math.random();
    return {
      x: Math.random() * w, y: Math.random() * -h, z,
      r: 0.8 + z * z * 3.8, s: 0.28 + z * 1.05, d: Math.random() * 6.28,
      sw: 0.25 + Math.random() * 0.65, rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 0.018, crystal: z > 0.84 && Math.random() < 0.45,
    };
  };

  let wind = 0, windT = 0;
  const drawCrystal = (x, y, r, rot, a) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = `rgba(235,245,255,${a})`;
    ctx.lineWidth = 1;
    ctx.lineCap = "round";
    for (let k = 0; k < 6; k++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.28, -r * 0.8);
      ctx.moveTo(0, -r * 0.55); ctx.lineTo(-r * 0.28, -r * 0.8);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawPile = () => {
    let maxH = 0;
    for (let i = 0; i < COLS; i++) {
      const th = (piling ? baseFloor(i) : 0) + pile[i];
      if (th > maxH) maxH = th;
    }
    if (maxH < 0.5) return;
    const cw = w / (COLS - 1);
    const fade = piling ? 1 : Math.min(1, maxH / 12);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let i = 0; i < COLS; i++) {
      const x = i * cw;
      const y = h - ((piling ? baseFloor(i) : 0) + pile[i]);
      if (i === 0) ctx.lineTo(x, y);
      else {
        const px0 = (i - 1) * cw;
        const py0 = h - ((piling ? baseFloor(i - 1) : 0) + pile[i - 1]);
        ctx.quadraticCurveTo(px0, py0, (px0 + x) * 0.5, (py0 + y) * 0.5);
      }
    }
    ctx.lineTo(w, h - ((piling ? baseFloor(COLS - 1) : 0) + pile[COLS - 1]));
    ctx.lineTo(w, h);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, h - maxH - 4, 0, h);
    g.addColorStop(0, `rgba(255,255,255,${0.96 * fade})`);
    g.addColorStop(0.55, `rgba(230,240,252,${0.94 * fade})`);
    g.addColorStop(1, `rgba(188,208,235,${0.98 * fade})`);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  };

  const base = reduce ? 18 : Math.min(78, Math.floor(w / 4.6));

  const tick = () => {
    if (paused) return;
    px += (tx - px) * 0.05;
    py += (ty - py) * 0.05;
    ctx.clearRect(0, 0, w, h);

    for (const s of stars) {
      s.t += s.sp;
      ctx.fillStyle = `rgba(255,255,255,${0.2 + 0.55 * Math.abs(Math.sin(s.t))})`;
      ctx.beginPath();
      ctx.arc(s.x * w - px * 5, s.y * h - py * 5, s.r, 0, 7);
      ctx.fill();
    }

    ctx.globalCompositeOperation = "lighter";
    shooting = shooting.filter((s) => s.life > 0);
    for (const s of shooting) {
      s.x += s.vx; s.y += s.vy; s.life -= 0.014;
      const m = Math.hypot(s.vx, s.vy), ex = s.x - (s.vx / m) * s.len, ey = s.y - (s.vy / m) * s.len;
      const g = ctx.createLinearGradient(s.x, s.y, ex, ey);
      g.addColorStop(0, `rgba(255,255,255,${s.life * 0.9})`);
      g.addColorStop(0.25, `rgba(${s.c},${s.life * 0.65})`);
      g.addColorStop(1, `rgba(${s.c},0)`);
      ctx.strokeStyle = g; ctx.lineWidth = 1.8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(ex, ey); ctx.stroke();
    }

    for (const b of bokeh) {
      b.t += b.sp; b.y += b.vy;
      if (b.y < -0.1) { b.y = 1.1; b.x = Math.random(); }
      const depth = 10 + b.z * 50;
      const x = b.x * w - px * depth, y = b.y * h - py * depth;
      ctx.globalAlpha = b.a * (0.65 + 0.35 * Math.sin(b.t));
      const d = b.r * 2;
      ctx.drawImage(bokehSprites[b.ci], x - b.r, y - b.r, d, d);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    const target = base * density;
    while (flakes.length < target) flakes.push(makeFlake());
    if (flakes.length > target) flakes.length = Math.floor(target);
    windT += 0.003;
    wind = Math.sin(windT) * 0.5 + Math.sin(windT * 2.5) * 0.25;
    for (const f of flakes) {
      f.d += 0.012; f.rot += f.vr;
      f.y += f.s; f.x += Math.sin(f.d) * f.sw + wind * (0.28 + f.z);
      if (f.y > h + 10) { f.y = -10; f.x = Math.random() * w; }
      if (f.x > w + 10) f.x = -10; else if (f.x < -10) f.x = w + 10;
      if (piling) {
        const ci = Math.max(0, Math.min(COLS - 1, Math.round((f.x / w) * (COLS - 1))));
        const surfY = h - (baseFloor(ci) + pile[ci]);
        if (f.y >= surfY) {
          if (pile[ci] < PILE_MAX) {
            const add = 0.22 + f.r * 0.3;
            pile[ci] += add;
            if (ci > 0) pile[ci - 1] += add * 0.55;
            if (ci < COLS - 1) pile[ci + 1] += add * 0.55;
            if (puffs.length < 32 && f.z > 0.5) {
              puffs.push({ x: f.x, y: surfY, vx: (Math.random() - 0.5) * 0.9, vy: -(0.35 + Math.random() * 0.7), life: 1 });
            }
          }
          f.y = -10; f.x = Math.random() * w; continue;
        }
      }
      const depth = 10 + f.z * 45, x = f.x - px * depth, y = f.y - py * depth;
      const a = 0.35 + f.z * 0.55;
      if (f.crystal) { drawCrystal(x, y, f.r * 2.1, f.rot, a); continue; }
      ctx.globalAlpha = a;
      const d = f.r * 2;
      ctx.drawImage(flakeSprite, x - f.r, y - f.r, d, d);
    }
    ctx.globalAlpha = 1;

    puffs = puffs.filter((p) => p.life > 0);
    for (const p of puffs) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.life -= 0.045;
      ctx.fillStyle = `rgba(255,255,255,${p.life * 0.75})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.2, 0, 7); ctx.fill();
    }

    for (let i = 1; i < COLS - 1; i++) pile[i] += ((pile[i - 1] + pile[i + 1]) / 2 - pile[i]) * 0.035;
    if (!piling) for (let i = 0; i < COLS; i++) pile[i] *= 0.92;
    drawPile();

    rafId = requestAnimationFrame(tick);
  };

  document.addEventListener("visibilitychange", () => {
    paused = document.hidden;
    if (!paused) {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    }
  });

  if (!paused) rafId = requestAnimationFrame(tick);
  return { setDensity: (v) => (density = v), setPiling: (v) => (piling = v), clearTimer: () => clearTimeout(shootTimer) };
}
