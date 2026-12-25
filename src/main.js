import confetti from "canvas-confetti";
import { story as S } from "./data/story.js";
import { startSnow } from "./snow.js";

const $ = (q, el = document) => el.querySelector(q);
const app = $("#app");
const snow = startSnow($("#snow"));
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const prologueLines = S.prologue;
const N = S.memories.length;

app.innerHTML = `
<section class="stage gift" id="gift" tabindex="-1">
  <div class="deco" aria-hidden="true">
    <svg class="moon-svg" viewBox="0 0 64 64">
      <defs>
        <radialGradient id="mGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fff6d6" stop-opacity=".45"/>
          <stop offset="100%" stop-color="#fff6d6" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#mGlow)"/>
      <path d="M39 14A18 18 0 1 0 50 43 14.5 14.5 0 0 1 39 14Z" fill="#fff6dc"/>
    </svg>

    <div class="herd">
      <picture>
        <source srcset="/deco/reindeer-run-3.webp" type="image/webp" />
        <img class="deer-anim d-tail" src="/deco/reindeer-run.gif" width="220" height="156" alt="" />
      </picture>
      <picture>
        <source srcset="/deco/reindeer-run-2.webp" type="image/webp" />
        <img class="deer-anim d-mid" src="/deco/reindeer-run.gif" width="220" height="156" alt="" />
      </picture>
      <picture>
        <source srcset="/deco/reindeer-run-1.webp" type="image/webp" />
        <img class="deer-anim d-lead" src="/deco/reindeer-run.gif" width="220" height="156" alt="" />
      </picture>
    </div>

    <div class="footer-snow">
      <svg class="drift" viewBox="0 0 400 72" preserveAspectRatio="none">
        <defs>
          <linearGradient id="snBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#7f99c2" stop-opacity=".7"/>
            <stop offset="1" stop-color="#4e658d" stop-opacity=".95"/>
          </linearGradient>
          <linearGradient id="snFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#d2e2f7"/>
            <stop offset=".55" stop-color="#a5bee0"/>
            <stop offset="1" stop-color="#7e97bf"/>
          </linearGradient>
        </defs>
        <path d="M0 36 C70 18 140 34 210 26 S330 14 400 28 V72 H0Z" fill="url(#snBack)"/>
        <path d="M0 46 C65 32 130 44 200 38 S320 28 400 42 V72 H0Z" fill="url(#snFront)"/>
      </svg>
      <img class="art a-gift g-left" src="/deco/hero-gift.webp" width="498" height="504" alt="" />
      <img class="art a-tree" src="/deco/tree.webp" width="286" height="422" alt="" />
      <img class="art a-gift g-right" src="/deco/hero-gift.webp" width="498" height="504" alt="" />
    </div>
  </div>

  <div class="hero-center">
    <p class="eyebrow">25 · 12 · Christmas Story</p>
    <h1 class="script title">Merry Christmas</h1>
    <div class="box" role="button" tabindex="0" aria-label="Chạm để mở hộp quà Giáng sinh">
      <img src="/deco/hero-gift.webp" alt="Hộp quà Giáng sinh" width="498" height="504" fetchpriority="high" decoding="async" />
    </div>
    <p class="hint">Chạm nhẹ vào hộp quà để bắt đầu</p>
  </div>
</section>

<section class="stage act-prologue" id="actPrologue" tabindex="-1" hidden>
  <article class="prologue-card" aria-label="Thiệp chúc Giáng sinh mở đầu" aria-live="polite">
    <div class="prologue-safe-box">
      <div class="prologue-lines" id="prologueLines"></div>
    </div>
  </article>

  <button class="ghost-btn" id="skipPrologue" type="button">Đến vòng xoay kỷ niệm ›</button>
</section>

<section class="stage act-carousel" id="actCarousel" tabindex="-1" hidden>
  <header class="carousel-head">
    <p class="badge-pill">✦ &nbsp; Christmas Memories &nbsp; ✦</p>
    <h2 class="script sub-title">Hành trình của chúng mình</h2>
  </header>

  <div class="scene3d" id="scene3d" aria-label="Vòng xoay 3D các bức ảnh kỷ niệm">
    <div class="ring3d" id="ring3d">
      ${S.memories.map((m, i) => `
        <figure class="block3d" data-idx="${i}">
          <div class="block-frame">
            <img src="${m.photo}" alt="${m.title}" width="432" height="540" ${i === 0 ? "" : 'fetchpriority="low" loading="lazy"'} decoding="async" />
          </div>
        </figure>
      `).join("")}
    </div>
  </div>

  <div class="caption-card" id="captionCard" aria-live="polite">
    <span class="step-count" id="stepCount">Khoảnh khắc 1 / ${N}</span>
    <h3 class="cap-title" id="capTitle">${S.memories[0].title}</h3>
    <p class="cap-text" id="capText">${S.memories[0].caption}</p>
  </div>

  <div class="carousel-bar">
    <button class="pill-btn" id="toggleSpin" type="button">Tạm dừng xoay</button>
    <button class="pill-btn gold" id="toCardBtn" type="button">Mở thiệp Giáng sinh</button>
  </div>
</section>

<section class="stage act-card" id="actCard" tabindex="-1" hidden>
  <div class="envelope-stage" id="envelopeStage">
    <div class="neat-envelope" id="neatEnvelope" role="button" tabindex="0" aria-label="Chạm vào phong bì để mở thiệp Giáng sinh">
      <div class="env-back"></div>
      <div class="env-card-peek" id="envCardPeek">
        <span class="peek-title">Merry Christmas</span>
      </div>
      <div class="env-pocket"></div>
      <div class="env-flap"></div>
      <div class="env-seal">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
      </div>
    </div>
    <p class="env-caption" id="envCaption">Một tấm thiệp nhỏ gửi đến em — Chạm để mở</p>
  </div>

  <article class="fullscreen-card" id="fullscreenCard" hidden>
    <div class="final-canva-board" id="finalCanvaBoard">
      <div class="final-simple-content">
        <header class="final-recipient top-item" data-order="0">
          <p class="script final-merry">Merry Christmas</p>
          <h2 class="full-name-line">${S.herFullName}</h2>
        </header>

        <div class="final-letter-body">
          ${S.letter.map((p, i) => `<p class="final-line top-item" data-order="${i + 1}">${p}</p>`).join("")}
        </div>

        <footer class="final-sender top-item" data-order="${S.letter.length + 1}">
          <span class="sender-label">Người gửi: <strong>${S.senderRole}</strong> ❤️</span>
          <div class="sig-wrap" aria-label="Chữ ký ${S.signatureName}">
            <span class="sig-hand">${S.signatureName}</span>
            <svg class="sig-swash" viewBox="0 0 220 24" fill="none" aria-hidden="true">
              <path d="M8 16 C62 5, 138 5, 204 12 C176 18, 118 20, 74 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </div>
        </footer>
      </div>

      <div class="final-bottom-bar top-item" data-order="${S.letter.length + 2}">
        <button class="pill-btn" id="backCarousel" type="button">Ngắm lại vòng ảnh</button>
        <button class="pill-btn gold" id="replayAll" type="button">Xem lại từ đầu</button>
      </div>
    </div>
  </article>
</section>
`;

// --- Đạo diễn nhạc nền: trì hoãn tải MP3 tới lúc trình duyệt rảnh để không tranh băng thông ảnh LCP đầu trang
const audio = new Audio(S.music);
audio.preload = "none";
let fadeRaf = 0, jumping = false;

const warmAssetsWhenIdle = () => {
  audio.preload = "auto";
  audio.load();
  const c1 = new Image();
  c1.decoding = "async";
  c1.src = "/deco/canva-card.webp";
};
if ("requestIdleCallback" in window) requestIdleCallback(warmAssetsWhenIdle, { timeout: 1200 });
else setTimeout(warmAssetsWhenIdle, 650);

// Giải mã sẵn 14 ảnh vòng xoay & phông thiệp cuối trong nền khi đang đọc thiệp mở đầu để xoay 3D mượt 0 khựng
let galleryWarmed = false;
function warmGalleryTextures() {
  if (galleryWarmed) return;
  galleryWarmed = true;
  document.querySelectorAll(".block-frame img").forEach((img) => {
    img.loading = "eager";
    img.decode?.().catch(() => {});
  });
  const c2 = new Image();
  c2.decoding = "async";
  c2.src = "/deco/xmas-tree-bg.webp";
}

function fadeVol(to, ms, done) {
  cancelAnimationFrame(fadeRaf);
  const from = audio.volume, t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / ms);
    audio.volume = Math.max(0, Math.min(1, from + (to - from) * p));
    if (p < 1) fadeRaf = requestAnimationFrame(step);
    else if (done) done();
  };
  fadeRaf = requestAnimationFrame(step);
}

function cueTo(sec) {
  if (audio.paused || jumping) return;
  jumping = true;
  fadeVol(0.08, 320, () => {
    audio.currentTime = sec;
    fadeVol(0.85, 850, () => (jumping = false));
  });
}

audio.addEventListener("timeupdate", () => {
  if (jumping || audio.paused) return;
  const t = audio.currentTime;
  if (t >= 85.6 && t < 88.7) cueTo(88.8);
  else if (t >= 179.5) cueTo(28.2);
});

const musicBtn = $("#music");
musicBtn.onclick = () => {
  if (audio.paused) audio.play().catch(() => {});
  else audio.pause();
  musicBtn.classList.toggle("off", audio.paused);
};

// --- Chuyển màn mượt với View Transition API + định tuyến focus chuẩn trợ năng
function switchStage(fromEl, toEl, onReady) {
  const apply = () => {
    fromEl.hidden = true;
    toEl.hidden = false;
    scrollTo(0, 0);
    if (onReady) onReady();
  };
  if (!document.startViewTransition || reduceMotion) {
    apply();
    toEl.focus({ preventScroll: true });
    return;
  }
  const vt = document.startViewTransition(apply);
  vt.finished.finally(() => {
    toEl.focus({ preventScroll: true });
  });
}

// --- Màn 0 -> Màn 1: Khung thiệp Canva mở đầu, chữ cháy sáng nằm trọn trong vùng an toàn
const gift = $("#gift");
const actPrologue = $("#actPrologue");
const actCarousel = $("#actCarousel");
const actCard = $("#actCard");

let prologueTimers = [];
let prologueAborted = false;

function clearPrologueTimers() {
  prologueTimers.forEach(clearTimeout);
  prologueTimers = [];
}

function spawnWordEmbers(wordEl) {
  if (reduceMotion) return;
  const rect = wordEl.getBoundingClientRect();
  if (!rect.width) return;
  for (let k = 0; k < 2; k++) {
    const sp = document.createElement("i");
    sp.className = "ember-dot";
    sp.style.left = `${rect.left + Math.random() * rect.width}px`;
    sp.style.top = `${rect.top + rect.height * 0.45}px`;
    sp.style.setProperty("--dx", `${(Math.random() - 0.5) * 24}px`);
    sp.style.setProperty("--dy", `${-(12 + Math.random() * 20)}px`);
    document.body.appendChild(sp);
    setTimeout(() => sp.remove(), 720);
  }
}

function burstLineSpark(lineEl) {
  if (reduceMotion) return;
  const rect = lineEl.getBoundingClientRect();
  const yNorm = rect.height ? Math.min(0.85, Math.max(0.2, (rect.top + rect.height * 0.5) / innerHeight)) : 0.46;
  confetti({
    particleCount: 22,
    spread: 360,
    startVelocity: 15,
    decay: 0.92,
    gravity: 0.36,
    ticks: 88,
    scalar: 0.7,
    shapes: ["star", "circle"],
    origin: { x: 0.5, y: yNorm },
    colors: ["#FFD978", "#FFF4C7", "#FFB347", "#FFE299"],
  });
}

function startPrologue() {
  prologueAborted = false;
  clearPrologueTimers();
  warmGalleryTextures();
  const box = $("#prologueLines");

  const lineRows = prologueLines.map((text) => {
    const p = document.createElement("p");
    p.className = "p-row";
    const words = text.trim().split(/\s+/);
    const spans = words.map((w) => {
      const s = document.createElement("span");
      s.className = "flare-word";
      s.textContent = w;
      p.append(s, " ");
      return s;
    });
    return { p, spans };
  });

  // Thay thế con nguyên tử bằng replaceChildren() thay vì innerHTML = "" (chuẩn Modern Web Guidance & Trusted Types)
  box.replaceChildren(...lineRows.map((row) => row.p));

  let lineIdx = 0;
  const wordStepMs = reduceMotion ? 35 : 130;
  const pauseBetweenLinesMs = 2100;

  const runNextLine = () => {
    if (prologueAborted) return;
    if (lineIdx >= lineRows.length) {
      const tDone = setTimeout(() => goToCarousel(true), 3400);
      prologueTimers.push(tDone);
      return;
    }

    const { p, spans } = lineRows[lineIdx++];
    p.classList.add("row-active");

    spans.forEach((sp, wi) => {
      const tw = setTimeout(() => {
        if (prologueAborted) return;
        sp.classList.add("ignited");
        if (wi % 2 === 0) spawnWordEmbers(sp);
      }, wi * wordStepMs);
      prologueTimers.push(tw);
    });

    const lineFinishMs = spans.length * wordStepMs + 420;
    const tSpark = setTimeout(() => {
      if (prologueAborted) return;
      burstLineSpark(p);
    }, Math.min(lineFinishMs, 400));
    prologueTimers.push(tSpark);

    const tNext = setTimeout(runNextLine, lineFinishMs + pauseBetweenLinesMs);
    prologueTimers.push(tNext);
  };

  const tStart = setTimeout(runNextLine, 420);
  prologueTimers.push(tStart);
}

$("#skipPrologue").onclick = () => goToCarousel(true);

const openGift = () => {
  if (gift.classList.contains("open")) return;
  gift.classList.add("open");
  snow.setPiling(false);
  audio.volume = 0.05;
  audio.currentTime = 48.8;
  audio.play().then(() => fadeVol(0.85, 1200)).catch(() => {});
  musicBtn.hidden = false;

  confetti({
    particleCount: 110,
    spread: 75,
    origin: { y: 0.58 },
    colors: ["#B3001B", "#F4C95D", "#fff6e5", "#ff9ac1"],
  });

  setTimeout(() => {
    switchStage(gift, actPrologue, startPrologue);
  }, 950);
};

$(".box").onclick = openGift;
$(".box").onkeydown = (e) => (e.key === "Enter" || e.key === " ") && openGift();

// --- Màn 2: Khối 3D Carousel Block xoay tròn 14 ảnh kỷ niệm (Compositor-only transform & opacity mỗi frame)
const ringEl = $("#ring3d");
const blocks = Array.from(document.querySelectorAll(".block3d"));
const stepDeg = 360 / N;

let angle = 0;
let autoSpin = !reduceMotion;
let dragging = false;
let dragStartX = 0;
let dragStartAngle = 0;
let velocity = 0;
let lastMoveX = 0;
let lastMoveT = 0;
let spunTotal = 0;
let carouselActive = false;
let cardSent = false;
let activeIdx = -1;
let carouselRaf = 0;
let lastFrameT = 0;
let cachedRadius = 0;

function updateRadius() {
  cachedRadius = Math.max(395, Math.min(520, Math.round(innerWidth * 1.04)));
}
updateRadius();
addEventListener("resize", () => {
  updateRadius();
  if (carouselActive) layoutBlocks();
}, { passive: true });

function layoutBlocks() {
  const r = cachedRadius;
  const norm = (((-angle) % 360) + 360) % 360;
  const front = Math.round(norm / stepDeg) % N;

  if (front !== activeIdx) {
    activeIdx = front;
    const m = S.memories[front];
    $("#stepCount").textContent = `Khoảnh khắc ${front + 1} / ${N}`;
    $("#capTitle").textContent = m.title;
    $("#capText").textContent = m.caption;
  }

  ringEl.style.transform = `translateZ(${-r}px) rotateY(${angle.toFixed(2)}deg)`;

  for (let i = 0; i < N; i++) {
    const itemDeg = i * stepDeg;
    let diffDeg = (itemDeg + angle) % 360;
    if (diffDeg > 180) diffDeg -= 360;
    if (diffDeg < -180) diffDeg += 360;
    const slotDist = Math.abs(diffDeg) / stepDeg;

    const el = blocks[i];
    let sc = 0.74;
    let zExtra = 0;
    let op = 0;

    if (slotDist <= 1) {
      const t = 1 - slotDist;
      sc = 0.8 + t * 0.36;
      zExtra = t * 48;
      op = 0.46 + t * 0.54;
    } else if (slotDist < 2.35) {
      const t = (slotDist - 1) / 1.35;
      sc = 0.8 - t * 0.12;
      op = 0.46 * (1 - t);
    }

    // Chỉ cập nhật transform & opacity trên luồng GPU Compositor; hiệu ứng mờ 2 bên dùng class CSS được GPU cache
    el.style.transform = `rotateY(${itemDeg.toFixed(2)}deg) translateZ(${(r + zExtra).toFixed(1)}px) scale(${sc.toFixed(3)})`;
    el.style.opacity = op.toFixed(2);
    el.style.pointerEvents = op > 0.2 ? "auto" : "none";
    el.classList.toggle("is-front", i === front);
  }
}

function spinLoop(now) {
  if (!carouselActive) return;
  const dt = lastFrameT ? Math.min(0.05, (now - lastFrameT) / 1000) : 0.016;
  lastFrameT = now;

  if (!dragging) {
    if (Math.abs(velocity) > 0.05) {
      angle += velocity;
      spunTotal += Math.abs(velocity);
      velocity *= 0.93;
    } else if (autoSpin) {
      const d = 13.5 * dt;
      angle -= d;
      spunTotal += d;
    }
  }

  layoutBlocks();

  if (!cardSent && autoSpin && !dragging && spunTotal >= 364) {
    cardSent = true;
    setTimeout(() => {
      if (carouselActive) goToCard();
    }, 900);
  }

  carouselRaf = requestAnimationFrame(spinLoop);
}

function goToCarousel(resetTour = true) {
  prologueAborted = true;
  clearPrologueTimers();
  warmGalleryTextures();
  const currentStage = !actPrologue.hidden ? actPrologue : !actCard.hidden ? actCard : gift;
  switchStage(currentStage, actCarousel, () => {
    carouselActive = true;
    ringEl.classList.add("is-spinning");
    lastFrameT = 0;
    if (resetTour) {
      angle = 0;
      spunTotal = 0;
      cardSent = false;
    } else {
      cardSent = true;
    }
    layoutBlocks();
    cancelAnimationFrame(carouselRaf);
    carouselRaf = requestAnimationFrame(spinLoop);
  });
}

const scene3d = $("#scene3d");
let pointerMoved = 0;

scene3d.addEventListener("pointerdown", (e) => {
  dragging = true;
  pointerMoved = 0;
  dragStartX = lastMoveX = e.clientX;
  dragStartAngle = angle;
  lastMoveT = performance.now();
  velocity = 0;
  scene3d.setPointerCapture(e.pointerId);
});

scene3d.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const dx = e.clientX - dragStartX;
  pointerMoved = Math.max(pointerMoved, Math.abs(dx));
  angle = dragStartAngle + dx * 0.32;
  const now = performance.now();
  const dt = Math.max(8, now - lastMoveT);
  velocity = ((e.clientX - lastMoveX) * 0.32) / (dt / 16);
  lastMoveX = e.clientX;
  lastMoveT = now;
});

const endDrag = (e) => {
  if (!dragging) return;
  dragging = false;
  if (pointerMoved < 7) {
    const card = document.elementFromPoint(e.clientX, e.clientY)?.closest(".block3d");
    if (card) {
      const idx = +card.dataset.idx;
      if (idx === activeIdx) openLightbox(idx);
      else {
        angle = -idx * stepDeg;
        velocity = 0;
      }
    }
  }
};
scene3d.addEventListener("pointerup", endDrag);
scene3d.addEventListener("pointercancel", () => (dragging = false));

const toggleSpinBtn = $("#toggleSpin");
toggleSpinBtn.onclick = () => {
  autoSpin = !autoSpin;
  toggleSpinBtn.textContent = autoSpin ? "Tạm dừng xoay" : "Tiếp tục xoay";
};

$("#toCardBtn").onclick = () => goToCard();

// --- Lightbox <dialog> chuẩn Top-Layer Animation + Fallback đóng mượt cho Safari/Firefox
const lb = $("#lightbox");
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) return false;
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay();
}

async function closeTopLayer(dialogEl) {
  if (!dialogEl.open) return;
  if (!supportsTopLayerExit()) {
    dialogEl.setAttribute("data-closing", "");
    const animations = dialogEl.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400)),
      ]);
    }
    if (!dialogEl.hasAttribute("data-closing")) return;
    dialogEl.removeAttribute("data-closing");
  }
  dialogEl.close();
}

function openLightbox(idx) {
  const m = S.memories[idx];
  $("img", lb).src = m.photo;
  $("img", lb).alt = m.title;
  $("#lbCap").textContent = `${m.title} — ${m.caption}`;
  lb.showModal();
}

$("#lbClose").onclick = () => closeTopLayer(lb);
lb.addEventListener("cancel", (e) => {
  e.preventDefault();
  closeTopLayer(lb);
});

// Fallback light-dismiss cho trình duyệt chưa hỗ trợ thuộc tính closedby="any" (Safari)
if (!("closedBy" in HTMLDialogElement.prototype)) {
  lb.addEventListener("click", (event) => {
    if (event.target !== lb) return;
    const rect = lb.getBoundingClientRect();
    const inside =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;
    if (!inside) closeTopLayer(lb);
  });
}

// --- Màn 3: Phong bì chỉn chu -> mở nắp -> thiệp trượt lên -> Shared Element View Transition phóng to toàn màn hình
let cardStepTimers = [];
let envelopeBusy = false;

function clearCardTimers() {
  cardStepTimers.forEach(clearTimeout);
  cardStepTimers = [];
}

function celebrateCard() {
  snow.setDensity(2.0);
  const ct = audio.currentTime;
  if (!((ct >= 88.5 && ct <= 125) || (ct >= 163 && ct <= 178))) cueTo(88.8);

  if (reduceMotion) return;
  const end = Date.now() + 2200;
  (function frame() {
    confetti({ particleCount: 3, angle: 62, spread: 52, origin: { x: 0, y: 0.72 }, colors: ["#F4C95D", "#ff9ac1", "#fff"] });
    confetti({ particleCount: 3, angle: 118, spread: 52, origin: { x: 1, y: 0.72 }, colors: ["#F4C95D", "#ff9ac1", "#fff"] });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

function startFinalCardLines() {
  const fullCard = $("#fullscreenCard");
  const items = Array.from(fullCard.querySelectorAll(".top-item"));
  items.forEach((el) => el.classList.remove("shown", "draw-sig"));

  const stepGap = reduceMotion ? 100 : 1400;
  items.forEach((el) => {
    const ord = +(el.dataset.order || 0);
    const t = setTimeout(() => {
      el.classList.add("shown");
      if (el.classList.contains("final-sender")) {
        const tSig = setTimeout(() => el.classList.add("draw-sig"), 420);
        cardStepTimers.push(tSig);
      }
    }, 280 + ord * stepGap);
    cardStepTimers.push(t);
  });
}

function openEnvelopeSequence() {
  if (envelopeBusy) return;
  envelopeBusy = true;
  const env = $("#neatEnvelope");
  const peek = $("#envCardPeek");
  const envStage = $("#envelopeStage");
  const fullCard = $("#fullscreenCard");
  const board = $("#finalCanvaBoard");

  env.classList.add("is-flap-open");
  $("#envCaption").style.opacity = "0";

  const tRise = setTimeout(() => {
    env.classList.add("is-card-rising");
  }, reduceMotion ? 80 : 480);

  const tExpand = setTimeout(() => {
    const expandDOM = () => {
      peek.style.viewTransitionName = "";
      board.style.viewTransitionName = "xmas-card";
      envStage.hidden = true;
      fullCard.hidden = false;
      fullCard.classList.add("is-expanded");
    };

    if (document.startViewTransition && !reduceMotion) {
      peek.style.viewTransitionName = "xmas-card";
      const vt = document.startViewTransition(expandDOM);
      vt.finished.finally(() => {
        board.style.viewTransitionName = "";
      });
    } else {
      expandDOM();
      board.style.viewTransitionName = "";
    }

    celebrateCard();
    startFinalCardLines();
  }, reduceMotion ? 200 : 1220);

  cardStepTimers.push(tRise, tExpand);
}

function resetEnvelopeUI() {
  envelopeBusy = false;
  clearCardTimers();
  const env = $("#neatEnvelope");
  const envStage = $("#envelopeStage");
  const fullCard = $("#fullscreenCard");
  $("#envCardPeek").style.viewTransitionName = "";
  $("#finalCanvaBoard").style.viewTransitionName = "";
  env.classList.remove("is-flap-open", "is-card-rising");
  $("#envCaption").style.opacity = "1";
  envStage.hidden = false;
  fullCard.hidden = true;
  fullCard.classList.remove("is-expanded");
  fullCard.querySelectorAll(".top-item").forEach((el) => el.classList.remove("shown", "draw-sig"));
}

function goToCard() {
  carouselActive = false;
  ringEl.classList.remove("is-spinning");
  cancelAnimationFrame(carouselRaf);
  resetEnvelopeUI();

  const currentStage = !actCarousel.hidden ? actCarousel : actPrologue;
  switchStage(currentStage, actCard);
}

$("#neatEnvelope").onclick = openEnvelopeSequence;
$("#neatEnvelope").onkeydown = (e) => (e.key === "Enter" || e.key === " ") && openEnvelopeSequence();

$("#backCarousel").onclick = () => {
  resetEnvelopeUI();
  snow.setDensity(1);
  goToCarousel(false);
};

$("#replayAll").onclick = () => {
  resetEnvelopeUI();
  snow.setDensity(1);
  snow.setPiling(true);
  gift.classList.remove("open");
  switchStage(actCard, gift);
};
