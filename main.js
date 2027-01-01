// ─────────────────────────────────────────────
// Small DOM helper
// ─────────────────────────────────────────────
function h(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

// ─────────────────────────────────────────────
// SVG factory
// Draw functions use a fixed 100 × 80 coordinate space;
// the stylesheet sets how large it appears.
// ─────────────────────────────────────────────
const VIEW_W = 100, VIEW_H = 80;

function makeSVG(emotion) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${VIEW_W} ${VIEW_H}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `${emotion.name}: ${emotion.shape}`);
  emotion.draw(svg);
  return svg;
}

// Symbols start at different distances from the left of their drawing
// space. Shift the view so every symbol's edge lines up with the text
// under it; scale and proportions stay untouched.
const INK_EDGE = 0.75; // half a typical stroke
const inkLeft = new Map();

function alignToText(emotion, svg) {
  if (!inkLeft.has(emotion)) inkLeft.set(emotion, svg.getBBox().x - INK_EDGE);
  svg.setAttribute("viewBox", `${inkLeft.get(emotion)} 0 ${VIEW_W} ${VIEW_H}`);
}

// ─────────────────────────────────────────────
// Readable text color
// An emotion's accent color can be too dark to read as text on the
// dark background; mix it toward the page's text color until it
// reaches WCAG AA contrast (4.5:1).
// ─────────────────────────────────────────────
const PAGE_BG = [14, 13, 11];      // --bg   #0e0d0b
const PAGE_TEXT = [232, 228, 218]; // --text #e8e4da

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(rgb) {
  const [r, g, b] = rgb.map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function readableColor(hex, min = 4.5) {
  const base = hexToRgb(hex);
  for (let k = 0; k <= 1; k += 0.05) {
    const mixed = base.map((v, i) => Math.round(v + (PAGE_TEXT[i] - v) * k));
    if (contrast(mixed, PAGE_BG) >= min) return `rgb(${mixed.join(", ")})`;
  }
  return `rgb(${PAGE_TEXT.join(", ")})`;
}

// ─────────────────────────────────────────────
// Build the grid
// ─────────────────────────────────────────────
const grid = document.getElementById("grid");
const container = document.getElementById("container");
const detailSection = document.getElementById("detail-section");
const stackedLayout = window.matchMedia("(max-width: 1000px)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const cards = emotions.map(e => {
  const card = h("button", "emotion-card");
  card.type = "button";
  card.setAttribute("aria-pressed", "false");
  card.setAttribute("aria-controls", "detail-section");
  card.style.setProperty("--tone", readableColor(e.color));

  const sym = h("span", "symbol-area");
  const svg = makeSVG(e);
  sym.appendChild(svg);

  card.append(sym, h("span", "card-name", e.name), h("span", "card-hint", e.hint));
  card.addEventListener("click", () => select(e, card));

  grid.appendChild(card);
  alignToText(e, svg);
  return card;
});

// ─────────────────────────────────────────────
// Selection
// ─────────────────────────────────────────────
let activeCard = null;

function setActive(card) {
  activeCard = card;
  cards.forEach(c => {
    c.classList.toggle("active", c === card);
    c.setAttribute("aria-pressed", String(c === card));
  });
}

function select(e, card) {
  if (!stackedLayout.matches) {
    setActive(card);
    showDetail(e);
    detailSection.scrollTo({ top: 0 });
    return;
  }

  // On narrow screens the detail opens inside the grid, under the row that
  // was tapped. Tapping the open card again closes it.
  const before = card.getBoundingClientRect().top;
  const closing = card === activeCard;
  setActive(closing ? null : card);
  if (closing) detailSection.replaceChildren();
  else showDetail(e);
  placeDetail();

  // Closing a detail further up moves everything below it; hold the tapped
  // card where the finger left it, then bring its row to the top.
  window.scrollBy({ top: card.getBoundingClientRect().top - before, behavior: "instant" });
  if (!closing) card.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
}

// Wide: the detail is a column beside the grid. Narrow: a full-width row in it.
function placeDetail() {
  if (!stackedLayout.matches) {
    if (detailSection.parentNode !== container) container.appendChild(detailSection);
    return;
  }
  if (!activeCard) {
    detailSection.remove();
    return;
  }
  const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
  const rowEnd = (Math.floor(cards.indexOf(activeCard) / columns) + 1) * columns - 1;
  const lastInRow = cards[Math.min(rowEnd, cards.length - 1)];
  if (lastInRow.nextElementSibling !== detailSection) lastInRow.after(detailSection);
}

// Keep the detail in the right place when the window or device turns.
function syncLayout() {
  if (!stackedLayout.matches && !activeCard) openFirst();
  placeDetail();
}

// The wide layout always has something to read beside the grid.
function openFirst() {
  setActive(cards[0]);
  showDetail(emotions[0]);
}

// ─────────────────────────────────────────────
// Detail panel
// ─────────────────────────────────────────────
function showDetail(e) {
  const inner = h("div", "detail-inner");
  inner.style.setProperty("--tone", readableColor(e.color));

  const symDiv = h("div", "detail-symbol");
  const svg = makeSVG(e);
  alignToText(e, svg);
  symDiv.appendChild(svg);

  const desc = h("div", "detail-description");
  [["Shape logic.", e.shapeReason], ["Motion.", e.motion]].forEach(([label, text]) => {
    const p = h("p");
    p.append(h("strong", "detail-label", label), " ", text);
    desc.appendChild(p);
  });

  const grammar = h("dl", "grammar");
  [
    ["Color temperature", e.colorName, "grammar-value tone"],
    ["Energy",            e.energy,    "grammar-value"],
    ["Texture",           e.texture,   "grammar-value"],
  ].forEach(([label, value, className]) => {
    const row = h("div", "grammar-row");
    row.append(h("dt", "grammar-label", label), h("dd", className, value));
    grammar.appendChild(row);
  });

  const tags = h("ul", "tags");
  e.tags.forEach(t => tags.appendChild(h("li", "tag", t)));

  inner.append(
    symDiv,
    h("h2", "detail-name", e.name),
    h("p", "detail-name-hint", e.hint),
    desc,
    grammar,
    tags
  );

  detailSection.replaceChildren(inner);
  playMotion(e, svg);
}

syncLayout();
window.addEventListener("resize", syncLayout);
