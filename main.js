// ─────────────────────────────────────────────
// SVG factory
// ─────────────────────────────────────────────
function makeSVG(emotion, w, h, inputScale) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.setAttribute("width", w);
  svg.setAttribute("height", h);
  svg.style.overflow = "visible";
  emotion.draw(svg, inputScale);
  return svg;
}

// ─────────────────────────────────────────────
// Build the grid
// ─────────────────────────────────────────────
const grid = document.getElementById("grid");
const detailSection = document.getElementById("detail-section");

emotions.forEach((e, i) => {
  const card = document.createElement("div");
  card.className = "emotion-card";
  card.style.animationDelay = (i * 0.04) + "s";

  const sym = document.createElement("div");
  sym.className = "symbol-area";
  sym.appendChild(makeSVG(e, 100, 72, 0.9));

  const name = document.createElement("div");
  name.className = "card-name";
  name.textContent = e.name;

  const hint = document.createElement("div");
  hint.className = "card-hint";
  hint.textContent = e.hint;

  card.appendChild(sym);
  card.appendChild(name);
  card.appendChild(hint);

  card.addEventListener("click", () => {
    document.querySelectorAll(".emotion-card").forEach(c => c.classList.remove("active"));
    card.classList.add("active");
    showDetail(e);
  });

  grid.appendChild(card);
});

// ─────────────────────────────────────────────
// Detail panel
// ─────────────────────────────────────────────
function showDetail(e) {
  const inner = document.createElement("div");
  inner.className = "detail-inner";

  const symDiv = document.createElement("div");
  symDiv.className = "detail-symbol";
  symDiv.appendChild(makeSVG(e, 150, 120, 1.35));

  const name = document.createElement("div");
  name.className = "detail-name";
  name.textContent = e.name;

  const nameHint = document.createElement("div");
  nameHint.className = "detail-name-hint";
  nameHint.textContent = e.hint;

  const desc = document.createElement("div");
  desc.className = "detail-description";
  desc.innerHTML = `
    <strong style="color:var(--text);font-weight:400;">Shape logic.</strong> ${e.shapeReason}
    <br><br>
    <strong style="color:var(--text);font-weight:400;">Motion.</strong> ${e.motion}
  `;

  const grammarHTML = [
    { label: "Color temperature", value: `<span style="color:${e.color}">${e.colorName}</span>` },
    { label: "Energy",            value: e.energy },
    { label: "Texture",           value: e.texture },
  ].map(g => `
    <div class="grammar-block">
      <div class="grammar-label">${g.label}</div>
      <div class="grammar-value">${g.value}</div>
    </div>
  `).join("");

  const grammarSection = document.createElement("div");
  grammarSection.innerHTML = grammarHTML;

  const tags = document.createElement("div");
  tags.className = "tags";
  tags.innerHTML = e.tags.map(t => `<span class="tag">${t}</span>`).join("");

  inner.appendChild(symDiv);
  inner.appendChild(name);
  inner.appendChild(nameHint);
  inner.appendChild(desc);
  inner.appendChild(grammarSection);
  inner.appendChild(tags);

  detailSection.innerHTML = "";
  detailSection.appendChild(inner);
  detailSection.scrollTo({ top: 0, behavior: "smooth" });
}
