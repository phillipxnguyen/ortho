/* Clinical Orthodontics: case consult engine.
   Diagnosis-first reasoning: findings → ranked hypotheses (with the findings that support them),
   the differential questions that would change the diagnosis or plan, a safety net, and treatment
   options with their reasons, each linked to the chapter (by stable id) that teaches it.
   Pure functions; no storage, no network. Used by the Library app. */
(function (root) {
  "use strict";

  /* ---------- Record schema: what the clinician can enter ---------- */
  const o = (v, vi, en) => ({ v, vi, en });
  const FIELDS = [
    { axis: "base", id: "age", type: "num", vi: "Tuổi", en: "Age", unit: "y" },
    { axis: "base", id: "growth", type: "one", vi: "Tăng trưởng", en: "Growth", options: [o("growing", "Đang tăng trưởng", "Growing"), o("peak", "Ở đỉnh tăng trưởng", "At the pubertal peak"), o("done", "Đã hết tăng trưởng", "Growth finished")] },
    { axis: "sag", id: "skeletal", type: "one", vi: "Tương quan xương", en: "Skeletal pattern", options: [o("I", "Hạng I", "Class I"), o("II", "Hạng II", "Class II"), o("III", "Hạng III", "Class III")] },
    { axis: "sag", id: "maxilla", type: "one", vi: "Xương hàm trên", en: "Maxilla", options: [o("retro", "Lùi", "Retrusive"), o("normal", "Bình thường", "Normal"), o("pro", "Nhô", "Protrusive")] },
    { axis: "sag", id: "mandible", type: "one", vi: "Xương hàm dưới", en: "Mandible", options: [o("retro", "Lùi", "Retrusive"), o("normal", "Bình thường", "Normal"), o("pro", "Nhô", "Protrusive")] },
    { axis: "sag", id: "molar", type: "one", vi: "Khớp cắn răng (Angle)", en: "Molar relationship", options: [o("I", "Hạng I", "Class I"), o("II1", "Hạng II/1", "Class II/1"), o("II2", "Hạng II/2", "Class II/2"), o("III", "Hạng III", "Class III")] },
    { axis: "sag", id: "overjet", type: "num", vi: "Cắn chìa", en: "Overjet", unit: "mm", hint: "negative = reverse overjet" },
    { axis: "sag", id: "crco", type: "one", vi: "Trượt CR–CO ra trước", en: "Anterior CR–CO shift", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
    { axis: "ver", id: "vertical", type: "one", vi: "Kiểu mặt chiều đứng", en: "Vertical pattern", options: [o("low", "Góc thấp", "Low angle"), o("normal", "Trung bình", "Normal"), o("high", "Góc cao", "High angle")] },
    { axis: "ver", id: "deep", type: "one", vi: "Cắn sâu", en: "Deep bite", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
    { axis: "ver", id: "open", type: "one", vi: "Cắn hở răng trước", en: "Anterior open bite", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
    { axis: "ver", id: "ob", type: "num", vi: "Cắn phủ (OB)", en: "Overbite (OB)", unit: "%" },
    { axis: "ver", id: "habit", type: "one", vi: "Thói quen (mút ngón, đẩy lưỡi)", en: "Habit", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
    { axis: "tra", id: "xbite", type: "one", vi: "Cắn chéo răng sau", en: "Posterior crossbite", options: [o("none", "Không", "None"), o("right", "Bên phải", "Right"), o("left", "Bên trái", "Left"), o("both", "Hai bên", "Bilateral"), o("unsp", "Có, chưa ghi bên", "Yes, side not recorded")] },
    { axis: "tra", id: "shift", type: "one", vi: "Đường giữa: há thẳng, cắn chặt lệch?", en: "Midline centred open, shifted closed?", options: [o("yes", "Có (trượt)", "Yes (shift)"), o("no", "Không đổi", "No change")] },
    { axis: "tra", id: "scissor", type: "one", vi: "Cắn kéo (scissor bite)", en: "Scissor bite", options: [o("none", "Không", "None"), o("molar", "Một răng cối", "One molar"), o("segment", "Cả nhóm răng sau", "Whole segment")] },
    { axis: "tra", id: "cantSeen", type: "one", vi: "Nghiêng mặt phẳng cắn (nhìn thấy)", en: "Occlusal cant seen", options: [o("no", "Không", "None"), o("right", "Bên phải cao hơn", "Right side higher"), o("left", "Bên trái cao hơn", "Left side higher")] },
    { axis: "tra", id: "cant", type: "num", vi: "Nghiêng mặt phẳng cắn", en: "Occlusal cant", unit: "°" },
    { axis: "tra", id: "chinSeen", type: "one", vi: "Cằm lệch (nhìn thấy)", en: "Chin deviation seen", options: [o("no", "Không", "No"), o("right", "Lệch phải", "To the right"), o("left", "Lệch trái", "To the left")] },
    { axis: "tra", id: "chin", type: "num", vi: "Lệch cằm", en: "Chin deviation", unit: "mm" },
    { axis: "tra", id: "mandAsym", type: "one", vi: "Hàm dưới bất cân xứng (PA/CBCT)", en: "Mandible asymmetric (PA/CBCT)", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
    { axis: "tra", id: "progress", type: "one", vi: "Bất cân xứng đang tiến triển", en: "Asymmetry progressing", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
    { axis: "tra", id: "overerupt", type: "one", vi: "Răng trồi bên thấp / răng mất đối diện", en: "Over-erupted teeth on the low side", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
    { axis: "den", id: "crowdGrade", type: "one", vi: "Mức chen chúc", en: "Crowding", options: [o("none", "Không", "None"), o("mild", "Nhẹ", "Mild"), o("moderate", "Trung bình", "Moderate"), o("severe", "Nặng", "Severe")] },
    { axis: "den", id: "crowdU", type: "num", vi: "Chen chúc hàm trên", en: "Upper crowding", unit: "mm" },
    { axis: "den", id: "crowdL", type: "num", vi: "Chen chúc hàm dưới", en: "Lower crowding", unit: "mm" },
    { axis: "den", id: "spacing", type: "one", vi: "Thưa / khe giữa", en: "Spacing", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
    { axis: "den", id: "impacted", type: "one", vi: "Răng ngầm (nanh…)", en: "Impacted tooth", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
    { axis: "den", id: "missing", type: "one", vi: "Thiếu răng bẩm sinh", en: "Congenitally missing", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
    { axis: "soft", id: "lips", type: "one", vi: "Môi", en: "Lips", options: [o("pro", "Nhô", "Protrusive"), o("normal", "Bình thường", "Normal"), o("retro", "Lùi", "Retrusive")] },
    { axis: "soft", id: "incompetent", type: "one", vi: "Hở môi khi nghỉ", en: "Lip incompetence", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
    { axis: "safe", id: "tmj", type: "one", vi: "Triệu chứng khớp TDH", en: "TMJ symptoms", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
    { axis: "safe", id: "perio", type: "one", vi: "Bệnh nha chu / tiêu xương", en: "Periodontal disease", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
    { axis: "safe", id: "systemic", type: "one", vi: "Bệnh toàn thân / thuốc", en: "Medical history", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
    { axis: "safe", id: "rootres", type: "one", vi: "Tiêu chân răng sẵn có", en: "Existing root resorption", options: [o("yes", "Có", "Yes"), o("no", "Không", "No")] },
  ];
  const AXES = [
    { id: "base", vi: "Bệnh nhân", en: "Patient" },
    { id: "sag", vi: "Trước – sau", en: "Sagittal" },
    { id: "ver", vi: "Chiều đứng", en: "Vertical" },
    { id: "tra", vi: "Chiều ngang & bất cân xứng", en: "Transverse & asymmetry" },
    { id: "den", vi: "Răng", en: "Teeth" },
    { id: "soft", vi: "Mô mềm", en: "Soft tissue" },
    { id: "safe", vi: "Lưới an toàn", en: "Safety net" },
  ];
  const fieldById = Object.fromEntries(FIELDS.map(f => [f.id, f]));

  /* ---------- helpers ---------- */
  const has = (r, k) => r[k] !== undefined && r[k] !== null && r[k] !== "";
  const num = (r, k) => has(r, k) && !isNaN(r[k]) ? Number(r[k]) : null;
  const is = (r, k, v) => r[k] === v;
  function growth(r) {
    if (has(r, "growth")) return r.growth;
    const a = num(r, "age");
    if (a == null) return null;
    return a < 11 ? "growing" : a < 15 ? "peak" : a < 18 ? "growing" : "done";
  }
  const growing = r => ["growing", "peak"].includes(growth(r));
  const adult = r => growth(r) === "done";
  const label = (k, lang) => { const f = fieldById[k]; return f ? f[lang] : k; };
  function valText(k, r, lang) {
    const f = fieldById[k]; if (!f || !has(r, k)) return "";
    if (f.type === "num") return `${r[k]}${f.unit === "y" ? (lang === "vi" ? " tuổi" : " y") : f.unit === "°" || f.unit === "%" ? f.unit : " " + f.unit}`;
    const op = f.options.find(x => x.v === r[k]); return op ? op[lang] : r[k];
  }
  const ev = (k, r, lang) => `${label(k, lang)}: ${valText(k, r, lang)}`;
  // a cant in degrees → vertical difference at the first molars (about 50 mm apart)
  const cantMm = d => Math.round(50 * Math.tan(Math.abs(d) * Math.PI / 180) * 10) / 10;

  /* ---------- Hypotheses ----------
     Each rule returns null or { id, title, score 0–1, support[], against[], ask[] (field ids that would
     change the call), options[{ when, what, why, link }], links[] }.
     Links are { ch: chapter id, sec?: section index (1-based), label } so they survive renumbering. */
  const RULES = [
    function functionalShift(r, L) {
      const uni = is(r, "xbite", "right") || is(r, "xbite", "left") || is(r, "xbite", "unsp");
      if (!uni) return null;
      const sup = [ev("xbite", r, L)]; let s = is(r, "xbite", "unsp") ? .35 : .45; const ask = is(r, "xbite", "unsp") ? ["xbite"] : [];
      if (is(r, "shift", "yes")) { s = .9; sup.push(ev("shift", r, L)); }
      else if (is(r, "shift", "no")) s = .2; else ask.push("shift");
      if (!has(r, "age") && !has(r, "growth")) ask.push("age");
      const opts = [];
      if (growing(r)) opts.push({ what: L === "vi" ? "Nong hàm trên cân xứng hai bên (quad-helix 7–11 tuổi; Hyrax/Haas ở thiếu niên)" : "Symmetric maxillary expansion (quad-helix at 7–11; Hyrax or Haas in adolescents)", why: L === "vi" ? "Hàm trên hẹp cả hai bên làm núm chạm núm khi hàm ở giữa, nên hàm dưới trượt sang một bên. Bỏ được điểm chạm đó thì hàm dưới hết lý do để trượt, và lồi cầu về lại vị trí cân xứng trong lúc còn tăng trưởng." : "A maxilla narrow on both sides gives cusp-to-cusp contact with the mandible centred, so the mandible slides to one side. Removing that contact removes the reason to slide while the condyles can still adapt.", link: { ch: "c20b", sec: 2, label: "Case 1" } });
      else opts.push({ what: L === "vi" ? "Người lớn: nong có neo xương (MARPE) hoặc phẫu thuật hỗ trợ (SARPE)" : "Adult: bone-anchored expansion (MARPE) or surgically assisted expansion (SARPE)", why: L === "vi" ? "Đường khớp giữa khẩu cái đã liền, nong bằng răng đơn thuần chủ yếu làm nghiêng răng." : "The midpalatal suture has matured; tooth-borne expansion mostly tips teeth.", link: { ch: "c16" } });
      return { id: "shift", title: L === "vi" ? "Cắn chéo răng sau chức năng, trượt hàm dưới sang bên" : "Functional posterior crossbite with mandibular lateral displacement", score: s, support: sup, ask, options: opts, links: [{ ch: "c20b", sec: 2, label: "Case 1" }, { ch: "c16" }] };
    },
    function bilateralXbite(r, L) {
      if (!is(r, "xbite", "both")) return null;
      const opts = growing(r)
        ? [{ what: L === "vi" ? "Nong hàm trên (quad-helix 7–11 tuổi; Hyrax hoặc Haas ở thiếu niên)" : "Maxillary expansion (quad-helix at 7–11; Hyrax or Haas in adolescents)", why: L === "vi" ? "Cắn chéo hai bên là hàm trên hẹp so với hàm dưới; nong làm rộng cung trên ở cả hai bên." : "A bilateral crossbite means the maxilla is narrow for the mandible; expansion widens the upper arch on both sides.", link: { ch: "c16" } }]
        : [{ what: L === "vi" ? "Người lớn: nong có neo xương (MARPE) hoặc phẫu thuật hỗ trợ (SARPE)" : "Adult: bone-anchored expansion (MARPE) or surgically assisted expansion (SARPE)", why: L === "vi" ? "Đường khớp giữa khẩu cái đã liền, nong bằng răng đơn thuần chủ yếu làm nghiêng răng." : "The midpalatal suture has matured; tooth-borne expansion mostly tips teeth.", link: { ch: "c16" } }];
      return { id: "bixb", title: L === "vi" ? "Cắn chéo răng sau hai bên (hàm trên hẹp)" : "Bilateral posterior crossbite (narrow maxilla)", score: .8, support: [ev("xbite", r, L)], ask: has(r, "age") || has(r, "growth") ? [] : ["growth"], options: opts, links: [{ ch: "c16" }] };
    },
    function dentalCant(r, L) {
      const c = num(r, "cant"), seen = has(r, "cantSeen") && !is(r, "cantSeen", "no");
      if ((c == null || Math.abs(c) < 1.5) && !(c == null && seen)) return null;
      let s = c == null ? .3 : .4; const ask = [];
      const sup = [c != null ? ev("cant", r, L) + ` (≈ ${cantMm(c)} mm ${L === "vi" ? "ở răng cối lớn 1" : "at the first molars"})` : ev("cantSeen", r, L)];
      if (is(r, "mandAsym", "no")) { s += .25; sup.push(ev("mandAsym", r, L)); } else if (is(r, "mandAsym", "yes")) s -= .3; else ask.push("mandAsym");
      if (is(r, "overerupt", "yes")) { s += .25; sup.push(ev("overerupt", r, L)); } else if (!has(r, "overerupt")) ask.push("overerupt");
      if (num(r, "chin") > 3 || (has(r, "chinSeen") && !is(r, "chinSeen", "no"))) s -= .2; else if (!has(r, "chin") && !has(r, "chinSeen")) ask.push("chinSeen");
      if (!has(r, "shift")) ask.push("shift");
      const mm = c == null ? null : cantMm(c), opts = [{ what: L === "vi" ? "Lún nhóm răng sau bên thấp bằng minivis má + khẩu cái, giữ hàm đối diện" : "Intrude the low posterior segment against buccal and palatal miniscrews; hold the opposing teeth", why: L === "vi" ? `Dây cung và thun chỉ chuyển độ nghiêng từ chỗ này sang chỗ khác; muốn nâng một bên mà bên kia không hạ thì cần neo ngoài cung răng. Lực từ hai phía đi qua tâm cản của nhóm răng nên răng lún mà không nghiêng ra má. ${mm == null ? "Các báo cáo lún được khoảng 3 mm." : `Cần ≈ ${mm} mm; các báo cáo lún được khoảng 3 mm.`}` : `Archwires and elastics move a cant around the mouth; lifting one side without dropping the other needs anchorage outside the dentition. Pulling from both sides keeps the force through the segment's centre of resistance. ${mm == null ? "Reports achieved about 3 mm of intrusion." : `About ${mm} mm is needed; reports achieved about 3 mm of intrusion.`}`, link: { ch: "c20b", sec: 3, label: "Case 2" } }];
      if (mm != null && mm > 4) opts.push({ what: L === "vi" ? "Cân nhắc giới hạn: > 4 mm vượt mức lún thường đạt được" : "Check the limit: more than about 4 mm is beyond the intrusion usually achieved", why: L === "vi" ? "Nếu phần lớn độ nghiêng nằm ở xương, xem xét phẫu thuật." : "If most of the cant is in the bone, consider surgery.", link: { ch: "c20b", sec: 4, label: "Case 3" } });
      return { id: "dcant", title: L === "vi" ? "Nghiêng mặt phẳng cắn do răng (trồi răng)" : "Dental cant (over-eruption)", score: Math.max(.05, Math.min(1, s)), support: sup, ask, options: opts, links: [{ ch: "c20b", sec: 3, label: "Case 2" }] };
    },
    function skeletalAsym(r, L) {
      const c = num(r, "cant"), chin = num(r, "chin");
      const chinSeen = has(r, "chinSeen") && !is(r, "chinSeen", "no");
      if (!is(r, "mandAsym", "yes") && !(chin != null && chin > 3) && !chinSeen) return null;
      let s = .5; const sup = []; const ask = [];
      if (is(r, "mandAsym", "yes")) { s += .25; sup.push(ev("mandAsym", r, L)); } else ask.push("mandAsym");
      if (chin != null) sup.push(ev("chin", r, L)); else if (chinSeen) { sup.push(ev("chinSeen", r, L)); s -= .15; }
      if (has(r, "cantSeen") && !is(r, "cantSeen", "no") && c == null) sup.push(ev("cantSeen", r, L));
      if (c != null) { sup.push(ev("cant", r, L)); if (Math.abs(c) >= 4) s += .1; }
      if (is(r, "shift", "yes")) s -= .3; else if (!has(r, "shift")) ask.push("shift");
      if (!has(r, "progress")) ask.push("progress");
      const opts = [];
      if (is(r, "progress", "yes")) opts.push({ what: L === "vi" ? "Đánh giá hoạt động lồi cầu trước (hồ sơ nối tiếp, xạ hình xương), hội chẩn phẫu thuật" : "Assess condylar activity first (serial records, bone scan); refer to the surgeon", why: L === "vi" ? "Sửa khi lồi cầu còn phát triển quá mức là nhắm vào mục tiêu di động: bất cân xứng sẽ quay lại." : "Correcting while one condyle is still overgrowing aims at a moving target: the asymmetry returns.", link: { ch: "c20b", sec: 4, label: "Case 3" } });
      opts.push({ what: L === "vi" ? "Gỡ bù trừ răng, rồi phẫu thuật (Le Fort I lún không đều ± phẫu thuật hàm dưới ± tạo hình cằm)" : "Decompensate, then surgery (Le Fort I with differential impaction ± mandibular surgery ± genioplasty)", why: L === "vi" ? "Khi xương nghiêng và cằm lệch, làm phẳng răng không làm phẳng khuôn mặt. Chỉnh nha trước phẫu thuật đặt răng về đúng xương của nó, không ngụy trang." : "When the bone is tilted and the chin deviated, levelling the teeth does not level the face. Presurgical orthodontics puts the teeth over their own bone instead of hiding the problem.", link: { ch: "c20b", sec: 4, label: "Case 3" } });
      if (!(Math.abs(c || 0) > 4) && !(chin > 4)) opts.push({ what: L === "vi" ? "Ca nhẹ, cằm gần giữa: ngụy trang bằng minivis có thể chấp nhận" : "Mild, chin nearly centred: camouflage with miniscrews may be acceptable", why: L === "vi" ? "Chỉ khi độ nghiêng trong vài mm và bệnh nhân chấp nhận khuôn mặt hiện tại." : "Only when the cant is a few millimetres and the patient accepts the face as it is.", link: { ch: "c20b", sec: 3, label: "Case 2" } });
      return { id: "sasym", title: L === "vi" ? "Bất cân xứng xương hàm dưới (± nghiêng mặt phẳng cắn bù trừ)" : "Skeletal mandibular asymmetry (± compensating cant)", score: Math.min(1, s), support: sup, ask, options: opts, links: [{ ch: "c20b", sec: 4, label: "Case 3" }, { ch: "c20" }] };
    },
    function scissor(r, L) {
      if (!has(r, "scissor") || is(r, "scissor", "none")) return null;
      const seg = is(r, "scissor", "segment"); const sup = [ev("scissor", r, L)]; const ask = [];
      const deep = is(r, "deep", "yes");
      if (deep) sup.push(ev("deep", r, L) + (has(r, "ob") ? ` (OB ${r.ob}%)` : ""));
      if (seg && !has(r, "mandAsym")) ask.push("mandAsym");
      const opts = seg ? [
        { what: L === "vi" ? "Đo độ rộng cung răng so với nền xương (CBCT) để biết lệch ở răng hay ở xương" : "Measure arch widths against basal bone (CBCT): teeth or jaws?", why: L === "vi" ? "Cả nhóm răng bị cắn kéo thường là vấn đề xương; Brodie một bên đi kèm hàm dưới bất cân xứng." : "A whole segment in scissor bite is usually a jaw problem; unilateral Brodie bite is associated with an asymmetric mandible.", link: { ch: "c16b", sec: 4, label: "Case 3" } },
        { what: L === "vi" ? "Do răng: thu hẹp nhóm trên, dựng nhóm dưới với neo xương; do xương: gỡ bù trừ và phẫu thuật" : "Dentoalveolar: constrict and upright with skeletal anchorage; skeletal: decompensate and operate", why: L === "vi" ? "Di chuyển ngang cả nhóm răng cần neo trong xương để không tiêu tốn phần còn lại của cung răng." : "Moving a whole segment transversely needs anchorage in bone so the rest of the arch is not spent.", link: { ch: "c16b", sec: 4, label: "Case 3" } }
      ] : [
        { what: L === "vi" ? "Lún và nghiêng răng cối vào khẩu cái với neo xương (ví dụ Dragon Helix); tránh thun chéo" : "Intrude and tip the molar palatally with skeletal anchorage (e.g. the dragon helix); avoid cross elastics", why: L === "vi" ? "Răng cắn kéo không có răng đối diện nên trồi quá mức. Thun chéo kéo hai răng lại gần nhau theo chiều đứng nên làm trồi thêm. Lực phải đi qua phía mặt nhai của tâm cản thì thân răng mới nghiêng vào trong khi răng lún." : "With no opponent the molar over-erupts. Cross elastics also pull the teeth together vertically and extrude it further. The line of action must pass occlusal to the centre of resistance so the crown tips in as the tooth intrudes.", link: { ch: "c16b", sec: 2, label: "Case 1" } },
        { what: L === "vi" ? "Giải phóng núm: lún răng, mở khớp tạm thời hoặc mặt phẳng cắn" : "Free the cusps: intrusion, temporary bite opening or a bite plane", why: L === "vi" ? "Núm ngoài răng dưới chặn răng trên đi vào trong." : "The lower buccal cusp blocks the palatal movement.", link: { ch: "c16b", sec: 1 } }
      ];
      if (deep && !seg) opts.push({ what: L === "vi" ? "Cắn sâu đi kèm: mở khớp và sửa răng cối cùng lúc, lên kế hoạch neo cho cả hai" : "With a deep bite: open the bite and correct the molar together, planning anchorage for both", why: L === "vi" ? "Cắn sâu khoá núm; nâng khớp cắn giúp giải phóng răng cối." : "A deep bite locks the cusps; raising the bite frees the molar.", link: { ch: "c16b", sec: 3, label: "Case 2" } });
      return { id: "scissor", title: seg ? (L === "vi" ? "Cắn kéo cả nhóm răng sau (Brodie bite)" : "Scissor bite of a whole segment (Brodie bite)") : (L === "vi" ? "Cắn kéo một răng cối" : "Single-molar scissor bite"), score: .9, support: sup, ask, options: opts, links: [{ ch: "c16b" }] };
    },
    function classII1(r, L) {
      const oj = num(r, "overjet");
      const hit = is(r, "skeletal", "II") || is(r, "molar", "II1") || (oj != null && oj > 4);
      if (!hit || is(r, "molar", "II2")) return null;
      const sup = ["skeletal", "molar", "overjet", "mandible", "maxilla"].filter(k => has(r, k)).map(k => ev(k, r, L));
      const ask = ["skeletal", "mandible", "maxilla", "vertical"].filter(k => !has(r, k)); if (!has(r, "age") && !has(r, "growth")) ask.push("growth");
      const opts = [];
      if (growing(r) && is(r, "mandible", "retro")) opts.push({ what: L === "vi" ? "Khí cụ chức năng (Twin Block, Herbst) quanh đỉnh tăng trưởng" : "Functional appliance (Twin Block, Herbst) around the growth peak", why: L === "vi" ? "Hàm dưới lùi là thành phần chính và còn tăng trưởng; tác dụng chủ yếu là răng – xương ổ, phần xương thì khiêm tốn." : "The retrusive mandible is the main component and growth remains; the effect is mostly dentoalveolar, the skeletal part modest.", link: { ch: "c25" } });
      if (growing(r) && is(r, "maxilla", "pro")) opts.push({ what: L === "vi" ? "Headgear" : "Headgear", why: L === "vi" ? "Hàm trên nhô là thành phần chính; hướng lực so với tâm cản quyết định tác dụng chiều đứng." : "The maxilla is the main component; the direction of pull relative to the centre of resistance sets the vertical effect.", link: { ch: "c26" } });
      if (adult(r)) opts.push({ what: L === "vi" ? "Người lớn: ngụy trang (nhổ 2 răng 4 trên, hoặc kéo lùi răng hàm bằng minivis) hoặc phẫu thuật đẩy hàm dưới ra trước" : "Adult: camouflage (upper premolar extractions or distalisation with miniscrews) or mandibular advancement surgery", why: L === "vi" ? "Không còn tăng trưởng để điều chỉnh; chọn theo mức độ lệch xương, mô mềm và mong muốn khuôn mặt." : "No growth left to modify; the choice depends on the skeletal discrepancy, the soft tissues and the face the patient wants.", link: { ch: "c11" } });
      if (!opts.length) opts.push({ what: L === "vi" ? "Xác định thành phần (hàm trên hay hàm dưới) và giai đoạn tăng trưởng trước khi chọn" : "Identify the component (maxilla or mandible) and growth stage before choosing", why: L === "vi" ? "Cùng một cắn chìa tăng có thể cần ba hướng điều trị khác nhau." : "The same increased overjet can need three different treatments.", link: { ch: "c11" } });
      let s = .5 + (is(r, "skeletal", "II") ? .2 : 0) + (is(r, "molar", "II1") ? .15 : 0) + (oj > 6 ? .1 : 0);
      return { id: "c2d1", title: L === "vi" ? "Sai khớp cắn hạng II tiểu loại 1" : "Class II division 1", score: Math.min(1, s), support: sup, ask, options: opts, links: [{ ch: "c11" }] };
    },
    function classII2(r, L) {
      if (!is(r, "molar", "II2")) return null;
      return { id: "c2d2", title: L === "vi" ? "Sai khớp cắn hạng II tiểu loại 2" : "Class II division 2", score: .85, support: [ev("molar", r, L)].concat(["deep", "ob"].filter(k => has(r, k)).map(k => ev(k, r, L))), ask: has(r, "deep") ? [] : ["deep"],
        options: [{ what: L === "vi" ? "Torque và làm lún răng cửa, mở khớp cắn" : "Torque and intrude the incisors; open the bite", why: L === "vi" ? "Răng cửa ngả trong khoá hàm dưới; góc giữa hai răng cửa lớn làm cắn sâu tái phát nếu không sửa." : "Retroclined incisors lock the mandible; a large interincisal angle lets the deep bite relapse if left.", link: { ch: "c12" } }], links: [{ ch: "c12" }] };
    },
    function classIII(r, L) {
      const oj = num(r, "overjet");
      if (!(is(r, "skeletal", "III") || is(r, "molar", "III") || (oj != null && oj < 0))) return null;
      const sup = ["skeletal", "molar", "overjet", "maxilla", "mandible", "crco"].filter(k => has(r, k)).map(k => ev(k, r, L));
      const ask = ["crco", "maxilla", "mandible"].filter(k => !has(r, k)); if (!has(r, "age") && !has(r, "growth")) ask.push("growth");
      const pseudo = is(r, "crco", "yes");
      const opts = [];
      if (pseudo) opts.push({ what: L === "vi" ? "Hạng III giả: sửa cắn ngược răng trước sớm (2×4, khí cụ tháo lắp)" : "Pseudo-Class III: correct the anterior crossbite early (2×4, removable appliance)", why: L === "vi" ? "Hàm dưới trượt ra trước để tránh chạm sớm; bỏ chạm sớm thì hàm về đúng vị trí." : "The mandible slides forwards to avoid a premature contact; remove the contact and it returns.", link: { ch: "c17" } });
      if (growing(r) && is(r, "maxilla", "retro")) opts.push({ what: L === "vi" ? "Facemask ± nong nhanh, hoặc kéo hàm trên neo xương" : "Facemask ± expansion, or bone-anchored maxillary protraction", why: L === "vi" ? "Thành phần hàm trên lùi, còn tăng trưởng để tác động." : "A retrusive maxilla with growth left to influence.", link: { ch: "c13" } });
      if (adult(r) && !pseudo) opts.push({ what: L === "vi" ? "Người lớn: ngụy trang (có giới hạn bù trừ răng) hoặc phẫu thuật" : "Adult: camouflage within the limits of dental compensation, or surgery", why: L === "vi" ? "Răng cửa thường đã bù trừ sẵn; bù thêm có giới hạn về nha chu và thẩm mỹ." : "The incisors are usually already compensated; further compensation has periodontal and aesthetic limits.", link: { ch: "c13" } });
      if (!opts.length) opts.push({ what: L === "vi" ? "Phân biệt hạng III giả/thật và thành phần hàm trước khi chọn" : "Separate pseudo from true Class III, and find the component, before choosing", why: "", link: { ch: "c13" } });
      return { id: "c3", title: pseudo ? (L === "vi" ? "Hạng III giả (trượt chức năng)" : "Pseudo-Class III (functional shift)") : (L === "vi" ? "Sai khớp cắn hạng III" : "Class III malocclusion"), score: pseudo ? .9 : .75, support: sup, ask, options: opts, links: [{ ch: "c13" }, { ch: "c17" }] };
    },
    function openBite(r, L) {
      if (!is(r, "open", "yes")) return null;
      const sup = ["open", "ob", "vertical", "habit"].filter(k => has(r, k)).map(k => ev(k, r, L));
      const ask = ["vertical", "habit"].filter(k => !has(r, k)); if (!has(r, "tmj")) ask.push("tmj");
      const opts = [];
      if (is(r, "habit", "yes") && growing(r)) opts.push({ what: L === "vi" ? "Kiểm soát thói quen (lưới chặn lưỡi, tập chức năng)" : "Control the habit (crib or spurs, myofunctional therapy)", why: L === "vi" ? "Cắn hở do răng ở trẻ thường tự đóng khi bỏ thói quen." : "A dental open bite in a child often closes once the habit stops.", link: { ch: "c14" } });
      if (is(r, "vertical", "high")) opts.push({ what: L === "vi" ? "Lún răng cối bằng minivis, hoặc phẫu thuật nếu nặng" : "Molar intrusion with miniscrews, or surgery if severe", why: L === "vi" ? "Lún răng sau làm hàm dưới xoay đóng lại, đóng cắn hở mà không làm trồi răng cửa." : "Intruding posterior teeth lets the mandible rotate closed, closing the bite without extruding incisors.", link: { ch: "c14" } });
      if (!opts.length) opts.push({ what: L === "vi" ? "Xác định nguyên nhân: thói quen/lưỡi hay xương (góc cao)" : "Find the cause: habit/tongue or skeletal (high angle)", why: "", link: { ch: "c14" } });
      return { id: "aob", title: L === "vi" ? "Cắn hở răng trước" : "Anterior open bite", score: .8, support: sup, ask, options: opts, links: [{ ch: "c14" }] };
    },
    function deepBite(r, L) {
      if (!is(r, "deep", "yes") || is(r, "molar", "II2")) return null;
      return { id: "deep", title: L === "vi" ? "Cắn sâu" : "Deep bite", score: .6, support: ["deep", "ob", "vertical"].filter(k => has(r, k)).map(k => ev(k, r, L)), ask: has(r, "vertical") ? [] : ["vertical"],
        options: [{ what: is(r, "vertical", "high") ? (L === "vi" ? "Ưu tiên lún răng cửa (cung tiện ích, cung lún)" : "Prefer incisor intrusion (utility or intrusion arch)") : (L === "vi" ? "Lún răng cửa và/hoặc làm trồi răng sau, dàn phẳng đường cong Spee" : "Incisor intrusion and/or posterior extrusion; level the curve of Spee"), why: L === "vi" ? "Ở mặt góc cao, làm trồi răng sau sẽ xoay hàm dưới mở ra và làm dài mặt thêm." : "In a high-angle face, extruding posterior teeth rotates the mandible open and lengthens the face.", link: { ch: "c15" } }], links: [{ ch: "c15" }] };
    },
    function crowding(r, L) {
      const u = num(r, "crowdU") || 0, l = num(r, "crowdL") || 0; const m = Math.max(u, l);
      const g = r.crowdGrade; if (m <= 0 && (!g || g === "none")) return null;
      const sup = ["crowdGrade", "crowdU", "crowdL", "lips"].filter(k => has(r, k) && !(k === "crowdGrade" && m > 0)).map(k => ev(k, r, L)); const ask = has(r, "lips") ? [] : ["lips"];
      if (m <= 0) ask.push("crowdU", "crowdL");
      const ext = m > 7 || g === "severe" || is(r, "lips", "pro");
      const sev = m > 0 ? m : { mild: 2, moderate: 5, severe: 8 }[g] || 0;
      return { id: "crowd", title: L === "vi" ? "Chen chúc" : "Crowding", score: .5 + Math.min(.4, sev / 20), support: sup, ask,
        options: [{ what: ext ? (L === "vi" ? "Cân nhắc nhổ răng (môi nhô hoặc thiếu khoảng nhiều)" : "Consider extractions (protrusive lips or large deficiency)") : (L === "vi" ? "Không nhổ: nong, mài kẽ, ngả nhẹ răng cửa" : "Non-extraction: expansion, IPR, slight proclination"), why: L === "vi" ? "Quyết định nhổ hay không phụ thuộc vào lượng thiếu khoảng và mô mềm chịu được đến đâu, không chỉ vào con số mm." : "Extraction depends on the deficiency and on how much the soft tissues can take, not on the millimetres alone.", link: { ch: "c09" } }], links: [{ ch: "c09" }] };
    },
    function spacing(r, L) { if (!is(r, "spacing", "yes")) return null; return { id: "space", title: L === "vi" ? "Thưa răng" : "Spacing", score: .5, support: [ev("spacing", r, L)], ask: has(r, "perio") ? [] : ["perio"], options: [{ what: L === "vi" ? "Tìm nguyên nhân (thắng, thiếu răng, nha chu) trước khi đóng; duy trì cố định" : "Find the cause (frenum, missing teeth, periodontal migration) before closing; bonded retention", why: L === "vi" ? "Đóng khe mà không xử lý nguyên nhân thì khe mở lại." : "Closing a space without removing its cause lets it reopen.", link: { ch: "c10" } }], links: [{ ch: "c10" }] }; },
    function impacted(r, L) { if (!is(r, "impacted", "yes")) return null; return { id: "imp", title: L === "vi" ? "Răng ngầm" : "Impacted tooth", score: .7, support: [ev("impacted", r, L)], ask: [], options: [{ what: L === "vi" ? "Định vị bằng CBCT, kiểm tra tiêu chân răng kế cận; bộc lộ và kéo với neo chặn" : "Localise on CBCT, check adjacent root resorption; expose and apply traction with anchorage", why: L === "vi" ? "Hướng lực kéo sai có thể làm tiêu chân răng cửa bên." : "Traction in the wrong direction can resorb the lateral incisor root.", link: { ch: "c18" } }], links: [{ ch: "c18" }] }; },
    function missing(r, L) { if (!is(r, "missing", "yes")) return null; return { id: "miss", title: L === "vi" ? "Thiếu răng bẩm sinh" : "Congenitally missing teeth", score: .7, support: [ev("missing", r, L)], ask: [], options: [{ what: L === "vi" ? "Mở khoảng cho phục hình hay đóng khoảng (thay thế bằng răng nanh)" : "Open space for a restoration or close it (canine substitution)", why: L === "vi" ? "Chọn theo khớp cắn, hình dạng và màu răng nanh, đường cười và thời điểm cấy ghép." : "The choice depends on the occlusion, the canine's shape and colour, the smile, and implant timing.", link: { ch: "c19" } }], links: [{ ch: "c19" }] }; },
  ];

  /* ---------- Safety net: always asked, never seen on photographs ---------- */
  const SAFETY = [
    { id: "tmj", vi: "Khớp TDH: ghi nhận trước điều trị", en: "TMJ: record before treatment", link: { ch: "c53" } },
    { id: "perio", vi: "Nha chu: kiểm soát trước, lực nhẹ", en: "Periodontium: control first; light forces", link: { ch: "c50" } },
    { id: "systemic", vi: "Bệnh toàn thân / thuốc ảnh hưởng di chuyển răng", en: "Medical history or drugs affecting tooth movement", link: { ch: "c01" } },
    { id: "rootres", vi: "Tiêu chân răng sẵn có: giảm lực, theo dõi phim", en: "Existing root resorption: lighter forces, radiographic monitoring", link: { ch: "c52" } },
  ];

  /* ---------- Engine ---------- */
  function analyse(r, lang) {
    const L = lang === "vi" ? "vi" : "en";
    const hyps = RULES.map(f => { try { return f(r, L); } catch (e) { return null; } }).filter(h => h && h.score >= .15).sort((a, b) => b.score - a.score);
    const flags = SAFETY.filter(s => is(r, s.id, "yes")).map(s => ({ ...s, text: s[L] }));
    const unsure = SAFETY.filter(s => !has(r, s.id)).map(s => s.id);
    // differential questions: union of the "ask" lists, ordered by the best hypothesis that needs them
    const asks = []; for (const h of hyps) for (const k of h.ask) if (!asks.includes(k)) asks.push(k);
    const filled = FIELDS.filter(f => has(r, f.id)).length;
    return { hyps, flags, asks, unsure, filled, summary: summarise(r, hyps, L) };
  }
  function summarise(r, hyps, L) {
    const who = [has(r, "age") ? (L === "vi" ? `${r.age} tuổi` : `${r.age}-year-old`) : "", growth(r) ? valText("growth", { growth: growth(r) }, L).toLowerCase() : ""].filter(Boolean).join(", ");
    const top = hyps.filter(h => h.score >= .5).map(h => h.title);
    if (!top.length) return "";
    if (L === "vi") return `Bệnh nhân${who ? " " + who : ""}. Hướng chẩn đoán: ` + top.join("; ") + ".";
    const age = has(r, "age") ? `A ${r.age}-year-old patient` : "A patient", g = growth(r);
    const gs = g === "done" ? ", growth finished" : g === "peak" ? ", at the pubertal growth peak" : g === "growing" ? ", still growing" : "";
    return `${age}${gs}. Working diagnosis: ${top.map(t => /^Class /.test(t) ? t : t.replace(/^./, c => c.toLowerCase())).join("; ")}.`;
  }

  /* A record turned into the book's case format (for a chapter draft) */
  function toBookCase(r, a, lang) {
    const rows = FIELDS.filter(f => has(r, f.id) && f.axis !== "safe").map(f => `> | ${f.en} | ${valText(f.id, r, "en")} |`).join("\n");
    return `> [!CASE] ${r.code || "Patient"}${has(r, "age") ? `, aged ${r.age}` : ""}: "${(r.complaint || "").replace(/"/g, "'")}"\n> ${r.notes ? r.notes.replace(/\n/g, " ") : ""}\n\n### Records\n\n> [!FINDINGS] What we found\n> | Record | Finding |\n> |---|---|\n${rows}\n\n### Analysis\n\n${a.hyps.slice(0, 3).map(h => `> [!ASK] Why ${h.title.toLowerCase()}?\n\n${h.support.join("; ")}.`).join("\n\n")}\n\n### Treatment\n\n${(a.hyps[0]?.options || []).map((op, i) => `> [!STAGE] ${i + 1} · ${op.what}\n> **Do:** \n>\n> **Why:** ${op.why}\n>\n> **Watch for:** `).join("\n\n")}\n`;
  }

  /* ---------- Reading a record from the clinic record app ----------
     The clinic app stores Vietnamese option labels (English in brackets on screen). Only an allow-list of
     structured clinical fields is read; names, ID numbers, addresses, phones, guardians, dates, free text
     and photos are never read or exported. */
  const CLINIC_ALLOW = ["dob", "examDate", "sex", "cc", "oj", "ob", "r3r", "r3l", "r6r", "r6l", "spacing", "sys", "meds", "coop",
    "f_thirds", "f_mid", "f_vert", "f_lips", "p_type", "p_nl", "p_lm", "p_eline", "tmj_pain", "tmj_click", "tmj_limit", "tmj_path",
    "gummy", "canting", "inc_rest", "inc_smile", "smile_line", "smile_arc", "buccal", "oh", "ging", "perio", "biotype", "recess",
    "anom", "openA", "openP", "xA", "xP", "shift", "crowd", "midU", "midL", "arch_u", "arch_l", "w6_u", "w6_l", "wE_u", "wE_l",
    "sp_u", "sp_l", "spee_u", "spee_l", "pn_8", "pn_cond", "pn_root", "pn_ramus", "pa_trans", "pa_sym", "hab_brux", "hab_suck",
    "hab_tongue", "hx_cleft", "hx_ortho", "hx_trauma", "cc_stage", "cc_profile", "cc_maxpos", "cc_class", "cc_growth", "cc_mlen",
    "cc_u1", "cc_l1", "cc_ul", "cc_ll", "dx", "goals", "duration", "rx",
    "c_conv", "c_maxd", "c_lfh", "c_nbaxi", "c_mpfh", "c_facial", "c_fax", "c_u1fh", "c_l1mp", "c_u6ptv", "c_l6ptv", "c_ul", "c_ll"];
  const low = v => (Array.isArray(v) ? v.join(" ") : String(v ?? "")).toLowerCase();
  const yes = v => /^(có|yes)$/i.test(String(v ?? "").trim());
  const no = v => /^(không|no)$/i.test(String(v ?? "").trim());
  const nr = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isNaN(n) ? null : n; };
  function clinicAge(f) {
    const d = String(f.dob || ""); const y = parseInt(d.slice(0, 4), 10); if (isNaN(y)) return null;
    const ex = f.examDate ? new Date(f.examDate) : new Date(); let a = ex.getFullYear() - y;
    const p = d.split("-").map(x => parseInt(x, 10)); if (p[1] && (ex.getMonth() + 1 < p[1] || (ex.getMonth() + 1 === p[1] && p[2] && ex.getDate() < p[2]))) a--;
    return a >= 0 && a < 100 ? a : null;
  }
  function molarClass(f) {
    const v = [f.r6r, f.r6l].map(low).filter(Boolean); if (!v.length) return null;
    if (v.some(x => /iii/.test(x))) return "III";
    if (v.some(x => /ii|hạng ii|½ hạng ii|class ii/.test(x))) return /ngả trong|retro/.test(low(f.cc_u1)) ? "II2" : "II1";
    if (v.every(x => /hạng i$|class i$/.test(x.trim()))) return "I";
    return null;
  }
  function fromClinic(f) {
    f = f || {}; const r = { code: "", complaint: "", notes: "" }; const notes = [];
    const age = clinicAge(f); if (age != null) r.age = age;
    const st = low(f.cc_stage); if (/tăng trưởng|growing/.test(st)) r.growth = "growing"; else if (/trưởng thành|adult/.test(st)) r.growth = "done";
    const cl = low(f.cc_class);
    if (/iii/.test(cl)) r.skeletal = "III"; else if (/ii/.test(cl)) r.skeletal = "II"; else if (/hạng i|class i/.test(cl)) r.skeletal = "I";
    if (/xht ra trước|maxillary protrusion/.test(cl)) r.maxilla = "pro";
    if (/xhd lùi|mandibular retrusion/.test(cl)) r.mandible = "retro";
    const mx = low(f.cc_maxpos); if (/ra trước|protrusive/.test(mx)) r.maxilla = "pro"; else if (/lùi|retrusive/.test(mx)) r.maxilla = "retro"; else if (/bình thường|normal/.test(mx) && !r.maxilla) r.maxilla = "normal";
    const mc = molarClass(f); if (mc) r.molar = mc;
    const oj = nr(f.oj); if (oj != null) r.overjet = oj;
    const obp = nr(f.ob); if (obp != null) r.ob = obp;
    if (yes(f.openA)) r.open = "yes"; else if (no(f.openA)) r.open = "no";
    if (/cắn sâu|khớp cắn sâu|deep bite/.test(low(f.dx) + " " + low(f.cc))) r.deep = "yes";
    const gr = low(f.cc_growth); if (/góc mở|hyper/.test(gr)) r.vertical = "high"; else if (/góc đóng|hypo/.test(gr)) r.vertical = "low"; else if (/trung bình|normo/.test(gr)) r.vertical = "normal";
    if (yes(f.hab_suck) || yes(f.hab_tongue)) r.habit = "yes"; else if (no(f.hab_suck) && no(f.hab_tongue)) r.habit = "no";
    if (yes(f.xP)) {
      // the side comes from the clinic's detail note for the crossbite; read here only, never exported
      const d = low(f.xP_x);
      r.xbite = /hai bên|2 bên|both|bilateral/.test(d) ? "both" : /phải|right/.test(d) ? "right" : /trái|left/.test(d) ? "left" : "unsp";
    } else if (no(f.xP)) r.xbite = "none";
    const sh = low(f.shift); if (/^(có|yes)/.test(sh)) r.shift = "yes"; else if (/^(không|no)$/.test(sh.trim())) r.shift = "no";
    const ca = low(f.canting); if (/p cao|right side higher|right higher/.test(ca)) r.cantSeen = "right"; else if (/t cao|left side higher|left higher/.test(ca)) r.cantSeen = "left"; else if (/^(không|none)/.test(ca)) r.cantSeen = "no";
    const fm = low(f.f_mid); if (/lệch phải|to the right/.test(fm)) r.chinSeen = "right"; else if (/lệch trái|to the left/.test(fm)) r.chinSeen = "left"; else if (/cân đối|symmetric/.test(fm)) r.chinSeen = "no";
    const ps = low(f.pa_sym) + " " + low(f.pn_ramus) + " " + low(f.pn_cond);
    if (/bất cân xứng|asymmetr|lệch|tiêu|thon/.test(ps)) r.mandAsym = "yes"; else if (/cân xứng|cân đối|symmetric/.test(ps)) r.mandAsym = "no";
    const cr = low(f.crowd); if (/nặng|severe/.test(cr)) r.crowdGrade = "severe"; else if (/trung bình|moderate/.test(cr)) r.crowdGrade = "moderate"; else if (/nhẹ|mild/.test(cr)) r.crowdGrade = "mild"; else if (/^(không|none)/.test(cr)) r.crowdGrade = "none";
    const su = nr(f.sp_u), sl = nr(f.sp_l); if (su != null && su < 0) r.crowdU = -su; if (sl != null && sl < 0) r.crowdL = -sl;
    if ((su != null && su < 0) || (sl != null && sl < 0)) notes.push("Crowding taken from the space analysis (negative values).");
    const sp = low(f.spacing); if (sp && !/^(không|none)/.test(sp)) r.spacing = "yes"; else if (sp) r.spacing = "no";
    const an = low(f.anom); if (/ngầm|impacted/.test(an)) r.impacted = "yes"; if (/thiếu|missing/.test(an)) r.missing = "yes";
    if (/^(không|none)/.test(an)) { r.impacted = "no"; r.missing = "no"; }
    const el = low(f.p_eline); if (/trước|ahead/.test(el)) r.lips = "pro"; else if (/sau|behind/.test(el)) r.lips = "retro"; else if (/chạm|on e/.test(el)) r.lips = "normal";
    const fl = low(f.f_lips); if (/không khép|incompetent|căng cơ|strain/.test(fl)) r.incompetent = "yes"; else if (/khép kín|competent/.test(fl)) r.incompetent = "no";
    if ([f.tmj_pain, f.tmj_click, f.tmj_limit].some(yes)) r.tmj = "yes"; else if ([f.tmj_pain, f.tmj_click, f.tmj_limit].every(no)) r.tmj = "no";
    const pe = low(f.perio); if (pe) r.perio = /bình thường|chưa phát hiện|normal|none/.test(pe) ? "no" : "yes";
    const sy = low(f.sys); if (sy) r.systemic = /^chưa phát hiện|no abnormal/.test(sy.trim()) ? "no" : "yes";
    const rt = low(f.pn_root); if (rt) r.rootres = /tiêu|resorp/.test(rt) ? "yes" : "no";
    const cc = Array.isArray(f.cc) ? f.cc : f.cc ? [f.cc] : []; r.complaint = cc.join(", ");
    r.notes = notes.join(" ");
    return { rec: r, notes };
  }
  /* Only allow-listed clinical fields, with age instead of birth date: safe to share for teaching */
  function anonClinic(f, tr) {
    const out = {}; f = f || {}; const t = v => tr ? (Array.isArray(v) ? v.map(x => tr(x)) : typeof v === "string" ? tr(v) : v) : v;
    for (const k of CLINIC_ALLOW) if (k !== "dob" && k !== "examDate" && f[k] != null && f[k] !== "") out[k] = t(f[k]);
    const a = clinicAge(f); if (a != null) out.age = a;
    return out;
  }
  function anonExport(f, tr) {
    const { rec, notes } = fromClinic(f);
    if (tr && Array.isArray(f.cc)) rec.complaint = f.cc.map(x => tr(x)).join(", ");
    return { format: "ortho-case/1", source: "clinic-record", created: new Date().toISOString().slice(0, 10), rec, clinical: anonClinic(f, tr), notes };
  }
  /* Accepts an anonymised case or the clinic app's own JSON export ({ v, rec: { f }, photos }) */
  function importAny(d) {
    if (d && d.format === "ortho-case/1" && d.rec) return { rec: d.rec, from: "an anonymised case" };
    if (d && d.rec && d.rec.f) { const x = fromClinic(d.rec.f); return { rec: x.rec, from: "a clinic record (identity, free text and photos left out)" }; }
    throw new Error("Not a case file");
  }

  const api = { fromClinic, anonClinic, anonExport, importAny, CLINIC_ALLOW, FIELDS, AXES, SAFETY, fieldById, analyse, valText, label, cantMm, toBookCase, growth };
  root.OrthoConsult = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
