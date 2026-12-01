/* Clinical Orthodontics: shared renderer.
   Used by the reading site (index.html) and inlined into the Library app.
   Markdown conventions are documented in source/WRITING.md. */
(function (root) {
  "use strict";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const BOXES = {
    CASE: "Clinical case", STEPS: "Step by step", PEARL: "Clinical pearl", PITFALL: "Pitfall",
    KEY: "Key points", EVIDENCE: "Evidence", NOTE: "Note", DEFINITION: "Definition"
  };
  const STATUS = { planned: "Planned", draft: "Draft", reviewed: "Reviewed", ready: "Book-ready" };

  /* Inline: **bold**, *italic*, `code`, [text](https://…), [@key] or [@a; @b] citations, ^sup^, ~sub~ */
  function inline(s, ctx) {
    let h = esc(s);
    h = h.replace(/\[(@[^\]]+)\]/g, (m, keys) => {
      const ks = keys.split(/[;,]\s*/).map(k => k.replace(/^@/, "").trim()).filter(Boolean);
      const nums = ks.map(k => cite(ctx, k));
      return `<sup class="cite">${nums.map((n, i) => `<a href="#ref-${esc(ks[i])}" title="${esc(refTitle(ctx, ks[i]))}">${n}</a>`).join(",")}</sup>`;
    });
    h = h.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, "$1<em>$2</em>")
      .replace(/`(.+?)`/g, "<code>$1</code>")
      .replace(/\^([^^\s]+)\^/g, "<sup>$1</sup>")
      .replace(/~([^~\s]+)~/g, "<sub>$1</sub>")
      .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    return h;
  }
  function cite(ctx, key) {
    if (!ctx) return "?";
    if (!ctx.citeOrder.includes(key)) ctx.citeOrder.push(key);
    return ctx.citeOrder.indexOf(key) + 1;
  }
  function refTitle(ctx, key) {
    const r = ctx && ctx.refs && ctx.refs[key];
    return r ? r.cite : "Reference not found: " + key;
  }

  /* Block parser */
  function blocks(md) {
    const L = String(md || "").replace(/\r/g, "").split("\n");
    const out = []; let i = 0;
    const isStart = l => /^(#{1,4}\s|>|\s*\||\s*[-*]\s+|\s*\d+[.)]\s+|!\[|---+\s*$)/.test(l);
    while (i < L.length) {
      const l = L[i];
      if (!l.trim()) { i++; continue; }
      let m;
      if (/^<!--/.test(l)) { while (i < L.length && !/-->/.test(L[i])) i++; i++; continue; }
      if ((m = l.match(/^(#{1,4})\s+(.*)$/))) { out.push({ t: "h" + m[1].length, text: m[2].trim() }); i++; continue; }
      if (/^---+\s*$/.test(l)) { out.push({ t: "hr" }); i++; continue; }
      if ((m = l.match(/^!\[([^\]]*)\]\((fig:[^)]*|[^)\s]+)\)\s*$/))) { out.push({ t: "fig", cap: m[1], src: m[2] }); i++; continue; }
      if (/^>/.test(l)) {
        const buf = []; while (i < L.length && /^>/.test(L[i])) { buf.push(L[i].replace(/^>\s?/, "")); i++; }
        const k = buf[0].match(/^\[!([A-Z]+)\]\s*(.*)$/);
        if (k) out.push({ t: "box", kind: k[1], title: k[2], body: buf.slice(1).join("\n") });
        else out.push({ t: "quote", body: buf.join("\n") });
        continue;
      }
      if (/^\s*\|/.test(l)) {
        const rows = [], align = [];
        while (i < L.length && /^\s*\|/.test(L[i])) {
          const r = L[i].trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim());
          if (r.every(c => /^:?-+:?$/.test(c))) r.forEach((c, j) => align[j] = /:$/.test(c) ? (/^:/.test(c) ? "center" : "right") : "");
          else rows.push(r);
          i++;
        }
        let cap = "";
        if (i < L.length && /^Table:\s*/.test(L[i])) { cap = L[i].replace(/^Table:\s*/, ""); i++; }
        out.push({ t: "table", rows, align, cap }); continue;
      }
      if (/^\s*[-*]\s+/.test(l) || /^\s*\d+[.)]\s+/.test(l)) {
        const ordered = /^\s*\d/.test(l); const items = [];
        while (i < L.length && (/^\s*[-*]\s+/.test(L[i]) || /^\s*\d+[.)]\s+/.test(L[i]) || (/^\s{2,}\S/.test(L[i]) && items.length))) {
          const line = L[i];
          if (/^\s{2,}([-*]|\d+[.)])\s+/.test(line) && items.length) items[items.length - 1].sub.push(line.replace(/^\s*([-*]|\d+[.)])\s+/, ""));
          else if (/^\s*([-*]|\d+[.)])\s+/.test(line)) items.push({ text: line.replace(/^\s*([-*]|\d+[.)])\s+/, ""), sub: [] });
          else items[items.length - 1].text += " " + line.trim();
          i++;
        }
        out.push({ t: ordered ? "ol" : "ul", items }); continue;
      }
      const buf = []; while (i < L.length && L[i].trim() && !isStart(L[i])) { buf.push(L[i].trim()); i++; }
      if (!buf.length) { buf.push(L[i].trim()); i++; }
      out.push({ t: "p", text: buf.join(" ") });
    }
    return out;
  }

  function renderBlocks(bs, ctx) {
    let h = "";
    for (const b of bs) {
      if (b.t === "h1") continue;
      if (b.t === "h2") {
        ctx.sec++; ctx.sub = 0;
        const id = `s${ctx.chapter}-${ctx.sec}`;
        ctx.toc.push({ id, n: `${ctx.chapter}.${ctx.sec}`, title: b.text });
        h += `<h2 class="sec" id="${id}"><span class="sn">${ctx.chapter}.${ctx.sec}</span>${inline(b.text, ctx)}</h2>`;
      } else if (b.t === "h3") { ctx.sub++; h += `<h3 class="sub">${inline(b.text, ctx)}</h3>`; }
      else if (b.t === "h4") h += `<h4 class="minor">${inline(b.text, ctx)}</h4>`;
      else if (b.t === "hr") h += `<hr>`;
      else if (b.t === "p") h += `<p>${inline(b.text, ctx)}</p>`;
      else if (b.t === "ul" || b.t === "ol") {
        h += `<${b.t}>${b.items.map(it => `<li>${inline(it.text, ctx)}${it.sub.length ? `<ul>${it.sub.map(s => `<li>${inline(s, ctx)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</${b.t}>`;
      } else if (b.t === "table") {
        ctx.tab++;
        const [head, ...rest] = b.rows;
        const al = j => b.align[j] ? ` style="text-align:${b.align[j]}"` : "";
        h += `<figure class="tbl">${b.cap ? `<figcaption><b>Table ${ctx.chapter}.${ctx.tab}</b> ${inline(b.cap, ctx)}</figcaption>` : ""}<div class="scroll"><table><thead><tr>${(head || []).map((c, j) => `<th${al(j)}>${inline(c, ctx)}</th>`).join("")}</tr></thead><tbody>${rest.map(r => `<tr>${r.map((c, j) => `<td${al(j)}>${inline(c, ctx)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></figure>`;
      } else if (b.t === "fig") {
        ctx.fig++;
        const n = `${ctx.chapter}.${ctx.fig}`;
        const src = b.src;
        const body = /^fig:/.test(src) || !src
          ? `<div class="figtodo"><span>Figure ${n}</span><small>${esc(src.replace(/^fig:/, "") || "to be drawn")}</small></div>`
          : `<img src="${esc((ctx.figBase || "") + src)}" alt="${esc(b.cap)}" loading="lazy">`;
        h += `<figure class="fig">${body}<figcaption><b>Figure ${n}</b> ${inline(b.cap, ctx)}</figcaption></figure>`;
      } else if (b.t === "box") {
        const label = BOXES[b.kind] || b.kind.charAt(0) + b.kind.slice(1).toLowerCase();
        if (b.kind === "CASE") ctx.cases++;
        h += `<aside class="box box-${b.kind.toLowerCase()}"><div class="bh"><span class="bk">${esc(label)}${b.kind === "CASE" ? " " + ctx.chapter + "." + ctx.cases : ""}</span>${b.title ? `<span class="bt">${inline(b.title, ctx)}</span>` : ""}</div><div class="bb">${renderBlocks(blocks(b.body), ctx)}</div></aside>`;
      } else if (b.t === "quote") h += `<blockquote>${renderBlocks(blocks(b.body), ctx)}</blockquote>`;
    }
    return h;
  }

  function newCtx(chapterNo, refs, figBase) {
    return { chapter: chapterNo, sec: 0, sub: 0, fig: 0, tab: 0, cases: 0, toc: [], citeOrder: [], refs: refs || {}, figBase };
  }

  /* Chapter body. Written chapters render their markdown; planned ones render the section plan. */
  function chapter(ch, refsByKey, opts) {
    opts = opts || {};
    const ctx = newCtx(ch.n, refsByKey, opts.figBase);
    let body;
    if (ch.markdown && ch.markdown.trim()) body = renderBlocks(blocks(ch.markdown), ctx);
    else {
      body = (ch.sections || []).map((s, i) => {
        const id = `s${ch.n}-${i + 1}`;
        ctx.toc.push({ id, n: `${ch.n}.${i + 1}`, title: s.title, planned: true });
        return `<section class="planned" id="${id}"><h2 class="sec"><span class="sn">${ch.n}.${i + 1}</span>${inline(s.title, ctx)}</h2>${s.plan ? `<p class="plan">${inline(s.plan, ctx)}</p>` : ""}</section>`;
      }).join("") + `<p class="plan-note">This chapter is planned. The sections above show what it will cover.</p>`;
    }
    let refsHtml = "";
    if (ctx.citeOrder.length) {
      refsHtml = `<section class="chrefs"><h2 class="sec plain">References</h2><ol>${ctx.citeOrder.map(k => {
        const r = refsByKey && refsByKey[k];
        return `<li id="ref-${esc(k)}">${r ? reference(r) : `<span class="missing">Missing reference: ${esc(k)}</span>`}</li>`;
      }).join("")}</ol></section>`;
    }
    return { html: body + refsHtml, toc: ctx.toc, cites: ctx.citeOrder.slice(), counts: { figures: ctx.fig, tables: ctx.tab, cases: ctx.cases } };
  }

  function reference(r) {
    const link = r.doi ? ` <a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">doi:${esc(r.doi)}</a>`
      : r.url && /^https:\/\//.test(r.url) ? ` <a href="${esc(r.url)}" target="_blank" rel="noopener">link</a>` : "";
    return `${inline(r.cite)}${link}${r.verified ? "" : ` <span class="unverified" title="Citation details not yet checked">unverified</span>`}`;
  }

  /* Word count of written text */
  function words(md) { return (String(md || "").replace(/<!--[\s\S]*?-->/g, "").match(/[A-Za-z0-9’'-]+/g) || []).length; }

  /* The contents drawn as an archwire: one bracket per chapter, coloured by status. */
  function arch(chapters, parts, W, H, opts) {
    opts = opts || {};
    const n = chapters.length; if (!n) return "";
    const padX = 34, top = 30, bottom = H - 26;
    const cx = W / 2, rx = W / 2 - padX, ry = bottom - top;
    // a U-shaped arch: parametric half-ellipse flattened at the front
    const pt = t => { const a = Math.PI * t; return [cx - rx * Math.cos(a), top + ry * Math.pow(Math.sin(a), 0.75)]; };
    const N = 120; let d = "";
    for (let k = 0; k <= N; k++) { const [x, y] = pt(k / N); d += (k ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }
    const bw = Math.max(9, Math.min(22, (Math.PI * rx) / n * 0.62)), bh = bw * 1.15;
    let marks = "", labels = "";
    let lastPart = null;
    chapters.forEach((c, i) => {
      const t = (i + 0.5) / n, [x, y] = pt(t), [x2, y2] = pt(Math.min(1, t + 0.002));
      const ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
      if (c.part !== lastPart) {
        const p = parts.find(p => p.id === c.part);
        if (p && lastPart !== null) {
          const [px, py] = pt(i / n), nx = px - cx, ny = py - (top + ry * .35), nl = Math.hypot(nx, ny) || 1;
          marks += `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${(px + nx / nl * 16).toFixed(1)}" y2="${(py + ny / nl * 16).toFixed(1)}" class="a-tick"/>`;
        }
        if (p) {
          const [lx, ly] = pt((i + Math.max(1, chapters.filter(q => q.part === c.part).length) / 2) / n);
          const nx = lx - cx, ny = ly - (top + ry * .35), nl = Math.hypot(nx, ny) || 1;
          if (opts.labels !== false) labels += `<text class="a-part" x="${(lx - nx / nl * (bh + 16)).toFixed(1)}" y="${(ly - ny / nl * (bh + 16) + 4).toFixed(1)}" text-anchor="middle">${esc(p.n)}</text>`;
        }
        lastPart = c.part;
      }
      marks += `<g class="a-br st-${esc(c.status || "planned")}" data-ch="${esc(c.id)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})"><title>${c.n}. ${esc(c.title)} (${STATUS[c.status] || "Planned"})</title><rect x="${(-bw / 2).toFixed(1)}" y="${(-bh / 2).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2.5"/><line x1="${(-bw / 2).toFixed(1)}" x2="${(bw / 2).toFixed(1)}" y1="0" y2="0" class="a-slot"/></g>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="archsvg" role="img" aria-label="Chapters drawn as brackets on an archwire"><path d="${d}" class="a-wire"/><path d="${d}" class="a-wire-hi"/>${marks}${labels}</svg>`;
  }

  const api = { esc, inline: (s, refs) => inline(s, newCtx(0, refs)), blocks, chapter, reference, words, arch, BOXES, STATUS };
  root.OrthoMD = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
