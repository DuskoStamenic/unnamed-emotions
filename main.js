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
// width/height only set how large it appears.
// ─────────────────────────────────────────────
const VIEW_W = 100, VIEW_H = 80;

function makeSVG(emotion, width) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${VIEW_W} ${VIEW_H}`);
  svg.setAttribute("width", width);
  svg.setAttribute("height", width * VIEW_H / VIEW_W);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `${emotion.name}: ${emotion.shape}`);
  svg.style.overflow = "visible";
  emotion.draw(svg);
  return svg;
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
const detailSection = document.getElementById("detail-section");
const stackedLayout = window.matchMedia("(max-width: 860px)");

emotions.forEach((e, i) => {
  const card = h("button", "emotion-card");
  card.type = "button";
  card.setAttribute("aria-pressed", "false");
  card.setAttribute("aria-controls", "detail-section");
  card.style.animationDelay = (i * 0.04) + "s";

  const sym = h("span", "symbol-area");
  sym.appendChild(makeSVG(e, 90));

  card.append(sym, h("span", "card-name", e.name), h("span", "card-hint", e.hint));

  card.addEventListener("click", () => {
    grid.querySelectorAll(".emotion-card").forEach(c => {
      c.classList.remove("active");
      c.setAttribute("aria-pressed", "false");
    });
    card.classList.add("active");
    card.setAttribute("aria-pressed", "true");
    showDetail(e);
  });

  grid.appendChild(card);
});

// ─────────────────────────────────────────────
// Detail panel
// ─────────────────────────────────────────────
function showDetail(e) {
  const inner = h("div", "detail-inner");

  const symDiv = h("div", "detail-symbol");
  symDiv.appendChild(makeSVG(e, 135));

  const desc = h("div", "detail-description");
  [["Shape logic.", e.shapeReason], ["Motion.", e.motion]].forEach(([label, text]) => {
    const p = h("p");
    p.append(h("strong", "detail-label", label), " ", text);
    desc.appendChild(p);
  });

  const colorValue = h("span", null, e.colorName);
  colorValue.style.color = readableColor(e.color);

  const grammar = h("div");
  [
    ["Color temperature", colorValue],
    ["Energy",            e.energy],
    ["Texture",           e.texture],
  ].forEach(([label, value]) => {
    const block = h("div", "grammar-block");
    const val = h("div", "grammar-value");
    val.append(value);
    block.append(h("div", "grammar-label", label), val);
    grammar.appendChild(block);
  });

  const tags = h("div", "tags");
  e.tags.forEach(t => tags.appendChild(h("span", "tag", t)));

  inner.append(
    symDiv,
    h("h2", "detail-name", e.name),
    h("div", "detail-name-hint", e.hint),
    desc,
    grammar,
    tags
  );

  detailSection.replaceChildren(inner);

  if (stackedLayout.matches) {
    // On narrow screens the panel sits below the grid: bring it into view.
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    detailSection.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  } else {
    detailSection.scrollTo({ top: 0, behavior: "smooth" });
  }
}
