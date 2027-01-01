// ─────────────────────────────────────────────
// Symbol motion
// Each entry performs the sentence in that emotion's `motion` field,
// once, when the emotion is opened. Every sequence ends on the symbol
// exactly as its draw function rendered it, so nothing has to loop and
// the drawing stays the source of truth.
//
// `n` is the list of the symbol's shapes, in the order draw() adds them.
// Units are the symbol's own: 1px = 1 unit of the 100 × 80 viewBox.
// ─────────────────────────────────────────────
const SETTLE = "cubic-bezier(0.16, 1, 0.3, 1)";
const DRIFT  = "cubic-bezier(0.45, 0, 0.3, 1)";

// Animate one shape. `origin` is a point in viewBox units.
function move(node, frames, duration, { delay = 0, easing = SETTLE, origin = "50px 40px" } = {}) {
  node.style.transformBox = "view-box";
  node.style.transformOrigin = origin;
  return node.animate(frames, { duration, delay, easing, fill: "backwards" });
}

// Draw a line along its length. from = 1: start → end, from = -1: end → start.
function trace(node, duration, { from = 1, delay = 0, easing = DRIFT } = {}) {
  node.setAttribute("pathLength", 1);
  const shown = node.getAttribute("opacity") || 1;
  return node.animate([
    { strokeDasharray: "1 1", strokeDashoffset: from, opacity: 0 },
    { strokeDasharray: "1 1", strokeDashoffset: from * 0.98, opacity: shown, offset: 0.02 },
    { strokeDasharray: "1 1", strokeDashoffset: 0, opacity: shown }
  ], { duration, delay, easing, fill: "backwards" });
}

// A shake that changes strength from `a` to `b` over its run.
function shake(a, b, steps, seed = 0) {
  const frames = [];
  for (let i = 0; i <= steps; i++) {
    const s = a + (b - a) * (i / steps);
    const x = Math.sin((i + seed) * 2.4) * s, y = Math.cos((i + seed) * 1.7) * s;
    frames.push({ transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)` });
  }
  frames[steps] = { transform: "translate(0px, 0px)" };
  return frames;
}

const symbolMotion = {
  // Slow drift, like sediment settling
  "Vellichor": n => n.forEach((c, i) =>
    move(c, [{ transform: `translate(${4 - i * 2}px, -16px)`, opacity: 0 }, {}], 2600, { delay: i * 320 })),

  // Static center, lines pulse outward and stop
  "Onism": n => n.slice(0, -1).forEach(l =>
    move(l, [
      { transform: "scale(0.16)" },
      { transform: "scale(0.7)", offset: 0.3 },
      { transform: "scale(0.45)", offset: 0.5 },
      { transform: "scale(1)" }
    ], 2400, { easing: "ease-out" })),

  // All moving independently, none in sync
  "Sonder": n => {
    for (let i = 0; i < n.length; i += 2) {
      const k = i / 2, a = k * 2.4, r = 3 + (k % 3);
      const at = t => `translate(${(Math.cos(a + t) * r).toFixed(2)}px, ${(Math.sin(a + t) * r).toFixed(2)}px)`;
      const frames = [{ transform: at(0) }, { transform: at(1.8) }, { transform: at(3.4) }, { transform: "translate(0px, 0px)" }];
      const options = { easing: "ease-in-out" };
      const duration = 2600 + (k * 7 % 16) * 130;
      move(n[i], frames, duration, options);
      move(n[i + 1], frames, duration, options);
    }
  },

  // Still while everything nearby slowly shifts into alignment
  "Monachopsis": n => [[0, -4, 5], [2, 3, -6], [3, 6, 4]].forEach(([i, x, y]) =>
    move(n[i], [{ transform: `translate(${x}px, ${y}px)` }, { transform: "translate(0px, 0px)" }], 2800, { easing: DRIFT })),

  // Forward momentum, reversed
  "Énouement": ([path, arrow, dot]) => {
    // The same curve draw() uses; x runs evenly from 80 to 20 along it.
    const start = [80, 40], ctrl = [50, 20], end = [20, 40];
    const angle = (x, y) => Math.atan2(y, x);
    const endAngle = angle(end[0] - ctrl[0], end[1] - ctrl[1]);
    const frames = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, u = 1 - t;
      const at = k => u * u * start[k] + 2 * u * t * ctrl[k] + t * t * end[k];
      const slope = k => u * (ctrl[k] - start[k]) + t * (end[k] - ctrl[k]);
      const turn = angle(slope(0), slope(1)) - endAngle;
      const wrapped = Math.atan2(Math.sin(turn), Math.cos(turn));
      frames.push({ opacity: i ? 1 : 0, transform: `translate(${(at(0) - end[0]).toFixed(2)}px, ${(at(1) - end[1]).toFixed(2)}px) rotate(${wrapped.toFixed(3)}rad)` });
    }
    move(dot, [{ transform: "translate(0px, 0px)" }, { transform: "translate(7px, 0px)" }, { transform: "translate(0px, 0px)" }], 700, { easing: "ease-in-out" });
    move(arrow, frames, 1700, { delay: 600, easing: DRIFT, origin: `${end[0]}px ${end[1]}px` });
    path.animate([{ clipPath: "inset(-4px -4px -4px 100%)" }, { clipPath: "inset(-4px -4px -4px 0%)" }],
      { duration: 1700, delay: 600, easing: DRIFT, fill: "backwards" });
  },

  // Gradient fade: defined → diffuse
  "Liberosis": n => n.slice(1).forEach((c, i) =>
    move(c, [{ transform: `scale(${(8 / (17 + i * 9)).toFixed(3)})`, opacity: 0.9 }, {}], 2600 + i * 250, { delay: 250 })),

  // Everything frozen, absence at the center
  "Kenopsia": n => n[n.length - 1].animate([
    { fill: "rgba(103, 95, 204, 1)", stroke: "rgba(103, 95, 204, 0)", opacity: 0.45 },
    { fill: "rgba(103, 95, 204, 0)", stroke: "rgba(103, 95, 204, 1)", opacity: 0.7 }
  ], { duration: 2200, delay: 700, easing: "ease-in-out", fill: "backwards" }),

  // Coiled, seeking release
  "Lachesism": ([frame, crack]) => {
    move(frame, shake(0.1, 1.1, 18), 1300, { easing: "linear" });
    trace(crack, 380, { delay: 1260, easing: "cubic-bezier(0.7, 0, 0.2, 1)" });
  },

  // Outward zoom, accelerating
  "Occhiolism": n => [36, 26, 18].forEach((r, i) =>
    move(n[i], [{ transform: `scale(${(10 / r).toFixed(3)})`, opacity: 0 }, {}], 1700, { delay: (2 - i) * 260, easing: "cubic-bezier(0.6, 0, 0.6, 1)" })),

  // Warm pulse outward, edges dissolving
  "Anemoia": ([outer, middle, core]) => {
    move(core, [{ transform: "scale(0.8)" }, { transform: "scale(1.15)", offset: 0.35 }, { transform: "scale(1)" }], 2000, { easing: "ease-in-out" });
    move(middle, [{ transform: "scale(0.36)", opacity: 0.75 }, {}], 2400, { delay: 350 });
    move(outer, [{ transform: "scale(0.21)", opacity: 0.6 }, {}], 3000, { delay: 600 });
  },

  // Circular, recursive, tightening
  "Jouska": n => [[2, 1500, 0], [3, 1100, 1400], [4, 750, 2400]].forEach(([i, duration, delay]) =>
    trace(n[i], duration, { delay })),

  // Two layers slowly drifting apart at the edges
  "Rückkehrunruhe": n =>
    move(n[1], [{ transform: "translate(-4px, -2px)" }, { transform: "translate(0px, 0px)" }], 3000, { delay: 500, easing: DRIFT }),

  // Slow inward winding, never arriving
  "Altschmerz": n => trace(n[0], 4200, { from: -1, easing: "cubic-bezier(0.2, 0.5, 0.3, 1)" }),

  // Outer surface vibrating, inner space motionless
  "Chrysalism": n => n.slice(0, -2).forEach((s, i) =>
    move(s, shake(i ? 1.8 : 0.7, 0, 30, i * 3), 2800, { easing: "linear" })),

  // Slow approach, layers peeling away one at a time
  "Adronitis": n => {
    for (let i = 1; i < 4; i++) {
      const delay = (i - 1) * 650;
      move(n[i * 2],     [{ transform: `translateX(${-i * 5}px)`, opacity: 0 }, {}], 1300, { delay });
      move(n[i * 2 + 1], [{ transform: `translateX(${i * 5}px)`,  opacity: 0 }, {}], 1300, { delay });
    }
    move(n[n.length - 1], [{ opacity: 0 }, {}], 900, { delay: 2100 });
  }
};

function playMotion(emotion, svg) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const perform = symbolMotion[emotion.name];
  if (perform) perform([...svg.children]);
}
