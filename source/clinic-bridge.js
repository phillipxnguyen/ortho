/* Clinical Orthodontics: bridge for the clinic record app.
   Injected into the clinic's own record app by source/make_clinic.py, after its scripts. It adds one
   toolbar button that opens a side panel with decision support for the record being written, linked
   to the book, and an anonymised export. It reads the app's record (REC.f) and never writes to it, so
   writing, saving and the PPTX/DOCX exports work exactly as before. Needs consult.js and BOOK_CH. */
(function () {
  "use strict";
  const C = window.OrthoConsult, CH = window.BOOK_CH || {}, SITE = window.BOOK_URL || "https://phillipxnguyen.github.io/ortho/";
  if (!C) return;
  // On the book's site the app belongs inside the book page, under its menu.
  try { if (window.top === window && location.href.startsWith(SITE)) { location.replace(SITE + "#case"); return; } } catch (e) {}
  const lang = () => { try { return LANG.cur === "en" ? "en" : "vi"; } catch (e) { return "vi"; } };
  const T = (vi, en) => lang() === "en" ? en : vi;
  const rec = () => { try { return REC && REC.f ? REC.f : null; } catch (e) { return null; } };
  const trEN = v => { try { return OPT_EN && OPT_EN[v] ? OPT_EN[v] : v; } catch (e) { return v; } };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const css = document.createElement("style");
  css.textContent = `
#obDx{position:fixed;top:56px;right:0;bottom:0;width:min(440px,100vw);background:#fff;border-left:1px solid var(--line,#e2e7e3);box-shadow:-12px 0 30px -20px rgba(0,0,0,.35);z-index:60;display:flex;flex-direction:column;font-family:var(--ui,system-ui);font-size:13px;color:var(--txt,#1f2a22)}
#obDx[hidden]{display:none}
#obDx header{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--line,#e2e7e3)}
#obDx header b{font-size:14px;flex:1}
#obDx .x{border:0;background:none;font-size:20px;line-height:1;color:var(--ink2,#5b675e);padding:2px 6px}
#obDx .bd{overflow:auto;padding:12px 14px 20px;display:flex;flex-direction:column;gap:10px}
#obDx .sum{background:var(--lab,#f3f7f3);border-left:3px solid var(--g,#72a376);padding:10px 12px;font-weight:600;font-size:14px;line-height:1.45}
#obDx .card{border:1px solid var(--bd,#cfdccf);border-radius:8px;padding:10px 12px}
#obDx .card h4{margin:0 0 4px;font-size:13.5px;display:flex;gap:8px}
#obDx .card h4 span{margin-left:auto;color:var(--hint,#8c968e);font-weight:500}
#obDx .bar{height:4px;background:var(--lab,#f3f7f3);border-radius:9px;margin:4px 0 6px;overflow:hidden}
#obDx .bar i{display:block;height:100%;background:var(--g,#72a376)}
#obDx .sup{color:var(--ink2,#5b675e);font-size:12px;margin:0 0 6px;line-height:1.45}
#obDx .op{border-top:1px solid var(--line,#e2e7e3);padding:6px 0 2px}
#obDx .op b{display:block;font-size:13px;line-height:1.4}
#obDx .op p{margin:2px 0 3px;line-height:1.5}
#obDx a{color:var(--gd,#3d6b41);font-weight:600;font-size:12px}
#obDx .ask{border:1px dashed var(--amber,#d9822b);border-radius:8px;padding:8px 12px;line-height:1.6}
#obDx .safe{border-left:3px solid var(--red,#c0392b);padding:6px 10px;background:#fff6f4;line-height:1.6}
#obDx .note{color:var(--hint,#8c968e);font-size:11.5px;line-height:1.45;margin:0}
#obDx .acts{display:flex;gap:6px;flex-wrap:wrap}
#obDx .acts button{border:1px solid var(--bd,#cfdccf);background:#fff;border-radius:6px;padding:6px 10px;font-weight:600}
#obDx .acts button.p{background:var(--gd,#3d6b41);color:#fff;border-color:var(--gd,#3d6b41)}
#obDx textarea{width:100%;min-height:150px;font:12px/1.45 ui-monospace,Menlo,monospace;border:1px solid var(--bd,#cfdccf);border-radius:6px;padding:8px}
#top{overflow-x:auto;scrollbar-width:none}
#top::-webkit-scrollbar{display:none}
#top>*{flex-shrink:0}
#recSel{max-width:260px}
#bDx{font-weight:700;min-width:44px}
@media (max-width:1280px){#top .brand>div,#top .brand>span:not(.mark){display:none}#top .brand{margin-right:2px}#recSel{max-width:200px}}
@media (max-width:1150px){#bDup span,#bDel span{display:none}}
@media (max-width:960px){#top .tb span{display:none}#top .tb svg{margin:0}}
@media print{#obDx,#bDx{display:none!important}}`;
  document.head.appendChild(css);

  const btn = document.createElement("button");
  btn.className = "tb"; btn.id = "bDx";
  const anchor = document.getElementById("bLang");
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor); else return;
  const pane = document.createElement("aside"); pane.id = "obDx"; pane.hidden = true;
  document.body.appendChild(pane);
  let md = "";
  const label = () => { btn.textContent = "Dx"; btn.title = T("Gợi ý chẩn đoán", "Decision support"); };
  label();

  function link(l) {
    const c = CH[l.ch]; if (!c) return "";
    const sec = l.sec ? `#ch-${c.n}` : `#ch-${c.n}`;
    return `<a href="${SITE}${sec}" target="_top">${T("Sách", "Book")} · Ch. ${c.n} ${esc(c.title)}${l.label ? " · " + esc(l.label) : ""} ↗</a>`;
  }
  function render() {
    label();
    const f = rec();
    if (!f) { pane.innerHTML = `<header><b>${T("Gợi ý chẩn đoán", "Decision support")}</b><button class="x" aria-label="Close">×</button></header><div class="bd"><p class="note">${T("Chưa mở bệnh án.", "No record open.")}</p></div>`; return; }
    const L = lang(), r = C.fromClinic(f).rec, a = C.analyse(r, L);
    const asks = a.asks.slice(0, 6).map(k => C.fieldById[k]).filter(Boolean);
    pane.innerHTML = `<header><b>${T("Gợi ý chẩn đoán", "Decision support")}</b><button class="x" aria-label="${T("Đóng", "Close")}">×</button></header>
    <div class="bd">
      <p class="note">${T("Đọc từ bệnh án đang soạn, cập nhật khi bạn nhập. Không thay đổi bệnh án.", "Read from the record you are writing and updated as you type. It never changes the record.")}</p>
      ${a.summary ? `<div class="sum">${esc(a.summary)}</div>` : `<p class="note">${T("Chưa đủ dữ liệu: điền phần khớp cắn, phân tích phim hoặc tổng hợp.", "Not enough yet: fill in occlusion, cephalometrics or the summary.")}</p>`}
      ${asks.length ? `<div class="ask"><b>${T("Cần ghi thêm để phân biệt", "To tell them apart, record")}</b><br>${asks.map(x => esc(x[L])).join(" · ")}</div>` : ""}
      ${a.flags.length ? `<div class="safe"><b>${T("Lưới an toàn", "Safety net")}</b><br>${a.flags.map(x => esc(x.text)).join("<br>")}</div>` : ""}
      ${a.hyps.map(h => `<div class="card"><h4>${esc(h.title)}<span>${Math.round(h.score * 100)}%</span></h4><div class="bar"><i style="width:${Math.round(h.score * 100)}%"></i></div>
        ${h.support.length ? `<p class="sup">${T("Dựa trên", "Based on")}: ${esc(h.support.join("; "))}</p>` : ""}
        ${h.options.map(o => `<div class="op"><b>${esc(o.what)}</b>${o.why ? `<p>${esc(o.why)}</p>` : ""}${o.link ? link(o.link) : ""}</div>`).join("")}</div>`).join("")}
      ${r.notes ? `<p class="note">${esc(r.notes)}</p>` : ""}
      <div class="card"><h4>${T("Dùng bệnh án cho sách", "Use this record for the book")}</h4>
        <p class="note">${T("Bản ẩn danh: chỉ các trường lâm sàng có cấu trúc, tuổi thay cho ngày sinh. Không có họ tên, CCCD, địa chỉ, điện thoại, người giám hộ, mã BYT, ghi chú tự do hay ảnh. Cần bệnh nhân đồng ý trước khi dùng để giảng dạy.", "Anonymised: structured clinical fields only, age instead of birth date. No name, ID, address, phone, guardian, hospital numbers, free text or photos. Get the patient's consent before using it for teaching.")}</p>
        <div class="acts"><button class="p" data-a="json">${T("Xuất ca ẩn danh (.json)", "Export anonymised case (.json)")}</button><button data-a="md">${T("Bản nháp ca cho sách (EN)", "Book case draft (EN)")}</button></div>
        ${md ? `<textarea readonly>${esc(md)}</textarea><div class="acts"><button data-a="copy">${T("Sao chép", "Copy")}</button></div>` : ""}
      </div>
      <p class="note">${T("Gợi ý theo luật rút từ sách, hỗ trợ suy luận, không thay thế khám lâm sàng.", "Suggestions follow simple rules drawn from the book; they support clinical reasoning and do not replace examining the patient.")}</p>
    </div>`;
  }
  pane.addEventListener("click", async e => {
    if (e.target.closest(".x")) { pane.hidden = true; return; }
    const b = e.target.closest("button[data-a]"); if (!b) return;
    const f = rec(); if (!f) return;
    if (b.dataset.a === "json") {
      const data = C.anonExport(f, trEN);
      const blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `ortho-case_${data.created}_${Math.random().toString(36).slice(2, 6)}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } else if (b.dataset.a === "md") {
      const x = C.anonExport(f, trEN); md = C.toBookCase(x.rec, C.analyse(x.rec, "en"), "en"); render();
    } else if (b.dataset.a === "copy") {
      try { await navigator.clipboard.writeText(md); b.textContent = T("Đã sao chép", "Copied"); } catch (er) { b.textContent = T("Không sao chép được", "Copy failed"); }
    }
  });
  btn.addEventListener("click", () => { pane.hidden = !pane.hidden; if (!pane.hidden) { md = ""; render(); } });
  let t = null;
  const refresh = () => { if (pane.hidden) return; clearTimeout(t); t = setTimeout(render, 350); };
  ["input", "change"].forEach(ev => document.addEventListener(ev, e => { if (!pane.contains(e.target)) refresh(); }, true));
  document.addEventListener("click", e => { if (!pane.contains(e.target) && e.target !== btn) { refresh(); if (e.target.closest && e.target.closest("#bLang")) setTimeout(label, 50); } }, true);
  setTimeout(label, 300);

  /* Work in English (like the book); everything exported or printed is in Vietnamese. */
  const setLang = l => { try { LANG.cur = l; applyChrome(); renderAll(); fillRecSel(); label(); } catch (e) {} };
  setTimeout(() => setLang("en"), 0);
  const inVi = fn => async function () { const was = LANG.cur; try { LANG.cur = "vi"; return await fn.apply(this, arguments); } finally { LANG.cur = was; } };
  try { if (typeof exportPPTX === "function") window.exportPPTX = inVi(exportPPTX); if (typeof exportDOCX === "function") window.exportDOCX = inVi(exportDOCX); } catch (e) {}
  const pb = document.getElementById("bPrint");
  if (pb) pb.onclick = () => { document.getElementById("moreMenu")?.classList.remove("on"); const was = LANG.cur; setLang("vi"); setTimeout(() => { window.print(); setLang(was); }, 80); };
})();
