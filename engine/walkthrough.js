/* =====================================================================
   METRO ENGINE v2.0 · GUI WALKTHROUGH & WHITEBOARD OVERLAY ENGINE
   Adds Kit.gui(id, spec) and Kit.board(id, spec) on top of V & Engine.
   Normalized 0..1000 X/Y coordinates mapped onto true image aspect ratio.
   ===================================================================== */
(function () {
  const E = window.Engine, V = window.V, Kit = window.Kit;
  if (!E || !V || !Kit) return;
  const $ = E.$, $$ = E.$$, h = E.h;
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const asset = p => (window.ASSETS && window.ASSETS[p]) || p;
  const ROLE = { k: "var(--m-k)", r: "var(--m-r)", v: "var(--m-v)", c: "var(--m-c)", g: "var(--m-g)", a: "var(--m-a)" };

  let uid = 0, modal = null, modalRestore = null;
  function closeModal() {
    if (modalRestore) { modalRestore(); modalRestore = null; }
    if (modal) { modal.remove(); modal = null; }
    document.removeEventListener("keydown", onEsc);
  }
  function onEsc(e) { if (e.key === "Escape") closeModal(); }
  function openModal(title, bar, svgEl) {
    closeModal();
    const phBar = document.createComment("kw-bar"), phSvg = document.createComment("kw-svg");
    bar.before(phBar); svgEl.before(phSvg);
    modalRestore = () => {
      if (phBar.parentNode) phBar.parentNode.insertBefore(bar, phBar);
      if (phSvg.parentNode) phSvg.parentNode.insertBefore(svgEl, phSvg);
      phBar.remove(); phSvg.remove();
      const exp = $('[data-act="expand"]', bar);
      if (exp) exp.textContent = "Expand";
    };
    modal = h("div", { class: "kw-modal", role: "dialog", "aria-modal": "true", "aria-label": title || "Screenshot view" });
    const box = h("div", { class: "kw-mbox" });
    const top = h("div", { class: "kw-mtop" }, `<span>${esc(title || "Walkthrough View")}</span><button type="button" class="kw-btn" aria-label="Close">Close ✕</button>`);
    const mstage = h("div", { class: "kw-mstage" });
    const exp = $('[data-act="expand"]', bar);
    if (exp) exp.textContent = "Close ✕";
    mstage.append(bar, svgEl);
    box.append(top, mstage);
    modal.appendChild(box);
    document.body.appendChild(modal);
    $(".kw-btn", top).onclick = closeModal;
    modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", onEsc);
  }

  function copyCmd(text, btn) {
    const done = () => {
      btn.textContent = "Copied"; btn.classList.add("ok");
      setTimeout(() => { btn.textContent = "Copy"; btn.classList.remove("ok"); }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = h("textarea", { style: "position:fixed;opacity:0;left:-9999px" });
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    ta.remove(); done();
  }

  function fitPills(svg, W, H, sc) {
    const pills = $$(".kw-pill,.kw-type", svg);
    if (!pills.length) return true;
    const boxes = [];
    for (const g of pills) {
      const rect = $("rect", g), txt = $(".kw-pt", g);
      if (!rect || !txt) continue;
      let tw = 0;
      try { tw = txt.getComputedTextLength(); } catch (_) {}
      if (!tw) { try { tw = txt.getBBox().width; } catch (_) {} }
      if (!tw) return false;
      const cx = +g.dataset.cx, padL = +g.dataset.padl, padR = +g.dataset.padr;
      const hasN = g.dataset.hasn === "1", nr = +g.dataset.nr, gapN = +g.dataset.gapn;
      const ph = +rect.getAttribute("height"), py0 = +rect.getAttribute("y");
      const leftOff = padL + (hasN ? nr * 2 + gapN : 0);
      const pw = Math.max(36 * sc, leftOff + tw + padR);
      const px = V.clamp(cx - pw / 2, 6, W - pw - 6);
      rect.setAttribute("x", px.toFixed(1));
      rect.setAttribute("width", pw.toFixed(1));
      if (hasN) {
        const ncx = px + padL + nr;
        const nc = $("circle", g), nt = $(".kw-nt", g);
        if (nc) nc.setAttribute("cx", ncx.toFixed(1));
        if (nt) nt.setAttribute("x", ncx.toFixed(1));
      }
      txt.setAttribute("x", (px + leftOff).toFixed(1));
      const lid = g.dataset.lid;
      if (lid) {
        const line = svg.getElementById(lid);
        if (line) {
          const ax = +line.getAttribute("x1");
          line.setAttribute("x2", V.clamp(ax, px + 6, px + pw - 6).toFixed(1));
        }
      }
      boxes.push({ g, rect, lid, px, py: py0, pw, ph });
    }
    // Nudge any overlapping pills vertically after exact browser widths are known
    const hit = (a, b) => a.px - 2 < b.px + b.pw + 2 && a.px + a.pw + 2 > b.px - 2 && a.py - 2 < b.py + b.ph + 2 && a.py + a.ph + 2 > b.py - 2;
    for (let i = 1; i < boxes.length; i++) {
      const b = boxes[i];
      if (!b.g.classList.contains("kw-pill")) continue;
      let tries = 0;
      while (boxes.slice(0, i).some(a => hit(a, b)) && tries++ < 4) {
        const dy = (b.ph + 6 * sc) * (tries % 2 === 1 ? -1 : 1) * Math.ceil(tries / 2);
        const ny = V.clamp(b.py + dy, 6, H - b.ph - 6);
        const shift = ny - b.py;
        b.py = ny;
        b.rect.setAttribute("y", ny.toFixed(1));
        $$("text", b.g).forEach(t => t.setAttribute("y", (+t.getAttribute("y") + shift).toFixed(1)));
        const nc = $("circle", b.g);
        if (nc) nc.setAttribute("cy", (+nc.getAttribute("cy") + shift).toFixed(1));
        if (b.lid) {
          const line = svg.getElementById(b.lid);
          if (line) {
            const ay = +line.getAttribute("y1");
            line.setAttribute("y2", (ay < ny ? ny : ay > ny + b.ph ? ny + b.ph : ny + b.ph / 2).toFixed(1));
          }
        }
      }
    }
    return true;
  }

  function mount(id, o, mode) {
    const viz = document.getElementById(id);
    if (!viz) { console.warn(`Kit.${mode}: no element #${id}`); return null; }
    viz.classList.add("viz", "kit", "kit-" + mode);
    let stage = $(".viz-stage", viz);
    if (!stage) { stage = h("div", { class: "viz-stage" }); viz.prepend(stage); }

    const k = "kw" + (++uid);
    const steps = (o.steps && o.steps.length) ? o.steps : [{ t: "Overview", d: "" }];
    const frames = o.frames || {};
    const fInfo = st => {
      const f = st.frame ? (frames[st.frame] || {}) : {};
      const w = st.w || f.w || o.w || 1600, hh = st.h || f.h || o.h || 900;
      const H = Math.round((1000 * hh / Math.max(1, w)) * 10) / 10;
      return { img: st.img || f.img || o.img || "", app: st.app || f.app || o.app || (mode === "board" ? "Class Whiteboard" : "App"), W: 1000, H };
    };
    const toY = (v, H) => (v / 1000) * H;
    const toH = (v, H) => (v / 1000) * H;

    const bar = h("div", { class: "kw-bar" + (mode === "board" ? " is-board" : "") });
    bar.innerHTML = `<span class="kw-app"><i class="kw-dot"></i><b class="kw-appt"></b>${mode === "board" ? '<span class="kw-tag">Extra · Class Board</span>' : ""}</span>`
      + `<span class="kw-acts" role="group" aria-label="View controls">`
      + `<button type="button" class="kw-btn" data-act="zoom" aria-pressed="true">Auto</button>`
      + `<button type="button" class="kw-btn kw-zbtn" data-act="zout" aria-label="Zoom out">−</button>`
      + `<span class="kw-z">100%</span>`
      + `<button type="button" class="kw-btn kw-zbtn" data-act="zin" aria-label="Zoom in">+</button>`
      + `<button type="button" class="kw-btn" data-act="dim" aria-pressed="true">Spotlight</button>`
      + `<button type="button" class="kw-btn" data-act="expand" aria-label="Expand screenshot">Expand</button>`
      + `</span>`;
    stage.prepend(bar);

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "kw-svg");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", o.alt || "Interactive walkthrough");
    stage.appendChild(svg);

    let zoomAuto = o.zoom !== false, dimOn = o.dim !== false, curStep = 0, curVB = null, stopTw = null, splitRatio = 0.5;
    let userZoom = 1, panX = 0, panY = 0, lastSC = 1;
    const hotDone = new Map();

    const btnZoom = $('[data-act="zoom"]', bar), btnDim = $('[data-act="dim"]', bar), appTitle = $(".kw-appt", bar), zRead = $(".kw-z", bar);
    const syncBar = (vb, W) => {
      btnZoom.setAttribute("aria-pressed", String(zoomAuto));
      btnZoom.textContent = zoomAuto ? "Auto" : "Full";
      btnDim.setAttribute("aria-pressed", String(dimOn));
      const pct = vb && W ? Math.round((W / vb[2]) * 100) : 100;
      if (zRead) zRead.textContent = pct + "%";
      svg.classList.toggle("is-zoomed", !!(vb && W && vb[2] < W - 2));
    };

    function markBBox(m, H) {
      if (m.kind === "box" || m.kind === "type" || m.kind === "highlight") return [m.x, toY(m.y, H), m.w || 60, toH(m.h || 36, H)];
      if (m.kind === "circle") { const r = m.r || 28; return [m.x - r, toY(m.y, H) - r, r * 2, r * 2]; }
      if (m.kind === "click") return [m.x - 36, toY(m.y, H) - 36, 72, 72];
      if (m.kind === "arrow") {
        const x1 = m.from[0], y1 = toY(m.from[1], H), x2 = m.to[0], y2 = toY(m.to[1], H);
        return [Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1) || 40, Math.abs(y2 - y1) || 40];
      }
      if (m.kind === "badge") return [m.x - 40, toY(m.y, H) - 18, 80, 36];
      return null;
    }

    function baseVB(st, info) {
      const { W, H } = info;
      if (!zoomAuto || !st.zoom) return [0, 0, W, H];
      if (Array.isArray(st.zoom)) return [st.zoom[0], toY(st.zoom[1], H), st.zoom[2], toH(st.zoom[3], H)];
      const boxes = (st.marks || []).map(m => markBBox(m, H)).filter(Boolean);
      if (st.hotspot && st.hotspot.target) {
        const t = st.hotspot.target;
        boxes.push([t[0], toY(t[1], H), t[2], toH(t[3], H)]);
      }
      if (!boxes.length) return [0, 0, W, H];
      let x1 = Math.min(...boxes.map(b => b[0])), y1 = Math.min(...boxes.map(b => b[1]));
      let x2 = Math.max(...boxes.map(b => b[0] + b[2])), y2 = Math.max(...boxes.map(b => b[1] + b[3]));
      const padX = Math.max(95, (x2 - x1) * 0.45), padY = Math.max(65, (y2 - y1) * 0.45);
      x1 = Math.max(0, x1 - padX); y1 = Math.max(0, y1 - padY);
      x2 = Math.min(W, x2 + padX); y2 = Math.min(H, y2 + padY);
      let w = Math.max(360, x2 - x1), hh = Math.max(200, y2 - y1);
      const ar = W / H;
      if (w / hh > ar) hh = w / ar; else w = hh * ar;
      if (w > W) { w = W; hh = H; }
      return [V.clamp((x1 + x2) / 2 - w / 2, 0, W - w), V.clamp((y1 + y2) / 2 - hh / 2, 0, H - hh), w, hh];
    }

    function targetVB(st, info) {
      const { W, H } = info;
      const b = baseVB(st, info);
      if (userZoom <= 1.01) return b;
      const nw = Math.max(W / 4.5, b[2] / userZoom), nh = Math.max(H / 4.5, b[3] / userZoom);
      const cx = b[0] + b[2] / 2 + panX, cy = b[1] + b[3] / 2 + panY;
      return [V.clamp(cx - nw / 2, 0, W - nw), V.clamp(cy - nh / 2, 0, H - nh), nw, nh];
    }

    function setVB(vb, instant) {
      if (stopTw) { stopTw(); stopTw = null; }
      const apply = v => { curVB = v; svg.setAttribute("viewBox", v.map(n => n.toFixed(1)).join(" ")); };
      if (instant || !curVB || !E.motionOn()) { apply(vb); return; }
      const from = [...curVB];
      stopTw = V.tween(280, t => {
        const e = V.ease(t);
        apply(from.map((a, idx) => V.lerp(a, vb[idx], e)));
      }, () => { stopTw = null; });
    }

    let lidSeq = 0;
    function placePill(cx, prefY, altY, text, opts = {}) {
      const txt = String(text || "").trim(); if (!txt) return "";
      const sc = opts.sc || 1, W = opts.W || 1000, H = opts.H || 562.5;
      const fs = Math.max(9, Math.round(13.5 * sc * 10) / 10);
      const hasN = opts.n != null;
      const padL = 9 * sc, padR = 10 * sc, nr = Math.max(5.5, 7 * sc), gapN = 6 * sc;
      const leftOff = padL + (hasN ? nr * 2 + gapN : 0);
      const pw = Math.max(36 * sc, leftOff + Math.ceil(txt.length * fs * 0.58) + padR), ph = fs + 12 * sc;
      const placed = opts.placed || [];
      const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
      const clampXY = (x, y) => [V.clamp(x - pw / 2, 6, W - pw - 6), V.clamp(y - ph / 2, 6, H - ph - 6)];
      const tries = [[cx, prefY], [cx, altY], [cx - pw * 0.6, prefY], [cx + pw * 0.6, prefY], [cx, prefY - ph - 4], [cx, altY + ph + 4]];
      let [px, py] = clampXY(cx, prefY);
      for (const [tx, ty] of tries) {
        const [x, y] = clampXY(tx, ty);
        const box = [x - 3, y - 3, x + pw + 3, y + ph + 3];
        if (!placed.some(p => hit(box, p))) { px = x; py = y; break; }
      }
      placed.push([px - 3, py - 3, px + pw + 3, py + ph + 3]);
      const rc = opts.color || "var(--pc, #1b79cd)";
      let leader = "", lidAttr = "";
      if (opts.anchor) {
        const [ax, ay] = opts.anchor;
        const lx = V.clamp(ax, px + 6, px + pw - 6), ly = ay < py ? py : ay > py + ph ? py + ph : py + ph / 2;
        if (Math.hypot(lx - ax, ly - ay) > 4 * sc) {
          const lid = `${k}-l${++lidSeq}`;
          lidAttr = ` data-lid="${lid}"`;
          leader = `<line id="${lid}" x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${rc}" stroke-width="${(1.4 * sc).toFixed(1)}" opacity=".88"/>`;
        }
      }
      const ncx = px + padL + nr;
      const numEl = hasN
        ? `<circle cx="${ncx.toFixed(1)}" cy="${(py + ph / 2).toFixed(1)}" r="${nr.toFixed(1)}" fill="${rc}"/><text class="kw-nt" x="${ncx.toFixed(1)}" y="${(py + ph / 2 + fs * 0.34).toFixed(1)}" text-anchor="middle" style="font-size:${(fs * 0.84).toFixed(1)}px;font-weight:700" fill="#fff">${esc(opts.n)}</text>`
        : "";
      return leader
        + `<g class="kw-pill" filter="url(#${k}-sh)" data-cx="${cx.toFixed(1)}" data-padl="${padL.toFixed(2)}" data-padr="${padR.toFixed(2)}" data-nr="${nr.toFixed(2)}" data-gapn="${gapN.toFixed(2)}" data-hasn="${hasN ? 1 : 0}"${lidAttr}>`
        + `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="${(6 * sc).toFixed(1)}" fill="rgba(14,17,23,.93)" stroke="${rc}" stroke-width="${(1.6 * sc).toFixed(1)}"/>`
        + numEl
        + `<text class="kw-pt" x="${(px + leftOff).toFixed(1)}" y="${(py + ph / 2 + fs * 0.35).toFixed(1)}" text-anchor="start" style="font-size:${fs}px;font-weight:600" fill="#f8fafc">${esc(txt)}</text>`
        + `</g>`;
    }

    function cornerNum(x, y, n, color, sc) {
      if (n == null) return "";
      const r = Math.max(6.5, 9 * sc), fs = Math.round(r * 1.15 * 10) / 10;
      return `<g class="kw-num"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${color}" stroke="#0b0e14" stroke-width="${(1.8 * sc).toFixed(1)}"/><text x="${x.toFixed(1)}" y="${(y + r * 0.36).toFixed(1)}" text-anchor="middle" style="font-size:${fs}px;font-weight:700" fill="#fff">${esc(n)}</text></g>`;
    }

    function drawMarks(st, info, vb) {
      const { W, H } = info;
      const sc = V.clamp((vb ? vb[2] : W) / W, 0.36, 1.0);
      lastSC = sc;
      const marks = st.marks || [], placed = [];
      let cutouts = "", out = "";
      marks.forEach((m, idx) => {
        const col = (m.role && ROLE[m.role]) || m.color || (mode === "board" ? "var(--m-c, #e67700)" : "var(--pc, #1b79cd)");
        if (m.kind === "box") {
          const pad = 3.5 * sc;
          const bx = m.x - pad, by = toY(m.y, H) - pad, bw = (m.w || 80) + pad * 2, bh = toH(m.h || 40, H) + pad * 2;
          const fs = Math.max(9, Math.round(13.5 * sc * 10) / 10), ph = fs + 12 * sc, gap = 12 * sc;
          const topY = by - ph / 2 - gap, botY = by + bh + ph / 2 + gap;
          const prefY = m.pos === "bottom" ? botY : m.pos === "top" ? topY : (by > ph + gap + 8 ? topY : botY);
          const altY = prefY === topY ? botY : topY;
          cutouts += `<rect x="${(bx - 2).toFixed(1)}" y="${(by - 2).toFixed(1)}" width="${(bw + 4).toFixed(1)}" height="${(bh + 4).toFixed(1)}" rx="${(5 * sc).toFixed(1)}" fill="#000"/>`;
          out += `<g class="kw-mark">`
            + `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(4.5 * sc).toFixed(1)}" fill="none" stroke="rgba(8,10,16,.88)" stroke-width="${(3.8 * sc).toFixed(1)}"/>`
            + `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(4.5 * sc).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(2 * sc).toFixed(1)}"/>`
            + (m.label ? placePill(bx + bw / 2, prefY, altY, m.label, { W, H, sc, n: m.n, color: col, placed, anchor: [bx + bw / 2, prefY < by ? by : by + bh] }) : cornerNum(bx - 4 * sc, by - 4 * sc, m.n, col, sc))
            + `</g>`;
        } else if (m.kind === "circle") {
          const cx = m.x, cy = toY(m.y, H), r = m.r || 28;
          const fs = Math.max(9, Math.round(13.5 * sc * 10) / 10), ph = fs + 12 * sc, gap = 12 * sc;
          const topY = cy - r - ph / 2 - gap, botY = cy + r + ph / 2 + gap;
          const prefY = m.pos === "bottom" ? botY : m.pos === "top" ? topY : (cy - r > ph + gap + 8 ? topY : botY);
          const altY = prefY === topY ? botY : topY;
          cutouts += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r + 4 * sc).toFixed(1)}" fill="#000"/>`;
          out += `<g class="kw-mark">`
            + `<circle class="kw-pulse" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r + 4 * sc).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(1.5 * sc).toFixed(1)}" opacity=".55"/>`
            + `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="rgba(8,10,16,.88)" stroke-width="${(3.8 * sc).toFixed(1)}"/>`
            + `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(2 * sc).toFixed(1)}"/>`
            + (m.label ? placePill(cx, prefY, altY, m.label, { W, H, sc, n: m.n, color: col, placed, anchor: [cx, prefY < cy ? cy - r : cy + r] }) : cornerNum(cx - r * 0.78, cy - r * 0.78, m.n, col, sc))
            + `</g>`;
        } else if (m.kind === "click") {
          const cx = m.x, cy = toY(m.y, H);
          const fs = Math.max(9, Math.round(13.5 * sc * 10) / 10), ph = fs + 12 * sc;
          cutouts += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(26 * sc).toFixed(1)}" fill="#000"/>`;
          out += `<g class="kw-mark">`
            + `<circle class="kw-pulse" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(18 * sc).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(2.2 * sc).toFixed(1)}"/>`
            + `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(6.5 * sc).toFixed(1)}" fill="${col}" fill-opacity=".35" stroke="${col}" stroke-width="${(2 * sc).toFixed(1)}"/>`
            + `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) scale(${sc.toFixed(2)})"><path d="M0 0 l4 20 l4.5 -5.5 l6.5 9 l3.5 -2.8 l-6.5 -9 l7.5 -2 z" fill="#ffffff" stroke="#0b0e14" stroke-width="1.8" stroke-linejoin="round"/></g>`
            + (m.label ? placePill(cx, cy - ph / 2 - 22 * sc, cy + ph / 2 + 28 * sc, m.label, { W, H, sc, color: col, placed }) : "")
            + `</g>`;
        } else if (m.kind === "arrow") {
          const x1 = m.from[0], y1 = toY(m.from[1], H), x2 = m.to[0], y2 = toY(m.to[1], H);
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + (m.curve ?? -24) * sc;
          const d = `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
          cutouts += `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${(22 * sc).toFixed(1)}" fill="#000"/>`;
          out += `<g class="kw-mark">`
            + `<path d="${d}" fill="none" stroke="rgba(8,10,16,.88)" stroke-width="${(4.6 * sc).toFixed(1)}" stroke-linecap="round"/>`
            + `<path d="${d}" fill="none" stroke="${col}" stroke-width="${(2.3 * sc).toFixed(1)}" stroke-linecap="round" marker-end="url(#${k}-ar-${idx})"/>`
            + (m.label ? placePill(mx, my - 16 * sc, my + 18 * sc, m.label, { W, H, sc, color: col, placed }) : "")
            + `</g>`;
        } else if (m.kind === "type") {
          const pad = 3 * sc, x = m.x - pad, y = toY(m.y, H) - pad, w = (m.w || 180) + pad * 2, hh = toH(m.h || 34, H) + pad * 2;
          cutouts += `<rect x="${(x - 2).toFixed(1)}" y="${(y - 2).toFixed(1)}" width="${(w + 4).toFixed(1)}" height="${(hh + 4).toFixed(1)}" rx="${(5 * sc).toFixed(1)}" fill="#000"/>`;
          const val = String(m.value || m.label || ""), fs = Math.max(9.5, Math.round(12.5 * sc * 10) / 10);
          const padL = 9 * sc, padR = 9 * sc, pw = Math.max(54 * sc, padL + Math.ceil(val.length * fs * 0.64) + padR), ph = fs + 12 * sc;
          const px = V.clamp(x, 6, W - pw - 6), py = y > ph + 12 * sc ? y - ph - 8 * sc : y + hh + 8 * sc;
          out += `<g class="kw-mark">`
            + `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" rx="${(4.5 * sc).toFixed(1)}" fill="none" stroke="#0b0e14" stroke-width="${(3.8 * sc).toFixed(1)}"/>`
            + `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" rx="${(4.5 * sc).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(2 * sc).toFixed(1)}"/>`
            + `<g class="kw-type" filter="url(#${k}-sh)" data-cx="${(px + pw / 2).toFixed(1)}" data-padl="${padL.toFixed(2)}" data-padr="${padR.toFixed(2)}" data-nr="0" data-gapn="0" data-hasn="0">`
            + `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="${(5 * sc).toFixed(1)}" fill="#0f172a" stroke="${col}" stroke-width="${(1.5 * sc).toFixed(1)}"/>`
            + `<text class="kw-pt" x="${(px + padL).toFixed(1)}" y="${(py + ph / 2 + fs * 0.35).toFixed(1)}" text-anchor="start" style="font-family:ui-monospace,monospace;font-size:${fs}px;font-weight:600" fill="#38bdf8">${esc(val)}</text></g>`
            + `</g>`;
        } else if (m.kind === "badge") {
          out += placePill(m.x, toY(m.y, H), toY(m.y, H) + 24 * sc, m.text || m.label, { W, H, sc, color: col, placed });
        } else if (m.kind === "highlight") {
          const x = m.x, y = toY(m.y, H), w = m.w || 160, hh = toH(m.h || 28, H);
          const fs = Math.max(9, Math.round(13.5 * sc * 10) / 10), ph = fs + 12 * sc;
          cutouts += `<rect x="${(x - 3).toFixed(1)}" y="${(y - 3).toFixed(1)}" width="${(w + 6).toFixed(1)}" height="${(hh + 6).toFixed(1)}" rx="5" fill="#000"/>`;
          out += `<g class="kw-mark"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" rx="4" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="${(1.8 * sc).toFixed(1)}"/>`
            + (m.label ? placePill(x + w / 2, y - ph / 2 - 12 * sc, y + hh + ph / 2 + 12 * sc, m.label, { W, H, sc, color: col, placed }) : "")
            + `</g>`;
        }
      });
      if (st.hotspot && st.hotspot.target) {
        const t = st.hotspot.target;
        cutouts += `<rect x="${(t[0] - 10).toFixed(1)}" y="${(toY(t[1], H) - 10).toFixed(1)}" width="${(t[2] + 20).toFixed(1)}" height="${(toH(t[3], H) + 20).toFixed(1)}" rx="8" fill="#000"/>`;
      }
      const mw = Math.max(8, 10.5 * sc).toFixed(1);
      const arrowDefs = marks.map((m, idx) => {
        if (m.kind !== "arrow") return "";
        const col = (m.role && ROLE[m.role]) || m.color || "var(--pc, #1b79cd)";
        return `<marker id="${k}-ar-${idx}" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="${mw}" markerHeight="${mw}" orient="auto"><path d="M0,1.2 L9.5,5 L0,8.8 z" fill="${col}" stroke="#0b0e14" stroke-width="1"/></marker>`;
      }).join("");
      return { cutouts, out, arrowDefs, sc };
    }

    function renderStep(i, prev, fromPlay) {
      if (i !== prev) { userZoom = 1; panX = 0; panY = 0; }
      curStep = i;
      const st = steps[i] || {}, info = fInfo(st), { W, H } = info;
      const vb = targetVB(st, info);
      appTitle.textContent = info.app;
      syncBar(vb, W);

      const { cutouts, out, arrowDefs, sc } = drawMarks(st, info, vb);
      const hasDim = dimOn && st.dim !== 0 && cutouts.length > 0;
      const cmp = st.compare;
      if (cmp && i !== prev && cmp.start != null) splitRatio = cmp.start;

      const splitX = Math.round(splitRatio * W);
      svg.innerHTML = `<defs>`
        + `<filter id="${k}-sh" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#000" flood-opacity=".45"/></filter>`
        + `<mask id="${k}-mk"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>${cutouts}</mask>`
        + (cmp ? `<clipPath id="${k}-cp"><rect x="${splitX}" y="0" width="${W - splitX}" height="${H}"/></clipPath>` : "")
        + arrowDefs
        + `</defs>`
        + `<image href="${esc(asset(info.img))}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid meet"/>`
        + (cmp ? `<image href="${esc(asset(cmp.img))}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid meet" clip-path="url(#${k}-cp)"/>` : "")
        + (hasDim ? `<rect x="0" y="0" width="${W}" height="${H}" fill="rgba(8,10,16,.52)" mask="url(#${k}-mk)"/>` : "")
        + out
        + (cmp ? `<g class="kw-split" data-split="1" tabindex="0" role="slider" aria-label="Before and after comparison" aria-valuemin="5" aria-valuemax="95" aria-valuenow="${Math.round(splitRatio * 100)}">`
            + `<line x1="${splitX}" y1="0" x2="${splitX}" y2="${H}" stroke="#ffffff" stroke-width="3"/>`
            + `<line x1="${splitX}" y1="0" x2="${splitX}" y2="${H}" stroke="#0b0e14" stroke-width="1"/>`
            + `<circle cx="${splitX}" cy="${(H / 2).toFixed(1)}" r="16" fill="#0f172a" stroke="#ffffff" stroke-width="2.5"/>`
            + `<text x="${splitX}" y="${(H / 2 + 4.5).toFixed(1)}" text-anchor="middle" style="font-size:13px;font-weight:700" fill="#fff">↔</text>`
            + (cmp.labelBefore ? placePill(Math.max(70, splitX / 2), 26, 26, cmp.labelBefore, { W, H, sc, color: "var(--m-k)" }) : "")
            + (cmp.labelAfter ? placePill(Math.min(W - 70, splitX + (W - splitX) / 2), 26, 26, cmp.labelAfter, { W, H, sc, color: "var(--m-r)" }) : "")
            + `</g>` : "")
        + `<g class="kw-hot-layer"></g>`;

      setVB(vb, i === prev || fromPlay === undefined);
      if (!fitPills(svg, W, H, sc)) requestAnimationFrame(() => fitPills(svg, W, H, sc));

      const cap = (player && player.cap) || $(".viz-cap", viz);
      if (cap) {
        $$(".kw-cmd,.kw-hot", cap).forEach(n => n.remove());
        if (st.cmd) {
          const row = h("div", { class: "kw-cmd" }, `<code><span class="kw-ps">$</span> ${esc(st.cmd)}</code><button type="button" class="kw-copy">Copy</button>`);
          $(".kw-copy", row).onclick = e => copyCmd(st.cmd, e.currentTarget);
          cap.appendChild(row);
        }
        if (st.hotspot) {
          const hs = st.hotspot, hit = hotDone.get(i) === true;
          const box = h("div", { class: "kw-hot" + (hit ? " ok" : "") },
            `<span class="kw-hbadge">${hit ? "Found!" : "Click the UI"}</span><span class="kw-hq">${esc(hs.q)}</span><div class="kw-hfb">${hit ? esc(hs.ok || "Exact control located.") : ""}</div>`);
          cap.appendChild(box);
          if (hit) paintHotspotHit(hs.target, info.H);
        }
      }
    }

    function paintHotspotHit(t, H) {
      const layer = $(".kw-hot-layer", svg); if (!layer) return;
      layer.innerHTML = `<rect x="${t[0]}" y="${toY(t[1], H)}" width="${t[2]}" height="${toH(t[3], H)}" rx="7" fill="rgba(41,130,59,.22)" stroke="var(--m-r, #29823b)" stroke-width="3"/>`;
    }

    let player = null;
    player = E.stepper(viz, steps, renderStep, { ms: o.ms || 5200 });

    // Refit pills when Explainer moves this SVG onto the visible stage
    viz.addEventListener("visualstep", () => {
      const info = fInfo(steps[curStep] || {});
      requestAnimationFrame(() => fitPills(svg, info.W, info.H, lastSC));
    });
    new ResizeObserver(() => {
      const info = fInfo(steps[curStep] || {});
      fitPills(svg, info.W, info.H, lastSC);
    }).observe(svg);

    bar.addEventListener("click", e => {
      const b = e.target.closest("button[data-act]"); if (!b) return;
      const a = b.dataset.act;
      if (a === "zoom") { zoomAuto = !zoomAuto; userZoom = 1; panX = 0; panY = 0; renderStep(curStep, curStep); }
      else if (a === "zin") { userZoom = V.clamp(userZoom * 1.35, 1, 4); renderStep(curStep, curStep); }
      else if (a === "zout") { userZoom = V.clamp(userZoom / 1.35, 1, 4); if (userZoom <= 1.02) { userZoom = 1; panX = 0; panY = 0; } renderStep(curStep, curStep); }
      else if (a === "dim") { dimOn = !dimOn; renderStep(curStep, curStep); }
      else if (a === "expand") { if (modal) closeModal(); else openModal(steps[curStep].t || fInfo(steps[curStep]).app, bar, svg); }
    });

    let draggingSplit = false, panning = false, movedDist = 0, panStart = null, lastTap = 0, panUnlocked = false;
    const ptrs = new Map();
    let pinchStart = null;
    const setPanUnlocked = on => { panUnlocked = !!on; svg.classList.toggle("is-pan-active", panUnlocked); };
    document.addEventListener("pointerdown", e => { if (panUnlocked && !viz.contains(e.target)) setPanUnlocked(false); }, { passive: true });
    document.addEventListener("keydown", e => { if (panUnlocked && e.key === "Escape") setPanUnlocked(false); });
    const guardPinch = e => { if (e.touches.length === 2) e.preventDefault(); };
    svg.addEventListener("touchstart", guardPinch, { passive: false });
    svg.addEventListener("touchmove", guardPinch, { passive: false });
    const svgPt = e => {
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    };
    const ptrDist = () => {
      const [a, b] = [...ptrs.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    svg.addEventListener("pointerdown", e => {
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2) {
        panning = false;
        pinchStart = { dist: ptrDist(), zoom: userZoom };
        return;
      }
      if (steps[curStep].compare && e.target.closest("[data-split]")) {
        draggingSplit = true; svg.setPointerCapture(e.pointerId); e.preventDefault(); return;
      }
      const info = fInfo(steps[curStep]);
      if (curVB && curVB[2] < info.W - 2 && (e.pointerType !== "touch" || panUnlocked)) {
        panning = true; movedDist = 0;
        panStart = { x: e.clientX, y: e.clientY, px: panX, py: panY };
        svg.classList.add("panning");
      } else {
        movedDist = 0; panStart = { x: e.clientX, y: e.clientY };
      }
    });

    svg.addEventListener("pointermove", e => {
      if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2 && pinchStart) {
        const d = ptrDist();
        if (pinchStart.dist > 10) {
          userZoom = V.clamp(pinchStart.zoom * (d / pinchStart.dist), 1, 4);
          renderStep(curStep, curStep);
        }
        return;
      }
      if (draggingSplit) {
        const p = svgPt(e);
        splitRatio = V.clamp(p.x / 1000, 0.06, 0.94);
        renderStep(curStep, curStep);
        return;
      }
      if (panning && panStart && curVB) {
        const dx = e.clientX - panStart.x, dy = e.clientY - panStart.y;
        movedDist = Math.hypot(dx, dy);
        const rect = svg.getBoundingClientRect();
        if (rect.width > 0) {
          panX = panStart.px - dx * (curVB[2] / rect.width);
          panY = panStart.py - dy * (curVB[3] / rect.height);
          const vb = targetVB(steps[curStep], fInfo(steps[curStep]));
          setVB(vb, true);
          syncBar(vb, fInfo(steps[curStep]).W);
        }
      }
    });

    const endPtr = e => {
      const wasPinch = ptrs.size === 2;
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinchStart = null;
      if (draggingSplit) { draggingSplit = false; return; }
      const wasPan = panning && movedDist >= 6;
      panning = false; svg.classList.remove("panning");
      if (wasPinch || wasPan || movedDist >= 6) return;

      const hs = steps[curStep].hotspot;
      if (hs && hs.target && (!E.getChecks || E.getChecks())) {
        const p = svgPt(e), info = fInfo(steps[curStep]), H = info.H;
        const [tx, ty, tw, th] = [hs.target[0], toY(hs.target[1], H), hs.target[2], toH(hs.target[3], H)];
        const pad = 14;
        const hit = p.x >= tx - pad && p.x <= tx + tw + pad && p.y >= ty - pad && p.y <= ty + th + pad;
        const cap = player.cap, fb = cap && $(".kw-hfb", cap), box = cap && $(".kw-hot", cap), badge = cap && $(".kw-hbadge", cap);
        if (hit) {
          hotDone.set(curStep, true);
          paintHotspotHit(hs.target, H);
          if (box) { box.classList.remove("try"); box.classList.add("ok"); }
          if (badge) badge.textContent = "Found!";
          if (fb) fb.textContent = hs.ok || "Exact control located.";
        } else {
          if (box) { box.classList.remove("ok"); box.classList.add("try"); }
          if (badge) badge.textContent = "Try again";
          if (fb) fb.textContent = hs.hint || "Look inside the highlighted area on the screen.";
          const layer = $(".kw-hot-layer", svg);
          if (layer) layer.innerHTML = `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="14" fill="none" stroke="var(--m-k, #cf450e)" stroke-width="2.5" opacity=".85"/>`;
        }
        return;
      }

      const now = performance.now();
      if (now - lastTap < 300) {
        const next = !panUnlocked;
        setPanUnlocked(next);
        if (next && userZoom <= 1.05) {
          const p = svgPt(e), info = fInfo(steps[curStep]);
          const b = baseVB(steps[curStep], info);
          userZoom = 2.0; panX = p.x - (b[0] + b[2] / 2); panY = p.y - (b[1] + b[3] / 2);
          renderStep(curStep, curStep);
        }
        lastTap = 0;
      } else lastTap = now;
    };
    svg.addEventListener("pointerup", endPtr);
    svg.addEventListener("pointercancel", endPtr);
    svg.addEventListener("wheel", e => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      userZoom = V.clamp(userZoom * (e.deltaY < 0 ? 1.18 : 0.85), 1, 4);
      if (userZoom <= 1.02) { userZoom = 1; panX = 0; panY = 0; }
      renderStep(curStep, curStep);
    }, { passive: false });

    svg.addEventListener("keydown", e => {
      if (!steps[curStep].compare) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.stopPropagation(); e.preventDefault();
        splitRatio = V.clamp(splitRatio + (e.key === "ArrowRight" ? 0.06 : -0.06), 0.06, 0.94);
        renderStep(curStep, curStep);
      }
    });

    return player;
  }

  Kit.gui = (id, o) => mount(id, o, "gui");
  Kit.board = (id, o) => mount(id, o, "board");
})();
