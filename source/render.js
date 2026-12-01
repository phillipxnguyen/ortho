/* Clinical Orthodontics: shared renderer.
   Used by the reading site (index.html) and inlined into the Library app.
   Markdown conventions are documented in source/WRITING.md. */
(function (root) {
  "use strict";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const BOXES = {
    CASE: "Clinical case", STEPS: "Step by step", PEARL: "Clinical pearl", PITFALL: "Pitfall",
    KEY: "Key points", EVIDENCE: "Evidence", NOTE: "Note", DEFINITION: "Definition",
    ASK: "The reader asks", SOURCE: "What the source says", STAGE: "Stage", FINDINGS: "Findings", LESSON: "What this case teaches",
    SETUP: "Setup", PROTOCOL: "Protocol", FIX: "If this happens"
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
    const isStart = l => /^(#{1,4}\s|>|```|\s*\||\s*[-*]\s+|\s*\d+[.)]\s+|!\[|---+\s*$)/.test(l);
    while (i < L.length) {
      const l = L[i];
      if (!l.trim()) { i++; continue; }
      let m;
      if (/^<!--/.test(l)) { while (i < L.length && !/-->/.test(L[i])) i++; i++; continue; }
      if ((m = l.match(/^```\s*([\w-]*)\s*$/))) {
        const lang = m[1].toLowerCase(), buf = []; i++;
        while (i < L.length && !/^```\s*$/.test(L[i])) { buf.push(L[i]); i++; }
        i++;
        let cap = "";
        while (i < L.length && !L[i].trim() && i + 1 < L.length && /^Diagram:\s*/.test(L[i + 1])) i++;
        if (i < L.length && /^Diagram:\s*/.test(L[i])) { cap = L[i].replace(/^Diagram:\s*/, ""); i++; }
        out.push({ t: "code", lang, src: buf.join("\n"), cap }); continue;
      }
      if ((m = l.match(/^(#{1,4})\s+(.*)$/))) { out.push({ t: "h" + m[1].length, text: m[2].trim() }); i++; continue; }
      if (/^---+\s*$/.test(l)) { out.push({ t: "hr" }); i++; continue; }
      if ((m = l.match(/^!\[([^\]]*)\]\((fig:.*|[^)\s]+)\)\s*$/))) { out.push({ t: "fig", cap: m[1], src: m[2] }); i++; continue; }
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
      } else if (b.t === "code") {
        if (b.lang === "mermaid") {
          ctx.dia++;
          h += `<figure class="diagram"><div class="mm"><pre class="mermaid">${esc(b.src)}</pre></div><figcaption><b>Diagram ${ctx.chapter}.${ctx.dia}</b> ${inline(b.cap, ctx)}</figcaption></figure>`;
        } else h += `<pre class="code"><code>${esc(b.src)}</code></pre>`;
      } else if (b.t === "quote") h += `<blockquote>${renderBlocks(blocks(b.body), ctx)}</blockquote>`;
    }
    return h;
  }

  function newCtx(chapterNo, refs, figBase) {
    return { chapter: chapterNo, sec: 0, sub: 0, fig: 0, tab: 0, dia: 0, cases: 0, toc: [], citeOrder: [], refs: refs || {}, figBase };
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
    return { html: body + refsHtml, toc: ctx.toc, cites: ctx.citeOrder.slice(), counts: { figures: ctx.fig, tables: ctx.tab, diagrams: ctx.dia, cases: ctx.cases } };
  }

  function reference(r) {
    const link = r.doi ? ` <a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">doi:${esc(r.doi)}</a>`
      : r.url && /^https:\/\//.test(r.url) ? ` <a href="${esc(r.url)}" target="_blank" rel="noopener">link</a>` : "";
    return `${inline(r.cite)}${link}${r.verified ? "" : ` <span class="unverified" title="Citation details not yet checked">unverified</span>`}`;
  }

  /* Word count of written text */
  function words(md) { return (String(md || "").replace(/<!--[\s\S]*?-->/g, "").match(/[A-Za-z0-9’'-]+/g) || []).length; }


  /* ---------- Diagrams (Mermaid source) ---------- */
  // Text safe inside a Mermaid label: no brackets, quotes or markdown
  const mmLabel = s => String(s ?? "").replace(/\*\*?|`/g, "").replace(/["“”]/g, "'").replace(/[()[\]{}<>#;|]/g, " ").replace(/\s+/g, " ").trim();
  const short = (s, n) => { s = mmLabel(s); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s; };
  const nid = c => c.id.replace(/[^A-Za-z0-9]/g, "");

  /* Chapters this one builds on, and chapters that build on it */
  function relations(ch, all) {
    const byId = Object.fromEntries(all.map(c => [c.id, c]));
    const builds = (ch.builds_on || []).map(id => byId[id]).filter(Boolean).sort((a, b) => a.n - b.n);
    const leads = all.filter(c => (c.builds_on || []).includes(ch.id)).sort((a, b) => a.n - b.n);
    return { builds, leads };
  }
  function relationsDiagram(ch, all, dir) {
    const { builds, leads } = relations(ch, all);
    if (!builds.length && !leads.length) return "";
    const node = c => `${nid(c)}["${c.n} · ${short(c.title, 34)}"]`;
    let src = `flowchart ${dir || "LR"}\n  ${nid(ch)}["${ch.n} · ${short(ch.title, 40)}"]:::cur\n`;
    builds.forEach(c => { src += `  ${node(c)} --> ${nid(ch)}\n`; });
    leads.slice(0, 6).forEach(c => { src += `  ${nid(ch)} --> ${node(c)}\n`; });
    return src + "  classDef cur stroke-width:2px,font-weight:bold\n";
  }
  /* Branch diagram (a one-sided mind map): a root on the left, its branches on the right. Plain HTML, so labels never overlap. */
  function tree(rootLabel, items) {
    if (!items.length) return "";
    return `<div class="tree"><div class="troot">${rootLabel}</div><ul class="tbranches">${items.map(it => `<li><a href="${it.href}"${it.status ? ` class="st-${esc(it.status)}"` : ""}><b>${esc(it.n)}</b> ${esc(it.title)}${it.note ? `<small>${esc(it.note)}</small>` : ""}</a></li>`).join("")}</ul></div>`;
  }
  function sectionMap(ch, toc) {
    const items = toc && toc.length ? toc.map(t => ({ n: t.n, title: t.title, href: "#" + t.id })) : (ch.sections || []).map((s, i) => ({ n: `${ch.n}.${i + 1}`, title: s.title, href: `#s${ch.n}-${i + 1}` }));
    return tree(`<span>Chapter ${ch.n}</span>${esc(ch.title)}`, items);
  }
  function partMap(part, all, hrefFor) {
    const cs = all.filter(c => c.part === part.id).sort((a, b) => a.n - b.n);
    return tree(`<span>Part ${esc(part.n)}</span>${esc(part.title)}`, cs.map(c => ({ n: String(c.n), title: c.title, href: hrefFor ? hrefFor(c) : "#ch-" + c.n, status: c.status, note: c.status && c.status !== "planned" ? STATUS[c.status] : "" })));
  }
  /* The clinical pathway through the book. Nodes are tied to chapter ids or parts, so numbers follow any renumbering. */
  const PATHWAY = [
    ["F", "Foundations", { part: "p1" }, "tooth movement, growth, occlusion, biomechanics"],
    ["E", "Examination", { ids: ["c05"] }], ["M", "Models and space", { ids: ["c06"] }], ["X", "Radiographs and cephalometrics", { ids: ["c07"] }],
    ["P", "Problem list and treatment plan", { ids: ["c08"] }], ["D", "Which malocclusion?", { part: "p3" }],
    ["A", "Appliances", { part: "p4" }], ["T", "Treatment philosophy", { part: "p5" }], ["W", "Wires and wire bending", { part: "p6" }],
    ["L", "Levelling and alignment", { ids: ["c44"] }], ["S", "Space closure", { ids: ["c45"] }], ["K", "Elastics", { ids: ["c46"] }],
    ["Fi", "Finishing", { ids: ["c47"] }], ["R", "Retention", { ids: ["c48"] }], ["I", "Surgery, periodontics, restorative", { part: "p8" }],
    ["C", "Root resorption and other risks", { part: "p9" }]];
  function pathwayNodes(all) {
    const out = {};
    for (const [k, label, sel, sub] of PATHWAY) {
      const cs = (sel.part ? all.filter(c => c.part === sel.part) : all.filter(c => sel.ids.includes(c.id))).sort((a, b) => a.n - b.n);
      if (!cs.length) continue;
      const range = cs.length > 1 ? `${cs[0].n}–${cs[cs.length - 1].n}` : `${cs[0].n}`;
      out[k] = { label: `${label} · ${range}${sub ? `<br/>${sub}` : ""}`, first: cs[0].id };
    }
    return out;
  }
  function pathway(all) {
    const N = pathwayNodes(all);
    const node = k => N[k] ? `  ${k}["${N[k].label}"]\n` : "";
    let src = "flowchart TD\n" + Object.keys(N).map(k => k === "D" ? `  D{"${N.D.label.replace(" · ", "<br/>")}"}\n` : node(k)).join("");
    return src + `  F --> E --> M & X
  M & X --> P --> D
  D --> A & T
  A & T --> W
  W --> L --> S --> K --> Fi --> R
  P -.-> I
  L -.-> C
  S -.-> C
  classDef hub stroke-width:2px,font-weight:bold
  class P,D hub
`;
  }

  /* Chapter map shown at the top of every chapter */
  function chapterMap(ch, all, toc, dir) {
    const rel = relationsDiagram(ch, all, dir), mm = sectionMap(ch, toc);
    const { builds, leads } = relations(ch, all);
    const link = c => `<a href="#ch-${c.n}">${c.n}. ${esc(c.title)}</a>`;
    return `<section class="chmap">
      ${builds.length || leads.length ? `<div class="rel">${builds.length ? `<p><span class="rl">Builds on</span>${builds.map(link).join(" · ")}</p>` : ""}${leads.length ? `<p><span class="rl">Leads to</span>${leads.map(link).join(" · ")}</p>` : ""}</div>` : ""}
      <div class="maps">${rel ? `<figure class="diagram reldia"><div class="mm"><pre class="mermaid">${esc(rel)}</pre></div><figcaption><b>How this chapter connects</b></figcaption></figure>` : ""}${mm ? `<figure class="diagram"><div class="mt">${mm}</div><figcaption><b>Chapter at a glance</b></figcaption></figure>` : ""}</div>
    </section>`;
  }

  /* Mermaid look: plain, matching the book. Call after the diagrams are in the page. */
  async function drawDiagrams(rootEl, onNode, all) {
    if (all) rootEl.__chapters = all;
    const nodes = [...rootEl.querySelectorAll("pre.mermaid:not([data-processed])")];
    if (!nodes.length || !root.mermaid) return;
    const dark = document.documentElement.dataset.theme === "dark" || (document.documentElement.dataset.theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    const ink = dark ? "#e6e6e6" : "#1a1a1a", soft = dark ? "#a0a4aa" : "#5f6368", bg = dark ? "#1a1d21" : "#f6f7f8", line = dark ? "#8a8f96" : "#5f6368", blue = dark ? "#8fb3e8" : "#1f4e8c";
    root.mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "base", fontFamily: '"Source Sans 3", system-ui, sans-serif',
      themeVariables: { fontSize: "15px", primaryColor: bg, primaryBorderColor: soft, primaryTextColor: ink, secondaryColor: bg, tertiaryColor: bg, lineColor: line, textColor: ink, mainBkg: bg, nodeBorder: soft, clusterBkg: "transparent", edgeLabelBackground: dark ? "#121417" : "#ffffff",
        cScale0: blue, cScaleLabel0: dark ? "#121417" : "#ffffff", cScale1: bg, cScale2: bg, cScale3: bg, cScale4: bg, cScale5: bg, cScale6: bg, cScale7: bg, cScale8: bg, cScale9: bg, cScale10: bg, cScale11: bg },
      flowchart: { htmlLabels: true, curve: "basis", useMaxWidth: true, wrappingWidth: 150, nodeSpacing: 24, rankSpacing: 36, padding: 10 }, mindmap: { useMaxWidth: true, padding: 8 } });
    try { await root.mermaid.run({ nodes, suppressErrors: true }); } catch (e) {}
    if (onNode) rootEl.querySelectorAll(".mm svg g.node").forEach(g => {
      const m = (g.id || "").match(/^flowchart-([A-Za-z0-9]+)-\d+$/); if (!m) return;
      const key = m[1], pw = PATHWAY.find(p => p[0] === key);
      const target = pw ? { pathway: key } : /^c[0-9a-z]+$/.test(key) ? { id: key } : null;
      if (!target) return; g.style.cursor = "pointer";
      g.addEventListener("click", () => { if (target.pathway) { const all = rootEl.__chapters || []; const n = pathwayNodes(all)[target.pathway]; if (n) onNode({ id: n.first }); } else onNode(target); });
    });
  }

  const api = { esc, inline: (s, refs) => inline(s, newCtx(0, refs)), blocks, chapter, reference, words, BOXES, relations, chapterMap, partMap, pathway, drawDiagrams, STATUS };
  root.OrthoMD = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
