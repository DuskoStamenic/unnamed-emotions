// ─────────────────────────────────────────────
// SVG helpers (used inside every draw function)
// ─────────────────────────────────────────────
function el(tag) {
  return document.createElementNS("http://www.w3.org/2000/svg", tag);
}

function attr(element, attrs) {
  Object.entries(attrs).forEach(([k, v]) => element.setAttribute(k, v));
}

function scalePathD(d, s) {
  return d.replace(/(-?\d+\.?\d*)/g, n => (parseFloat(n) * s).toFixed(1));
}

// ─────────────────────────────────────────────
// Emotion data
// Each entry has:
//   id, name, hint          — identity
//   color, colorName        — visual grammar: color
//   shape, shapeReason      — visual grammar: form
//   motion                  — visual grammar: movement quality
//   energy, texture         — visual grammar: feel
//   tags                    — thematic keywords
//   draw(svg, scale)        — renders the SVG symbol
// ─────────────────────────────────────────────
const emotions = [
  {
    id: 0,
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
    draw: (svg, scale) => {
      for (let i = 0; i < 4; i++) {
        const c = el("circle");
        attr(c, {
          cx: (20 + i * 16) * scale, cy: 40 * scale,
          r: (24 - i * 2) * scale,
          fill: "none", stroke: "#7F77DD", "stroke-width": 1.5,
          opacity: (0.85 - i * 0.18).toFixed(2)
        });
        svg.appendChild(c);
      }
    }
  },
  {
    id: 1,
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
    draw: (svg, scale) => {
      [0,30,60,90,120,150,180,210,240,270,300,330].forEach(a => {
        const r = a * Math.PI / 180;
        const line = el("line");
        attr(line, {
          x1: 50*scale, y1: 40*scale,
          x2: (50 + Math.cos(r) * 32) * scale,
          y2: (40 + Math.sin(r) * 32) * scale,
          stroke: "#1D9E75", "stroke-width": 1, opacity: 0.4
        });
        svg.appendChild(line);
      });
      const dot = el("circle");
      attr(dot, { cx: 50*scale, cy: 40*scale, r: 5*scale, fill: "#1D9E75" });
      svg.appendChild(dot);
    }
  },
  {
    id: 2,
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
    draw: (svg, scale) => {
      [[15,15],[35,10],[55,18],[70,12],[20,32],[42,28],[62,30],[78,22],
       [10,48],[30,44],[52,50],[72,42],[20,62],[45,58],[68,55],[85,48]].forEach(([x, y]) => {
        const c = el("circle");
        attr(c, { cx: x*scale, cy: y*scale, r: 5*scale, fill: "none", stroke: "#D85A30", "stroke-width": 1, opacity: 0.55 });
        svg.appendChild(c);
        const d = el("circle");
        attr(d, { cx: x*scale, cy: y*scale, r: 1.5*scale, fill: "#D85A30", opacity: 0.8 });
        svg.appendChild(d);
      });
    }
  },
  {
    id: 3,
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
    draw: (svg, scale) => {
      [[22,40,0,0.35],[44,40,0,0.35],[66,40,0,0.35],[88,40,0,0.35],[44,40,22,1.0]].forEach(([x, y, rot, op]) => {
        const r = el("rect");
        attr(r, {
          x: (x-10)*scale, y: (y-10)*scale,
          width: 20*scale, height: 20*scale, rx: 2,
          fill: "none", stroke: "#888780", "stroke-width": 1.2,
          transform: `rotate(${rot},${x*scale},${y*scale})`,
          opacity: op
        });
        svg.appendChild(r);
      });
    }
  },
  {
    id: 4,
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
    draw: (svg, scale) => {
      const path = el("path");
      attr(path, {
        d: `M${80*scale},${40*scale} Q${50*scale},${20*scale} ${20*scale},${40*scale}`,
        fill: "none", stroke: "#378ADD", "stroke-width": 1.5,
        "stroke-dasharray": `${5*scale},${3*scale}`
      });
      svg.appendChild(path);
      const arr = el("polygon");
      attr(arr, { points: `${18*scale},${34*scale} ${14*scale},${40*scale} ${22*scale},${40*scale}`, fill: "#378ADD" });
      svg.appendChild(arr);
      const dot = el("circle");
      attr(dot, { cx: 80*scale, cy: 40*scale, r: 5*scale, fill: "none", stroke: "#378ADD", "stroke-width": 1.5 });
      svg.appendChild(dot);
    }
  },
  {
    id: 5,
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
    draw: (svg, scale) => {
      for (let i = 0; i < 5; i++) {
        const c = el("circle");
        attr(c, {
          cx: 50*scale, cy: 40*scale,
          r: (8 + i * 9) * scale,
          fill: "none", stroke: "#EF9F27",
          "stroke-width": (1.5 - i * 0.25).toFixed(2),
          opacity: (0.9 - i * 0.17).toFixed(2)
        });
        svg.appendChild(c);
      }
    }
  },
  {
    id: 6,
    name: "Kenopsia",
    hint: "Eerie emptiness of a place that's usually full",
    color: "#534AB7",
    colorName: "deep violet",
    shape: "Grid of occupied positions — one conspicuously absent",
    shapeReason: "Presence is defined by absence. The empty space carries the same visual weight as the filled ones — that's where the feeling lives",
    motion: "Everything frozen, absence at the center",
    energy: "Cool, hollow",
    texture: "Structured, with a void",
    tags: ["absence", "atmosphere", "haunted space"],
    draw: (svg, scale) => {
      [[20,25],[42,25],[64,25],[86,25],[20,45],[42,45],[86,45],[20,65],[42,65],[64,65],[86,65]].forEach(([x, y]) => {
        const r = el("rect");
        attr(r, {
          x: (x-8)*scale, y: (y-8)*scale,
          width: 16*scale, height: 16*scale, rx: 2,
          fill: "#534AB7", opacity: 0.35
        });
        svg.appendChild(r);
      });
      const ghost = el("rect");
      attr(ghost, {
        x: 56*scale, y: 37*scale, width: 16*scale, height: 16*scale, rx: 2,
        fill: "none", stroke: "#534AB7", "stroke-width": 1,
        "stroke-dasharray": `${3*scale},${2*scale}`, opacity: 0.5
      });
      svg.appendChild(ghost);
    }
  },
  {
    id: 7,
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
    draw: (svg, scale) => {
      const r = el("rect");
      attr(r, {
        x: 15*scale, y: 15*scale, width: 70*scale, height: 50*scale, rx: 3,
        fill: "none", stroke: "#E24B4A", "stroke-width": 1.5, opacity: 0.3
      });
      svg.appendChild(r);
      const crack = el("path");
      attr(crack, {
        d: `M${40*scale},${15*scale} L${50*scale},${30*scale} L${44*scale},${40*scale} L${55*scale},${65*scale}`,
        fill: "none", stroke: "#E24B4A", "stroke-width": 2, "stroke-linecap": "round"
      });
      svg.appendChild(crack);
    }
  },
  {
    id: 8,
    name: "Occhiolism",
    hint: "Awareness of how small your perspective is",
    color: "#0F6E56",
    colorName: "forest teal",
    shape: "Nested viewfinders, each framing a smaller portion",
    shapeReason: "You are the innermost frame — looking outward at scale. Each surrounding ring is another layer of context you cannot see from inside your own position",
    motion: "Outward zoom, accelerating",
    energy: "Cool, vertiginous",
    texture: "Geometric, receding",
    tags: ["humility", "scale", "perspective"],
    draw: (svg, scale) => {
      [36, 26, 18, 10].forEach((r, i) => {
        const rect = el("rect");
        attr(rect, {
          x: (50-r)*scale, y: (40-r*0.85)*scale,
          width: r*2*scale, height: (r*1.7)*scale, rx: 2,
          fill: "none", stroke: "#0F6E56", "stroke-width": 1.2,
          opacity: (0.3 + i * 0.2).toFixed(2)
        });
        svg.appendChild(rect);
      });
    }
  },
  {
    id: 9,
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
    draw: (svg, scale) => {
      [[38, 28, 0.18], [22, 16, 0.45], [8, 6, 0.75]].forEach(([rx, ry, op]) => {
        const e = el("ellipse");
        attr(e, {
          cx: 50*scale, cy: 40*scale, rx: rx*scale, ry: ry*scale,
          fill: op > 0.5 ? "#BA7517" : "none",
          stroke: "#BA7517", "stroke-width": op > 0.5 ? 0 : 1.2,
          opacity: op
        });
        svg.appendChild(e);
      });
    }
  },
  {
    id: 10,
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
    draw: (svg, scale) => {
      [25, 78].forEach(cx => {
        const c = el("circle");
        attr(c, { cx: cx*scale, cy: 40*scale, r: 8*scale, fill: "none", stroke: "#D4537E", "stroke-width": 1.5 });
        svg.appendChild(c);
      });
      [
        `M${33*scale},${36*scale} Q${51*scale},${15*scale} ${70*scale},${36*scale}`,
        `M${33*scale},${40*scale} Q${51*scale},${40*scale} ${70*scale},${40*scale}`,
        `M${33*scale},${44*scale} Q${51*scale},${62*scale} ${70*scale},${44*scale}`
      ].forEach((d, i) => {
        const p = el("path");
        attr(p, { d, fill: "none", stroke: "#D4537E", "stroke-width": 1, opacity: (0.3 + i * 0.25).toFixed(2) });
        svg.appendChild(p);
      });
    }
  },
  {
    id: 11,
    name: "Rückkehrunruhe",
    hint: "Feeling that home has changed while you were gone",
    color: "#5F5E5A",
    colorName: "warm gray",
    shape: "Two identical forms, slightly out of register",
    shapeReason: "Not change, but misalignment. The home you left and the home you returned to are the same shape — they just don't quite fit each other anymore",
    motion: "Two layers slowly drifting apart at the edges",
    energy: "Neutral, unsettled",
    texture: "Double-exposure, ghosted",
    tags: ["home", "time", "changed belonging"],
    draw: (svg, scale) => {
      [
        ["M30,60 L30,38 L50,22 L70,38 L70,60 Z", 1.5, "none", 0.65],
        ["M34,62 L34,40 L54,24 L74,40 L74,62 Z", 1.5, "4,2",  0.4]
      ].forEach(([d, sw, dash, op]) => {
        const p = el("path");
        attr(p, {
          d: scalePathD(d, scale),
          fill: "none", stroke: "#5F5E5A", "stroke-width": sw,
          "stroke-dasharray": dash === "none" ? "" : dash,
          opacity: op
        });
        svg.appendChild(p);
      });
    }
  },
  {
    id: 12,
    name: "Altschmerz",
    hint: "Weariness with the same old problems you've always had",
    color: "#993556",
    colorName: "deep rose",
    shape: "A spiral that never quite closes — the same arc, traced again",
    shapeReason: "Not a circle (which would imply completion) but a spiral that keeps returning to almost the same point, slightly inward each time. The tiredness is in the repetition, not the shape itself",
    motion: "Slow inward winding, never arriving",
    energy: "Warm, depleted",
    texture: "Worn, over-traced",
    tags: ["exhaustion", "self-knowledge", "recurring pattern"],
    draw: (svg, scale) => {
      const cx = 50*scale, cy = 40*scale;
      let d = `M${cx},${cy}`;
      const turns = 3.2, steps = 80;
      for (let i = 1; i <= steps; i++) {
        const t = (i / steps) * turns * 2 * Math.PI;
        const r = (i / steps) * 28 * scale;
        d += ` L${(cx + Math.cos(t) * r).toFixed(2)},${(cy + Math.sin(t) * r).toFixed(2)}`;
      }
      const spiral = el("path");
      attr(spiral, { d, fill: "none", stroke: "#993556", "stroke-width": 1.4, opacity: 0.75, "stroke-linecap": "round" });
      svg.appendChild(spiral);
      const dot = el("circle");
      attr(dot, { cx, cy, r: 2.5*scale, fill: "#993556", opacity: 0.5 });
      svg.appendChild(dot);
    }
  },
  {
    id: 13,
    name: "Chrysalism",
    hint: "Tranquility of being indoors during a storm",
    color: "#085041",
    colorName: "deep forest",
    shape: "Closed container, turbulence pressing against it from outside",
    shapeReason: "The boundary between inside and outside is the whole feeling — safety defined entirely by what it excludes. The outer marks are agitated; the interior is still",
    motion: "Outer surface vibrating, inner space motionless",
    energy: "Cool outside, warm within",
    texture: "Taut boundary, serene interior",
    tags: ["shelter", "safety", "intimate warmth"],
    draw: (svg, scale) => {
      const outer = el("ellipse");
      attr(outer, { cx: 50*scale, cy: 40*scale, rx: 36*scale, ry: 26*scale, fill: "none", stroke: "#085041", "stroke-width": 1, opacity: 0.25 });
      svg.appendChild(outer);
      [[-30,-16],[-20,-20],[18,-18],[28,-14],[-32,10],[-24,18],[20,16],[30,10],[-10,-24],[10,-22],[-14,22],[12,20]].forEach(([dx, dy]) => {
        const line = el("line");
        const nx = (50+dx)*scale, ny = (40+dy)*scale;
        const angle = Math.atan2(dy, dx);
        const len = 7*scale;
        attr(line, {
          x1: nx, y1: ny,
          x2: (nx + Math.cos(angle+0.4)*len).toFixed(2),
          y2: (ny + Math.sin(angle+0.4)*len).toFixed(2),
          stroke: "#085041", "stroke-width": 1, opacity: 0.4
        });
        svg.appendChild(line);
      });
      const inner = el("ellipse");
      attr(inner, { cx: 50*scale, cy: 40*scale, rx: 18*scale, ry: 13*scale, fill: "none", stroke: "#085041", "stroke-width": 1.5, opacity: 0.85 });
      svg.appendChild(inner);
      const fill = el("ellipse");
      attr(fill, { cx: 50*scale, cy: 40*scale, rx: 18*scale, ry: 13*scale, fill: "#085041", opacity: 0.12 });
      svg.appendChild(fill);
    }
  },
  {
    id: 14,
    name: "Adronitis",
    hint: "Frustration at how long it takes to know someone",
    color: "#3266ad",
    colorName: "slate blue",
    shape: "Two forms approaching — layers of opacity between them, not yet reached",
    shapeReason: "The distance isn't space, it's time. Each translucent layer is a week, a month, a guarded conversation. The forms are close but the layers between them are the whole feeling",
    motion: "Slow approach, layers peeling away one at a time",
    energy: "Cool, impatient",
    texture: "Stratified, accumulating",
    tags: ["intimacy", "time", "frustrated closeness"],
    draw: (svg, scale) => {
      const left = 22*scale, right = 78*scale, cy = 40*scale, r = 10*scale;
      [0.15, 0.25, 0.38, 0.55].forEach((op, i) => {
        const lc = el("circle");
        attr(lc, { cx: left + i*5*scale, cy, r: r - i*scale, fill: "none", stroke: "#3266ad", "stroke-width": 1, opacity: op });
        svg.appendChild(lc);
        const rc = el("circle");
        attr(rc, { cx: right - i*5*scale, cy, r: r - i*scale, fill: "none", stroke: "#3266ad", "stroke-width": 1, opacity: op });
        svg.appendChild(rc);
      });
      const lc = el("circle");
      attr(lc, { cx: left, cy, r: r*0.45, fill: "#3266ad", opacity: 0.75 });
      svg.appendChild(lc);
      const rc = el("circle");
      attr(rc, { cx: right, cy, r: r*0.45, fill: "#3266ad", opacity: 0.75 });
      svg.appendChild(rc);
      const gap = el("line");
      attr(gap, {
        x1: (left+r*0.6).toFixed(1), y1: cy,
        x2: (right-r*0.6).toFixed(1), y2: cy,
        stroke: "#3266ad", "stroke-width": 1,
        "stroke-dasharray": `${2*scale},${3*scale}`, opacity: 0.3
      });
      svg.appendChild(gap);
    }
  }
];
