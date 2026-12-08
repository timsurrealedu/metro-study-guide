# 04 · Visual kits

A kit is a visual you **describe with data** instead of drawing. One call in
`visuals.js` per visual:

```js
Kit.flow("k-molemap", { nodes: [...], steps: [...] });
```

and an empty box in `content.html`:

```html
<div class="viz" id="k-molemap"></div>
```

Every kit gets the standard player (Start over · Back · Play · Next), the step bars,
the caption ("Step 2 of 4", title, what to notice), light and dark colours, the line
colour, and the Animations switch. Pictures: [visual-guide.html § 4](visual-guide.html#s3).

## How kits stay readable on phones

Kits measure the **real on-screen width** of their box and redraw when it changes
(rotate a phone, open the sidebar, switch to explainer mode). Text is drawn at fixed
pixel sizes (15 px titles, 13 px notes), so a phone gets a re-laid-out picture with
real-size text, never a shrunken laptop drawing:

| Kit | Wide box | Narrow box |
|---|---|---|
| flow | rows of up to 4 boxes (`cols`) | one column for a simple chain (< 480 px); 2 columns for a branching flow |
| cycle | ring of boxes around a centre label (≥ 500 px) | a list with a return arrow down the right side |
| timeline | horizontal axis, cards above and below (≥ 600 px, ≤ 9 events) | vertical list |
| graph | plot 50 % as tall as wide (200–330 px) | same, fewer ticks |
| bars | vertical bars (≥ 520 px, ≤ 8 bars) | horizontal bars |
| particles | box 50 % as tall as wide | same |
| derive, annotate | HTML: wraps like text | same |
| diagram | your SVG, scaled to the width | scaled; keep it ≤ 480 units wide for phones (see below) |
| tree | tidy top-down Bezier tree | indented vertical hierarchy tree with edge pills |

## Semantic Continuity & Anatomy Bar (v1.5)

Across `graph`, `diagram`, `flow`, `cycle`, `timeline`, `bars`, and `tree`, items can set:
- `role`: `"v"` (input/variable), `"c"` (coef/decision/param), `"f"` (function/process/rule), `"g"` (group/region), `"r"` (result/output/leaf), `"k"` (asymptote/error/prune), `"a"` (vector/aux). Matches `.eq`, `<span class="m">`, `Kit.derive`, `.t-chip`, and `[data-role]` table cells in the same `.sec`.
- `use`: plain-English explanation of what this part is and does, shown live in the `.k-use` inspector bar on hover/tap.
- `legend`: auto-generated `.k-legend` key (or pass an array of `{ role?, feat?, swatch?, label, use? }`; `legend: false` disables).

## Choosing a kit

| You want to show… | Kit | Typical subjects |
|---|---|---|
| A process with stages; cause → effect; a method | `flow` | Chemistry methods, law-making, causes of a war, writing process, scientific method |
| A branching hierarchy, decision, or search tree | `tree` | ID3 decision trees, Minimax/Alpha-Beta, syntax parse trees, taxonomy, recursion |
| A loop that repeats | `cycle` | Water, carbon, nitrogen cycles; business cycle; Krebs; liturgical year |
| Events in time | `timeline` | History, history of science, a novel's plot, a person's life |
| A relationship between two quantities | `graph` | Maths functions, physics motion, rates, supply and demand, population |
| Amounts compared, or one amount changing | `bars` | Moles, energy, population shares, budgets, election results |
| Moving particles | `particles` | Kinetic theory, collision theory, diffusion, gas pressure, equilibrium |
| A worked solution | `derive` | Maths, physics and chemistry calculations, accounting |
| Close reading of a text | `annotate` | English poems and prose, history sources, civics articles (UUD), scripture |
| A labelled picture whose parts light up | `diagram` | Cells, organs, circuits, a free-body diagram, a map, a timeline image |
| Real software UI / lab workflow screenshots | `gui` | Anaconda, Excel, IDE/terminal steps, circuit simulators |
| Classroom whiteboard / annotated slide captures | `board` | Hand-drawn derivations, live pen annotations, chalkboard diagrams |
| Anything else | custom ([05](05-custom-visuals.md)) | A one-off animation |

## Options every kit takes

| Option | Meaning |
|---|---|
| `alt` | What the visual shows, for screen readers. Always set it. |
| `steps` | Array of steps. Every step has `t` (title) and `d` (what to notice; HTML allowed) plus kit-specific fields. If you leave `steps` out, most kits make one step per item. |
| `ms` | Milliseconds per step when playing (default 3800; derive 4200, annotate 4500, particles 5000). |
| `on(i, el, step)` | Optional callback after each step is drawn, to add your own touches. |

Every kit returns the player: `{show(i), stop(), i, bar, cap}`.

Colours: the first item uses the **line colour** (`--pc`); others cycle through the
comparison palette `--c1…--c4` (blue, green, violet, pink). Any colour can be given as
a CSS value, preferably a token: `"var(--c2)"`, `"var(--text-3)"`.

---

## Kit.flow — boxes and arrows

```js
Kit.flow("k-law", {
  alt: "Five stages of law-making.",
  nodes: [
    {t: "Perencanaan", sub: "Planning: listed in Prolegnas"},
    {t: "Penyusunan", sub: "Drafting"},
    {t: "Pembahasan", sub: "Discussion, two levels"},
    {t: "Pengesahan", sub: "Approval and signing"},
    {t: "Pengundangan", sub: "Published", tag: "law"}
  ],
  cols: 3,
  steps: [
    {t: "Planning", d: "Bills are planned in Prolegnas.", on: [0]},
    …
  ]
});
```

| Field | Meaning |
|---|---|
| `nodes[]` | `{t, sub?, tag?, id?}`: title, small note, a pill label, an id for `edges` |
| `edges` | `[[from, to, "label"?], …]` by index or node id. Default: a chain 0→1→2… |
| `cols` | Most boxes per row (default 4; fewer if the box is narrow) |
| `boxWidth` | Widest a box may be (default 240) |
| `steps[].on` | Boxes to light up. Boxes before the furthest lit one show as done; later ones fade. |
| `steps[].upTo` | Treat everything up to this box as done |

Arrows are elbowed; an arrow that would cross a box is routed down the gap between
columns. Arrow labels get room automatically.

## Kit.cycle — a loop

```js
Kit.cycle("k-water-cycle", {
  center: {t: "The water cycle", sub: "powered by the Sun"},
  nodes: [{t: "Evaporation", sub: "liquid → vapour"}, {t: "Condensation"}, {t: "Precipitation"}, {t: "Collection"}],
  steps: [
    {t: "Evaporation", d: "…", on: [0]}, …,
    {t: "And round again", d: "…", on: [0], all: true, loop: true}
  ]
});
```
`steps[].all` marks every stage done; `loop` lights the arrow back to the start.

## Kit.timeline — events in order

```js
Kit.timeline("k-1914", {
  events: [{date: "28 Jun", t: "Franz Ferdinand shot", sub: "in Sarajevo"}, …],
  scale: "time",      // optional: space events by their numeric date (years)
  steps: [{t: "28 June: the trigger", d: "…", on: [0]}, …]
});
```
Without `scale`, events are evenly spaced. With `scale: "time"`, the dates must be
numbers (like `1945`).

## Kit.graph — functions, sliders, points

```js
Kit.graph("k-parabola", {
  x: {min: -6, max: 6, label: "x"},            // step: tick spacing (optional)
  y: {min: -6, max: 10, label: "y"},
  params: {a: {label: "a", min: -3, max: 3, step: .1, value: 1},
           c: {label: "c", min: -5, max: 5, step: .5, value: 0, unit: ""}},
  fns: [{f: (x, p) => p.a * x * x + p.c, label: "y = ax² + c"}],
  points: [[2, 4, "A"]],                        // fixed dots [x, y, label?]
  readout: p => `vertex at (0, ${p.c})`,       // live HTML readout bar above the plot (wraps cleanly on mobile)
  steps: [
    {t: "y = x²", d: "…", set: {a: 1, c: 0}},
    {t: "Narrower", d: "…", set: {a: 3}},
    {t: "Read a value", d: "…", mark: [{x: 2, label: "y = {y} at x = {x}"}]}
  ]
});
```

| Field | Meaning |
|---|---|
| `fns[]` | `{f(x, p), label?, color?, dash?}`. `p` holds the current parameter values. Breaks in the curve (∞, NaN) are skipped. |
| `params` | Each becomes a slider under the player (`slider: false` hides it). `dp` = decimals shown (default: from `step`), `fmt(v)` = custom text, `unit`. |
| `steps[].set` | Parameter values for this step; they **tween** (0.7 s, or `tween` ms) and the sliders follow. |
| `steps[].show` | Indexes of `fns` to draw (others fade in the legend). |
| `steps[].mark` | Marked points with guide lines: `{x, y?, fn?, label?}`. `x` and `y` may be functions of `p` (a point that moves with the sliders). `{x}` `{y}` in the label are filled in. |
| `readout(p)` | A live text line. |
| `freeLabel` | Heading above the sliders (default "Or try it yourself"). |
| `vlines`, `hlines`, `dots`, `shade` | v1.2: see below. |

### New in v1.2: asymptotes, jumps, endpoint dots and shaded areas

```js
Kit.graph("k-floor", {
  x: {min: -3, max: 5}, y: {min: -3, max: 5},
  fns: [
    {f: x => 1 / (x - 2) + 1, breaks: [2]},            // no vertical stroke at the asymptote
    {f: x => Math.floor(x), breaks: "int"},             // a jump at every whole number
    {f: x => x + 1, domain: [-3, 2]},                   // piecewise: each rule on its own interval
    {f: x => 4, domain: [2, 5]}
  ],
  vlines: [{x: 2, label: "x = 2"}],                     // dashed vertical line (asymptote, bound x = a)
  hlines: [{y: 1, label: "y = 1", at: "left"}],         // dashed horizontal line (asymptote y = b)
  dots: [{x: 2, y: 3, fn: 2, open: true}, {x: 2, y: 4, fn: 3}],   // ○ not included, ● included
  shade: [{fn: 0, from: 3, to: 4, label: "A"}],        // area between a curve and the x-axis
  steps: [{t: "…", d: "…", shade: [], dots: []}]       // a step may replace any of these four
});
```

| Field | Meaning |
|---|---|
| `fns[].domain` | `[a, b]`: draw the curve only for a ≤ x ≤ b (a piece of a piecewise function). `a`, `b` may be functions of `p`. |
| `fns[].breaks` | x values where the curve jumps: the pen lifts there, so floor, ceiling, piecewise and rational graphs are never joined by a vertical stroke. `"int"` = every whole number. The curve stops a hair before each break, so `Math.floor` reads the left piece correctly. |
| `vlines[]` | `{x, label?, dash?, color?, at?, side?}`: a vertical line. Dashed unless `dash: false`. `x` may be a function of `p`. Label at the top (`at: "bottom"` to move it), on whichever side fits (`side: "left"`/`"right"` to choose). `{x}` in the label is filled in. |
| `hlines[]` | `{y, label?, dash?, color?, at?, below?}`: a horizontal line. Label on the right (`at: "left"`), above the line (`below: true` to put it under). |
| `dots[]` | `{x, y?, fn?, open?, label?, color?}`: an endpoint dot. `open: true` draws a hollow circle (endpoint **not** included); otherwise filled (included). Without `y`, the dot sits on curve `fn`. Colour = that curve's colour. |
| `shade` | One area or a list: `{fn?, fn2?, from, to, label?, color?, lx?, ly?}`. Fills between curve `fn` (default 0) and curve `fn2`, or the x-axis if `fn2` is left out, from x = `from` to x = `to`. First area uses the line colour, later ones `--c2…`. Use a second colour for parts below the axis (negative integral). The label sits in the middle (`lx`, `ly` move it). |
| `zones[]` | `{x1?, x2?, y1?, y2?, label?, role?, color?, use?}`: translucent background region behind curves. |
| `tangents[]` | `{fn?, x, y?, m?, len?, triangle?, dx?, role?, color?, label?, use?}`: tangent line at `x` (`{x}`, `{y}`, `{m}` supported in `label`), with optional rise/run guide `triangle: true`. |
| `riemann[]` | `{fn?, from, to, n, mode?, role?, color?, label?, use?}`: Riemann rectangles (`mode`: `"left"`, `"right"`, `"mid"`) with sample-point dots. `n` may be a function of `p`; `{n}` and `{sum}` work in `label` and `readout(p, info)`. |
| `vectors[]` | `{from: [x1,y1], to: [x2,y2], role?, color?, label?, dash?, use?}`: vector arrow with matching colored arrowhead (endpoints may be functions of `p`). |
| `probe` | Set `false` to disable the interactive hover curve probe on standalone graphs. |
| `drawOn` | Set `false` to disable stroke draw-on animation when a curve first appears. |
| `steps[].zones`, `vlines`, `hlines`, `dots`, `shade`, `tangents`, `riemann`, `vectors` | Replace the top-level value while that step is shown (`[]` hides them). Leave out to keep the top-level value. |

Shading is drawn under the axes and curves; dots and labels on top. Everything follows
light and dark mode (`.k-vl`, `.k-dot`, `.k-dot.open`, `.k-shade`).

## Kit.bars — amounts

```js
Kit.bars("k-moles12", {
  unit: "mol", max: 7, fmt: v => v.toFixed(1),
  bars: [{t: "Carbon (Mr 12)"}, {t: "Magnesium (Mr 24)"}, {t: "Hydrogen (Mr 2)"}],
  steps: [
    {t: "Guess first", d: "…", v: [null, null, null]},   // null = a "?" bar
    {t: "Carbon", d: "…", v: [1, null, null], hi: [0]},
    …
  ]
});
```
`steps[].v` sets the values (they animate); `null` draws a dashed "?" bar for
predict-first questions; `hi` highlights some bars and fades the rest.

## Kit.particles — moving particles

```js
Kit.particles("k-collide", {
  kinds: [{label: "A", n: 16, color: "var(--c4)"}, {label: "B", n: 16, color: "var(--c1)"}, {label: "product", n: 0, color: "var(--c3)"}],
  react: {a: 0, b: 1, make: 2, ea: 2.1},   // A + B → product when they hit hard enough
  temp: {value: .6, min: .3, max: 3},       // the Temperature slider (slider:false to hide)
  steps: [
    {t: "Cold", d: "…", temp: .6, reset: true},
    {t: "Hot", d: "…", temp: 2.4, reset: true},
    {t: "Catalyst", d: "…", temp: .6, reset: true, catalyst: true}
  ]
});
```
Elastic collisions between particles and with the walls. Without `react` the counter
shows wall hits per second (gas pressure). `catalyst` lowers the energy needed to
react. `n: [16, 16, 0]` in a step re-seeds with new counts. Particles only move while
Animations are on and the box is on screen.

## Kit.derive — Photomath-style worked solution

```js
Kit.derive("k-water", {
  given: "Solve for [[x|v]]:",
  legend: [{ role: "c", label: "Multiplier" }, { role: "r", label: "Result" }],
  graph: { x: {min:-4, max:4}, y: {min:-2, max:10}, fns: [{f: x => x*x}] }, // optional synced graph
  lines: [
    {
      t: "Distribute",
      op: "3 \\cdot 2x",
      why: "Multiply [[3|c]] across the group.",
      frames: [
        { m: "[[3|c|m3]]([[2x|v|t1]] - [[4|c|t2]]) [[= 12|s|rhs]]", dur: 1450 },
        { m: "[[3 \\cdot 2x|c|p1]] - [[3 \\cdot 4|c|p2]] [[= 12|s|rhs]]", from: { p1: "m3", p2: "m3" }, dur: 1700 },
        { m: "[[6x|v|p1]] - [[12|c|p2]] [[= 12|s|rhs]]" }
      ],
      how: ["Multiply 3 × 2x = 6x.", "Multiply 3 × (−4) = −12."],
      tip: { rule: "a(b - c) = ab - ac", body: "Distribute before combining constants." },
      graph: { mark: [{x: 2}] } // optional graph override for this step
    },
    { m: "[[x = 4|r]]", why: "Add 12 and divide both sides by 6.", t: "Solve", final: true }
  ]
});
```

Line syntax (also usable anywhere via `Kit.math("…")`, `.eq`, and `<span class="m">…</span>`):

| Write | Get |
|---|---|
| `[[x]]` | highlighted change |
| `[[expr\|role\|tid]]` | semantic color role (`v` var, `c` coef, `f` fn, `g` grp, `r` res, `k` cancel/bad, `a` accent, `s` neutral untouched stay) + optional `tid` for cross-highlighting and differential FLIP motion |
| `~~x~~` or `~~x\|tid~~` | animated 3-beat cancel (highlight → horizontal strike → collapse), controllable via inline `‹` / `↻` / `›` frame controls |
| `frames` (line property) | array of micro-frames `{ m, strike?, from?, dur? }` so every mathematical operation (distributing via `from`, both-sides addition/subtraction/division, merging, simplifying) animates meaningfully while `s`-tagged terms stay untouched |
| `after` (line property) | shorthand for a post-cancellation simplified frame (`{ m: "4x ~~-7 + 7~~ = 9 + 7", after: "4x = 16" }`) |
| `\frac{a}{b}`, `\binom{n}{k}` | stacked fraction, binomial coefficient |
| `x^{2}`, `x_{1}` | superscript, subscript |
| `\sqrt{x}`, `\sqrt[n]{x}` | square root, nth root |
| `\int_{a}^{b}`, `\sum_{k=1}^{n}`, `\prod`, `\lim_{x \to 0}` | stacked big operators with limits |
| `\vec{v}`, `\dot{x}`, `\abs{x}`, `\dd{x}` | vector arrow, dot derivative, absolute value bars, differential dx |
| `\begin{bmatrix}...\end{bmatrix}` | matrix (`bmatrix`, `pmatrix`, `vmatrix`, `cases`) |
| `\times \div \pm \le \ge \neq \approx \to \cdot \pi \theta \Delta \alpha \beta \lambda \mu \omega \rightleftharpoons \infty \degree` | × ÷ ± ≤ ≥ ≠ ≈ → · π θ Δ α β λ μ ω ⇌ ∞ ° |

Tap any step row to jump directly to it, use `[ ‹ | ⏸ n/N | › ]` to step or pause frames, click **How** / **Why** tabs to expand micro-steps and rules, or attach `visual: { alt, vb, svg, render(i, svg, step) }` for a custom synced SVG beside the derivation. `final: true` highlights the final answer. Legacy plain `m` lines without `frames` automatically split multi-row or chained equations into progressive reveal frames (`autoFrames: false` opts out) and auto-color variables, math functions, currency/percentages, and bracket depth.

## Kit.annotate — a passage with notes

```js
Kit.annotate("k-grey", {
  text: "“[[The lamps are going out|lamps]] [[all over Europe|scale]] …”",
  source: "Sir Edward Grey, <i>Twenty-Five Years</i> (1925)",
  notes: {lamps: {t: "A metaphor", d: "…"}, scale: {t: "How big", d: "…"}},
  steps: [{t: "…", d: "…", hi: ["lamps"]}]     // optional: default one step per note
});
```
`[[words|key]]` marks a phrase; several phrases can share a key. Each note may set its
own `color`. `serif: false` uses the sans-serif font. Use `<br>` for line breaks in
poems. Only quote public-domain or teacher-provided texts.

## Kit.diagram — your drawing, step by step

```js
Kit.diagram("k-fbd", {
  vb: "60 64 480 236",                 // viewBox
  svg: `<g data-part="w">…arrow…</g>
        <text data-label="w" x="314" y="276" class="tb">Weight</text>
        <g data-step="2">…appears from step 2…</g>
        <g data-only="0,3">…only on steps 0 and 3…</g>`,
  steps: [
    {t: "All four forces", d: "…", labels: ["w", "n", "p", "f"]},
    {t: "Up and down cancel", d: "…", focus: ["w", "n"]}
  ]
});
```

| Attribute in your SVG | Behaviour |
|---|---|
| `data-part="x"` | Fades back when a step has `focus` that doesn't include `x` |
| `data-label="x"` | Shown when the step's `labels` (or `focus`) include `x` |
| `data-step="n"` | Hidden before step n |
| `data-only="a,b"` | Shown only on those steps |

Use the SVG classes from [05](05-custom-visuals.md) (`f-pc`, `s-pc`, `tb`, `ts`, …) so
colours follow the theme. Add `parts: { id: { label, role?, use?, swatch? } }` to wire interactive click-to-focus and the `.k-use` purpose bar. For phones, keep the drawing about 480 units wide or add
`class="viz narrow"` for tall drawings: text in SVG drawings scales with the drawing.

## Kit.tree — hierarchical & decision trees

```js
Kit.tree("k-id3", {
  alt: "Decision tree splitting weather data.",
  root: {
    id: "root", t: "Outlook?", kind: "root", role: "c",
    use: "Root picks the attribute with highest Information Gain.",
    children: [
      { id: "sunny", edge: "Sunny", t: "Humidity?", kind: "decision", role: "c", children: [...] },
      { id: "over", edge: "Overcast", edgeRole: "r", t: "Play = Yes", kind: "leaf", role: "r" }
    ]
  },
  steps: [
    { t: "Choose root", d: "…", on: ["root"], reveal: ["root"] },
    { t: "Branch on Overcast", d: "…", on: ["over"], reveal: ["root", "sunny", "over"] }
  ]
});
```

| Field | Meaning |
|---|---|
| `root` | Nested `{ id?, t, sub?, tag?, kind?, role?, attrs?, order?, edge?, edgeRole?, use?, children? }`. `kind`: `"root"`, `"decision"`, `"branch"`, `"leaf"`, `"pruned"`, `"nt"`, `"term"`. |
| `attrs` | Optional array `[{ k, v?, pending?, role?, use?, at? }]` of live node attributes (e.g. `.val`, `.i`, `.s`) shown as stacked color-coded rows inside `compact` nodes. |
| `deps` | Optional dependency DAG overlay `[{ id?, from, to, kind?: "syn"|"inh"|"merge", role?, label?, use?, curve? }]` supporting `"nodeId.attrKey"` endpoints, curved Bezier arrows, active-only pills, and quiet parse-tree skeleton lines. |
| `compact` | Auto-enabled when `deps` is present or tree > 9 nodes; uses proportional leaf widths and compact nonterminal/terminal boxes. |
| `zoom` | Auto-enabled on dense/dependency trees or whenever the tree exceeds the viewport width (e.g. phones); adds **Auto / Zoomed / Overview** + `−`/`+` zoom controls and drag-to-pan / pinch-to-zoom. Set `zoom: false` to disable. |
| `board`, `hud`, `memo` | Optional `board` (`{ kind: "queens"\|"sudoku", size: 4 }`), `hud` chips (`best_so_far`, `ub`), and `memo` (`{ nodes, edges, steps }`) tab toggle between exponential Recursion Tree and collapsed Memoization DAG. |
| `orientation` | `"auto"` (true branching top-down tree on all screens with 2D focus zoom on phones), `"top"`, or `"left"` (indented vertical list). |
| `showPath` | Highlights the active node's path from root (`true` by default when `deps` is omitted). |
| `steps[].reveal` | Node IDs (plus ancestors) revealed so far, or `"all"`. |
| `steps[].on`, `visit`, `prune`, `deps`, `doneDeps`, `order`, `attrs`, `overview` | Active/visited/pruned subtrees plus active/done dependency arrows, evaluation order watermark, revealed attributes, and full-view zoom-out trigger. |

> **Zero-Skipped-Nodes & In-Depth Walkthrough Standard (`check.py` enforced):** Every non-terminal node in `Kit.tree` (and its nested `memo` DAG) must have a plain-English `use:` tooltip and appear in at least one step's `on: [...]` (`<= 2` nodes per non-overview step). Every step `d` must be `>= 12` words explaining *where we are*, *exact numbers or rule checked*, *why it continues or gets cut*, and *what happens next*—never assuming unexplained jargon. If `board` is present, update `board` on every step. End with an `overview: true` summary step.

## Kit.dag — directed acyclic graphs (Sugiyama layered DAG)

```js
Kit.dag("k-expr-dag", {
  alt: "Expression DAG sharing common subexpression (b - c).",
  nodes: [
    { id: "plus", t: "+", sub: "Sum", role: "r" },
    { id: "mul1", t: "*", role: "c" },
    { id: "sub", t: "b - c", shared: true, role: "f", use: "Shared subtree reused by both branches." },
    { id: "a", t: "a", role: "v" }, { id: "d", t: "d", role: "v" }
  ],
  edges: [
    { from: "plus", to: "mul1" }, { from: "mul1", to: "a" },
    { from: "mul1", to: "sub" }, { from: "plus", to: "sub" }
  ]
});
```

| Field | Meaning |
|---|---|
| `nodes` | `[{ id, t, sub?, tag?, role?, layer?, order?, shared?, use? }]`. Nodes with > 1 parent (or `shared: true`) render with a double-halo `.k-dag-shared` ring. |
| `edges` | `[{ id?, from, to, label?, role?, kind?, use? }]`. Uses longest-path topological ranking, 2-pass barycenter crossing reduction, and side-channel skip-layer routing. |
| `rankDir`, `edgeLabels`, `showOrder`, `zoom` | Optional `"TB"` (default) / `"BT"` direction, `"all"` edge pills (default active-only), topological `.k-ord` numbering (`true`), and 2D camera **Auto / Zoomed / Overview** controls (auto-enabled for ≥ 7 nodes, ≥ 4 layers, or whenever wider than the viewport on mobile). |
| `steps` | Optional `{ t, d, on, visit, edges, reveal, overview }`; defaults to wave-by-wave Kahn topological evaluation. For teaching guides, author explicit node-by-node steps (`<= 2` nodes in `on`, `>= 12` words in `d`, `use:` on every node, `overview: true` at the end) — `check.py` warns if any node is skipped. |

## Kit.dp — DP tables & dependency fill (`1d`, `2d`, `interval`, `bitmask`)

- `mode`: `"1d"` (Kadane, LIS + `parent[i]` + curved dependency arcs), `"2d"` (LCS with `↖`/`↑`/`←` `dir` glyphs, 0/1 Knapsack + optional `rolling` right-to-left vs left-to-right toggle), `"interval"` (upper-triangular diagonal fill $l = 2 \dots n$, `split` bracket bar), or `"bitmask"` (Held-Karp `dp[S, v]` grouped by $|S|$ with bitmask pills).
- Supports `tabs` (multi-problem switcher), `hud` chips, live `step.eq` formula bar, and click-cell-to-jump.

## Kit.network — graphs, shortest paths, Metric TSP & 3-SAT gadgets

- Supports `tabs`, `nodes: [{ id, t, x, y, role?, use? }]` (`0..100`), `edges: [{ from, to, label?, w?, cls?, undir? }]`, `hud` chips (PQ / Kahn queue / pass count), `parens` (Parenthesis Theorem `[d, f]` ruler), and `sat: { vars, clauses, init }` (interactive 3-SAT $\le_P$ Independent Set clause triangles + conflict edges).
- Add `equiv` on `Kit.flow` for a live $x \in A \iff F(x) \in B$ equivalence banner.

## Kit.trim & Kit.venn — FPTAS trimming & Complexity Venn

- `Kit.trim(id, { items, target, eps })`: interactive `MERGE-LISTS` + `TRIM(L, δ)` simulator with live `ε` slider and error-bound chips.
- `Kit.venn(id, { steps })`: Complexity Class Venn diagram (`P`, `NP`, `NPC = NP ∩ NP-hard`, `NP-hard`) with an interactive `P ≠ NP` ↔ `P = NP` collapse toggle.

## Kit.gui & Kit.board — grounded UI & whiteboard walkthroughs

```js
Kit.gui("k-1-1", {
  alt: "Open Anaconda Prompt and activate environment.",
  frames: {
    f1: { img: "assets/gui-001.webp", w: 1280, h: 720, app: "Anaconda Prompt" }
  },
  steps: [
    {
      frame: "f1",
      t: "Activate power environment",
      d: "Run the activate command before launching manage.py.",
      cmd: "conda activate ppe",
      zoom: [80, 120, 640, 420],
      marks: [
        { kind: "box", n: 1, x: 140, y: 210, w: 320, h: 48, label: "conda activate ppe", role: "v" },
        { kind: "click", n: 2, x: 520, y: 234, label: "Press Enter", role: "c" }
      ],
      hotspot: {
        q: "Click the prompt line where the environment is activated.",
        target: [140, 210, 320, 48],
        ok: "Correct — activate the environment first.",
        hint: "Look inside the terminal window."
      }
    }
  ]
});
```

| Field | Meaning |
|---|---|
| `frames` | `{ fid: { img, w, h, app? } }`: WebP (`<= 1280px`) assets inlined into `window.ASSETS` by `build.py`. |
| `marks[]` | Normalized `0..1000` overlays: `box`, `type` (`value?`), `highlight` (`x, y, w, h`), `circle` (`x, y, r`), `click` (`x, y`), `arrow` (`from: [x,y], to: [x,y]`), plus `label`, `n`, `role`. Keep all marks inside `[12, 988]` to pass `check.py`'s edge-clip guard. |
| `zoom`, `cmd`, `hotspot`, `compare` | Optional `[x, y, w, h]` auto-zoom box, copyable `$ cmd` chip, interactive click-the-UI `hotspot` challenge, and draggable Before/After `compare` slider. Mobile supports pinch/button zoom (`1×–4×`) and live `Expand` modal. |
| QA tools | Run `tools/check.py` (0 errors/warnings) and `tools/audit_marks.py` (close-up crops + pixel-std blank-box check) before `tools/build.py`. |

---

## When a kit is almost right

- Add your own touch in `on(i, el, step)`: it runs after each step is drawn.
- Wrap a kit call in a function to compute values (the supply-and-demand example in
  `examples/gallery/visuals.js` computes the moving equilibrium).
- Otherwise draw it yourself: [05 Custom visuals](05-custom-visuals.md).
