// ─────────────────────────────────────────────
// SVG helpers (used inside every draw function)
// ─────────────────────────────────────────────
function el(tag) {
  return document.createElementNS("http://www.w3.org/2000/svg", tag);
}

function attr(element, attrs) {
  Object.entries(attrs).forEach(([k, v]) => element.setAttribute(k, v));
}

// ─────────────────────────────────────────────
// Emotion data
// Each entry has:
//   name, hint              — identity
//   color, colorName        — visual grammar: color
//   shape, shapeReason      — visual grammar: form
//   motion                  — visual grammar: movement quality
//   energy, texture         — visual grammar: feel
//   tags                    — thematic keywords
//   draw(svg)               — renders the SVG symbol
//
// Every draw function works in one fixed coordinate space,
// 100 × 80 units (the SVG's viewBox). The symbol is scaled to its
// display size by the viewBox, so lines, gaps and dashes keep the
// same proportions at every size.
// ─────────────────────────────────────────────
const emotions = [
  {
    name: "Vellichor",
    hint: "Strange wistfulness of used bookshops",
    color: "#7F77DD",
    colorName: "muted violet",
    shape: "Overlapping circles, fading outward",
    shapeReason: "Circular = self-contained worlds; overlap = lives intersecting without meeting; the fade encodes time passing through the same space",
    motion: "Slow drift, like sediment settling",
    energy: "Cool, low",
    texture: "Layered, translucent",
    tags: ["nostalgia", "beauty in age", "unnamed longing"],
    draw: (svg) => {
      for (let i = 0; i < 4; i++) {
        const c = el("circle");
        attr(c, {
          cx: 24 + i * 16, cy: 40,
          r: 24 - i * 2,
          fill: "none", stroke: "#7F77DD", "stroke-width": 1.5,
          opacity: (0.85 - i * 0.18).toFixed(2)
        });
        svg.appendChild(c);
      }
    }
  },
  {
    name: "Onism",
    hint: "Awareness you'll only live one life",
    color: "#1D9E75",
    colorName: "deep teal",
    shape: "Single dot at center of radiating lines",
    shapeReason: "The dot is you — fixed. The lines are all possible versions of your life stretching away, unreachable from where you stand",
    motion: "Static center, lines pulse outward and stop",
    energy: "Neutral, expansive",
    texture: "Precise, grid-like",
    tags: ["finitude", "possibility", "longing without object"],
    draw: (svg) => {
      for (let a = 0; a < 360; a += 30) {
        const r = a * Math.PI / 180;
        const line = el("line");
        attr(line, {
          x1: 50, y1: 40,
          x2: (50 + Math.cos(r) * 32).toFixed(2),
          y2: (40 + Math.sin(r) * 32).toFixed(2),
          stroke: "#1D9E75", "stroke-width": 1, opacity: 0.4
        });
        svg.appendChild(line);
      }
      const dot = el("circle");
      attr(dot, { cx: 50, cy: 40, r: 5, fill: "#1D9E75" });
      svg.appendChild(dot);
    }
  },
  {
    name: "Sonder",
    hint: "Everyone has a life as vivid as yours",
    color: "#D85A30",
    colorName: "warm coral",
    shape: "Dense field of identical marks, each unique on close inspection",
    shapeReason: "Repetition conveys mass; subtle variation conveys the shock of individual depth hidden within the crowd you pass through every day",
    motion: "All moving independently, none in sync",
    energy: "Warm, overwhelming",
    texture: "Dense, granular",
    tags: ["empathy", "scale", "humility"],
    draw: (svg) => {
      [[15,15],[35,10],[55,18],[70,12],[20,32],[42,28],[62,30],[78,22],
       [10,48],[30,44],[52,50],[72,42],[20,62],[45,58],[68,55],[85,48]].forEach(([x, y]) => {
        const c = el("circle");
        attr(c, { cx: x, cy: y, r: 5, fill: "none", stroke: "#D85A30", "stroke-width": 1, opacity: 0.55 });
        svg.appendChild(c);
        const d = el("circle");
        attr(d, { cx: x, cy: y, r: 1.5, fill: "#D85A30", opacity: 0.8 });
        svg.appendChild(d);
      });
    }
  },
  {
    name: "Monachopsis",
    hint: "Feeling subtly out of place",
    color: "#888780",
    colorName: "neutral gray",
    shape: "One shape rotated among identical upright neighbors",
    shapeReason: "Not wrong — just rotated a few degrees. The surrounding context makes the same form feel alien",
    motion: "Still while everything nearby slowly shifts into alignment",
    energy: "Cool, muted",
    texture: "Smooth, quiet",
    tags: ["alienation", "belonging", "invisible difference"],
    draw: (svg) => {
      // [x, y, rotation, opacity] — the second square is the one out of place
      [[22,40,0,0.35],[44,40,22,1.0],[66,40,0,0.35],[88,40,0,0.35]].forEach(([x, y, rot, op]) => {
        const r = el("rect");
        attr(r, {
          x: x - 10, y: y - 10,
          width: 20, height: 20, rx: 2,
          fill: "none", stroke: "#888780", "stroke-width": 1.2,
          transform: `rotate(${rot},${x},${y})`,
          opacity: op
        });
        svg.appendChild(r);
      });
    }
  },
  {
    name: "Énouement",
    hint: "Wishing you could send news back to your past self",
    color: "#378ADD",
    colorName: "clear blue",
    shape: "Arrow pointing backward along its own dotted path",
    shapeReason: "Direction reversed — not nostalgia (looking back fondly) but transmission: wanting to change the past with the knowledge you carry now",
    motion: "Forward momentum, reversed",
    energy: "Cool, urgent",
    texture: "Clean, with echoes",
    tags: ["hindsight", "time", "care for past self"],
    draw: (svg) => {
      const start = [80, 40], ctrl = [50, 20], end = [20, 40];
      const path = el("path");
      attr(path, {
        d: `M${start} Q${ctrl} ${end}`,
        fill: "none", stroke: "#378ADD", "stroke-width": 1.5,
        "stroke-dasharray": "5,3"
      });
      svg.appendChild(path);

      // Arrowhead follows the curve's direction where it ends
      // (the tangent of a quadratic curve at its end runs from the control point to the end).
      const len = Math.hypot(end[0] - ctrl[0], end[1] - ctrl[1]);
      const dx = (end[0] - ctrl[0]) / len, dy = (end[1] - ctrl[1]) / len;
      const tip  = [end[0] + dx * 5, end[1] + dy * 5];
      const left = [end[0] - dy * 3.5, end[1] + dx * 3.5];
      const right = [end[0] + dy * 3.5, end[1] - dx * 3.5];
      const arr = el("polygon");
      attr(arr, {
        points: [tip, left, right].map(p => p.map(n => n.toFixed(2)).join(",")).join(" "),
        fill: "#378ADD"
      });
      svg.appendChild(arr);

      const dot = el("circle");
      attr(dot, { cx: start[0], cy: start[1], r: 5, fill: "none", stroke: "#378ADD", "stroke-width": 1.5 });
      svg.appendChild(dot);
    }
  },
  {
    name: "Liberosis",
    hint: "Desire to care less about things",
    color: "#EF9F27",
    colorName: "warm amber",
    shape: "Form dissolving willingly at its edges",
    shapeReason: "Solid center that willingly loses definition outward — not breaking apart under pressure, but releasing. The dissolve is chosen",
    motion: "Gradient fade: defined → diffuse",
    energy: "Warm, releasing",
    texture: "Soft, dissolving",
    tags: ["exhaustion", "longing for ease", "release"],
    draw: (svg) => {
      for (let i = 0; i < 5; i++) {
        const c = el("circle");
        attr(c, {
          cx: 50, cy: 40,
          r: 8 + i * 9,
          fill: "none", stroke: "#EF9F27",
          "stroke-width": (1.5 - i * 0.25).toFixed(2),
          opacity: (0.9 - i * 0.17).toFixed(2)
        });
        svg.appendChild(c);
      }
    }
  },
  {
    name: "Kenopsia",
    hint: "Eerie emptiness of a place that's usually full",
    color: "#675FCC",
    colorName: "deep violet",
    shape: "Grid of occupied positions — one conspicuously absent",
    shapeReason: "Presence is defined by absence. The empty space carries the same visual weight as the filled ones — that's where the feeling lives",
    motion: "Everything frozen, absence at the center",
    energy: "Cool, hollow",
    texture: "Structured, with a void",
    tags: ["absence", "atmosphere", "haunted space"],
    draw: (svg) => {
      const empty = [64, 45];
      [20, 42, 64, 86].forEach(x => [25, 45, 65].forEach(y => {
        if (x === empty[0] && y === empty[1]) return;
        const r = el("rect");
        attr(r, {
          x: x - 8, y: y - 8,
          width: 16, height: 16, rx: 2,
          fill: "#675FCC", opacity: 0.45
        });
        svg.appendChild(r);
      }));
      const ghost = el("rect");
      attr(ghost, {
        x: empty[0] - 8, y: empty[1] - 8, width: 16, height: 16, rx: 2,
        fill: "none", stroke: "#675FCC", "stroke-width": 1,
        "stroke-dasharray": "3,2", opacity: 0.7
      });
      svg.appendChild(ghost);
    }
  },
  {
    name: "Lachesism",
    hint: "Craving disaster to feel something real",
    color: "#E24B4A",
    colorName: "hot red",
    shape: "Ordered structure with a chosen fracture line",
    shapeReason: "The break is chosen, not accidental — a longing to disrupt stillness. The fracture line is the most alive part of the form",
    motion: "Coiled, seeking release",
    energy: "Hot, restless",
    texture: "Taut, on the edge",
    tags: ["numbness", "craving intensity", "aliveness"],
    draw: (svg) => {
      const r = el("rect");
      attr(r, {
        x: 15, y: 15, width: 70, height: 50, rx: 3,
        fill: "none", stroke: "#E24B4A", "stroke-width": 1.5, opacity: 0.3
      });
      svg.appendChild(r);
      const crack = el("path");
      attr(crack, {
        d: "M40,15 L50,30 L44,40 L55,65",
        fill: "none", stroke: "#E24B4A", "stroke-width": 2, "stroke-linecap": "round"
      });
      svg.appendChild(crack);
    }
  },
  {
    name: "Occhiolism",
    hint: "Awareness of how small your perspective is",
    color: "#15806A",
    colorName: "forest teal",
    shape: "Nested viewfinders, each framing a smaller portion",
    shapeReason: "You are the innermost frame — looking outward at scale. Each surrounding ring is another layer of context you cannot see from inside your own position",
    motion: "Outward zoom, accelerating",
    energy: "Cool, vertiginous",
    texture: "Geometric, receding",
    tags: ["humility", "scale", "perspective"],
    draw: (svg) => {
      [36, 26, 18, 10].forEach((r, i) => {
        const rect = el("rect");
        attr(rect, {
          x: 50 - r, y: (40 - r * 0.85).toFixed(2),
          width: r * 2, height: (r * 1.7).toFixed(2), rx: 2,
          fill: "none", stroke: "#15806A", "stroke-width": 1.2,
          opacity: (0.3 + i * 0.2).toFixed(2)
        });
        svg.appendChild(rect);
      });
    }
  },
  {
    name: "Anemoia",
    hint: "Nostalgia for a time you've never known",
    color: "#BA7517",
    colorName: "amber gold",
    shape: "Vivid core, edges dissolving into unknowability",
    shapeReason: "Memory without source: sharp at the center, ungraspable at its boundary. Like a photograph of a place you have never been but somehow recognize",
    motion: "Warm pulse outward, edges dissolving",
    energy: "Warm, half-real",
    texture: "Sepia-soft with a clear core",
    tags: ["time", "imagination", "false memory"],
    draw: (svg) => {
      [[38, 28, 0.18], [22, 16, 0.45], [8, 6, 0.75]].forEach(([rx, ry, op]) => {
        const e = el("ellipse");
        attr(e, {
          cx: 50, cy: 40, rx, ry,
          fill: op > 0.5 ? "#BA7517" : "none",
          stroke: "#BA7517", "stroke-width": op > 0.5 ? 0 : 1.2,
          opacity: op
        });
        svg.appendChild(e);
      });
    }
  },
  {
    name: "Jouska",
    hint: "Compulsive rehearsal of a conversation",
    color: "#D4537E",
    colorName: "rose pink",
    shape: "Two nodes, looping paths that run the same route again",
    shapeReason: "You, and them. The paths curve through hypotheticals — each loop is a rehearsal that never ends, tightening with each pass",
    motion: "Circular, recursive, tightening",
    energy: "Warm, anxious",
    texture: "Repetitive, overwound",
    tags: ["anxiety", "unresolved relationship", "rehearsal"],
    draw: (svg) => {
      [25, 78].forEach(cx => {
        const c = el("circle");
        attr(c, { cx, cy: 40, r: 8, fill: "none", stroke: "#D4537E", "stroke-width": 1.5 });
        svg.appendChild(c);
      });
      // Closed loops between the two nodes — each pass tighter and more insistent
      [22, 14, 7].forEach((a, i) => {
        const p = el("path");
        attr(p, {
          d: `M33,40 Q51.5,${40 - a} 70,40 Q51.5,${40 + a} 33,40`,
          fill: "none", stroke: "#D4537E", "stroke-width": 1,
          opacity: (0.3 + i * 0.25).toFixed(2)
        });
        svg.appendChild(p);
      });
    }
  },
  {
    name: "Rückkehrunruhe",
    hint: "Feeling that home has changed while you were gone",
    color: "#75736D",
    colorName: "warm gray",
    shape: "Two identical forms, slightly out of register",
    shapeReason: "Not change, but misalignment. The home you left and the home you returned to are the same shape — they just don't quite fit each other anymore",
    motion: "Two layers slowly drifting apart at the edges",
    energy: "Neutral, unsettled",
    texture: "Double-exposure, ghosted",
    tags: ["home", "time", "changed belonging"],
    draw: (svg) => {
      [
        ["M30,60 L30,38 L50,22 L70,38 L70,60 Z", null,  0.8],
        ["M34,62 L34,40 L54,24 L74,40 L74,62 Z", "4,2", 0.55]
      ].forEach(([d, dash, op]) => {
        const p = el("path");
        attr(p, { d, fill: "none", stroke: "#75736D", "stroke-width": 1.5, opacity: op });
        if (dash) p.setAttribute("stroke-dasharray", dash);
        svg.appendChild(p);
      });
    }
  },
  {
    name: "Altschmerz",
    hint: "Weariness with the same old problems you've always had",
    color: "#B2456A",
    colorName: "deep rose",
    shape: "A spiral that never quite closes — the same arc, traced again",
    shapeReason: "Not a circle (which would imply completion) but a spiral that keeps returning to almost the same point, slightly inward each time. The tiredness is in the repetition, not the shape itself",
    motion: "Slow inward winding, never arriving",
    energy: "Warm, depleted",
    texture: "Worn, over-traced",
    tags: ["exhaustion", "self-knowledge", "recurring pattern"],
    draw: (svg) => {
      const cx = 50, cy = 40;
      let d = `M${cx},${cy}`;
      const turns = 3.2, steps = 80;
      for (let i = 1; i <= steps; i++) {
        const t = (i / steps) * turns * 2 * Math.PI;
        const r = (i / steps) * 28;
        d += ` L${(cx + Math.cos(t) * r).toFixed(2)},${(cy + Math.sin(t) * r).toFixed(2)}`;
      }
      const spiral = el("path");
      attr(spiral, { d, fill: "none", stroke: "#B2456A", "stroke-width": 1.4, opacity: 0.75, "stroke-linecap": "round" });
      svg.appendChild(spiral);
      const dot = el("circle");
      attr(dot, { cx, cy, r: 2.5, fill: "#B2456A", opacity: 0.5 });
      svg.appendChild(dot);
    }
  },
  {
    name: "Chrysalism",
    hint: "Tranquility of being indoors during a storm",
    color: "#1E7A55",
    colorName: "deep forest",
    shape: "Closed container, turbulence pressing against it from outside",
    shapeReason: "The boundary between inside and outside is the whole feeling — safety defined entirely by what it excludes. The outer marks are agitated; the interior is still",
    motion: "Outer surface vibrating, inner space motionless",
    energy: "Cool outside, warm within",
    texture: "Taut boundary, serene interior",
    tags: ["shelter", "safety", "intimate warmth"],
    draw: (svg) => {
      const outer = el("ellipse");
      attr(outer, { cx: 50, cy: 40, rx: 36, ry: 26, fill: "none", stroke: "#1E7A55", "stroke-width": 1, opacity: 0.4 });
      svg.appendChild(outer);
      [[-30,-16],[-20,-20],[18,-18],[28,-14],[-32,10],[-24,18],[20,16],[30,10],[-10,-24],[10,-22],[-14,22],[12,20]].forEach(([dx, dy]) => {
        const line = el("line");
        const nx = 50 + dx, ny = 40 + dy;
        const angle = Math.atan2(dy, dx);
        attr(line, {
          x1: nx, y1: ny,
          x2: (nx + Math.cos(angle + 0.4) * 7).toFixed(2),
          y2: (ny + Math.sin(angle + 0.4) * 7).toFixed(2),
          stroke: "#1E7A55", "stroke-width": 1, opacity: 0.6
        });
        svg.appendChild(line);
      });
      // Fill first, outline on top
      const fill = el("ellipse");
      attr(fill, { cx: 50, cy: 40, rx: 18, ry: 13, fill: "#1E7A55", opacity: 0.18 });
      svg.appendChild(fill);
      const inner = el("ellipse");
      attr(inner, { cx: 50, cy: 40, rx: 18, ry: 13, fill: "none", stroke: "#1E7A55", "stroke-width": 1.5, opacity: 0.9 });
      svg.appendChild(inner);
    }
  },
  {
    name: "Adronitis",
    hint: "Frustration at how long it takes to know someone",
    color: "#4579C2",
    colorName: "slate blue",
    shape: "Two forms approaching — layers of opacity between them, not yet reached",
    shapeReason: "The distance isn't space, it's time. Each translucent layer is a week, a month, a guarded conversation. The forms are close but the layers between them are the whole feeling",
    motion: "Slow approach, layers peeling away one at a time",
    energy: "Cool, impatient",
    texture: "Stratified, accumulating",
    tags: ["intimacy", "time", "frustrated closeness"],
    draw: (svg) => {
      const left = 22, right = 78, cy = 40, r = 10;
      [0.25, 0.35, 0.48, 0.65].forEach((op, i) => {
        const lc = el("circle");
        attr(lc, { cx: left + i * 5, cy, r: r - i, fill: "none", stroke: "#4579C2", "stroke-width": 1, opacity: op });
        svg.appendChild(lc);
        const rc = el("circle");
        attr(rc, { cx: right - i * 5, cy, r: r - i, fill: "none", stroke: "#4579C2", "stroke-width": 1, opacity: op });
        svg.appendChild(rc);
      });
      [left, right].forEach(cx => {
        const core = el("circle");
        attr(core, { cx, cy, r: r * 0.45, fill: "#4579C2", opacity: 0.8 });
        svg.appendChild(core);
      });
      const gap = el("line");
      attr(gap, {
        x1: left + r * 0.6, y1: cy,
        x2: right - r * 0.6, y2: cy,
        stroke: "#4579C2", "stroke-width": 1,
        "stroke-dasharray": "2,3", opacity: 0.4
      });
      svg.appendChild(gap);
    }
  }
];
