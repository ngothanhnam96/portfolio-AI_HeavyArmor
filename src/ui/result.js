// What moves on the end card: the tank holding the field (or burning out), the numbers
// counting up and, on a win, one shower of victory paper.

import { drawTank } from "./art.js";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const W = 320, H = 120, SCALE = 1.35;

function hero(canvas, win, kit) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr; canvas.height = H * dpr;
  const c = canvas.getContext("2d");
  c.scale(dpr, dpr);
  const t0 = performance.now();
  const frame = (now) => {
    const t = still() ? 1 : (now - t0) / 1000;
    c.clearRect(0, 0, W, H);
    // Sunrise behind a victory, a dull fire behind a loss.
    const glow = c.createRadialGradient(W / 2, H, 6, W / 2, H, 150);
    glow.addColorStop(0, win ? "rgba(255,196,84,.55)" : "rgba(255,90,30,.3)");
    glow.addColorStop(1, "rgba(255,120,40,0)");
    c.fillStyle = glow;
    c.fillRect(0, 0, W, H);
    c.save();
    c.scale(SCALE, SCALE);
    if (!win) c.filter = "grayscale(.85) brightness(.55)";
    const aim = win ? -1.25 + Math.sin(t * 1.4) * 0.35 : -0.15;
    drawTank(c, { x: W / 2 / SCALE, ground: (H - 12) / SCALE, aim, recoil: 0, vx: 0, roll: 0, kit, shield: 0, t });
    c.restore();
    if (win) sparks(c, t);
    else smoke(c, t);
    if (canvas.isConnected && !still()) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/** Three slow fireworks around the turret. */
function sparks(c, t) {
  c.save();
  c.globalCompositeOperation = "lighter";
  [[52, 40, "255,200,90"], [266, 32, "255,130,80"], [232, 74, "150,220,255"]].forEach(([x, y, col], n) => {
    const k = (t * 0.6 + n / 3) % 1;
    c.fillStyle = `rgba(${col},${1 - k})`;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = 6 + 24 * (1 - (1 - k) ** 2);
      c.beginPath();
      c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r + k * k * 10, 2.2 * (1 - k) + 0.4, 0, Math.PI * 2);
      c.fill();
    }
  });
  c.restore();
}

function smoke(c, t) {
  for (let i = 0; i < 7; i++) {
    const k = (t * 0.32 + i / 7) % 1;
    c.fillStyle = `rgba(60,52,48,${0.55 * (1 - k)})`;
    c.beginPath();
    c.arc(W / 2 - 8 + Math.sin(i * 2.4 + t) * 8 + k * 34, H - 46 - k * 62, 7 + k * 15, 0, Math.PI * 2);
    c.fill();
  }
}

function countUp(el, i) {
  const to = Number(el.dataset.count);
  if (still() || !Number.isFinite(to)) return;
  const t0 = performance.now() + i * 220;
  const final = el.textContent;
  el.textContent = "0";
  const step = (now) => {
    const k = Math.min(1, Math.max(0, now - t0) / 1000);
    el.textContent = k < 1 ? Math.round(to * (1 - (1 - k) ** 3)).toLocaleString("vi-VN") : final;
    if (k < 1 && el.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Bring a freshly opened end card to life. */
export function settle(modal, body, { win, kit }) {
  const canvas = body.querySelector(".cast");
  if (canvas) hero(canvas, win, kit);
  body.querySelectorAll("[data-count]").forEach(countUp);
  if (!win || still()) return;
  const el = document.createElement("div");
  el.className = "shower";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = Array.from({ length: 56 }, () => `<i style="left:${Math.random() * 100}%;--drift:${(Math.random() - 0.5) * 120}px;animation-delay:${0.2 + Math.random() * 1.4}s;animation-duration:${1.5 + Math.random() * 1.2}s"></i>`).join("");
  modal.append(el);
  setTimeout(() => el.remove(), 4600);
}
