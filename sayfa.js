const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const az = matchMedia("(prefers-reduced-motion: reduce)").matches;
const KUMAS = { krem: ["Krem", "#d9cfbd"], gri: ["Gri", "#989a9c"], antrasit: ["Antrasit", "#45474f"], hardal: ["Hardal", "#bd8a36"], bordo: ["Bordo", "#74242c"], zeytin: ["Zeytin", "#6a6b47"] };
const AYAK = { acik: ["Açık ahşap", "#a87349"], koyu: ["Koyu ahşap", "#4a2d20"], siyah: ["Siyah", "#17181a"] };
const SEKIL = { yuvarlak: ["Yuvarlak", 4], oval: ["Oval", 6], dikdortgen: ["Dikdörtgen", 4] };
const MODEL = [["sutun-yakin", "Sütun ayaklı yuvarlak", "Taş desenli tabla, gri dokulu kumaş", "62%"], ["torna", "Torna ayaklı yuvarlak", "Ahşap ayak, krem kumaş", "80%"], ["siyah", "Siyah metal oval", "Açık ve koyu gri sandalyeler", "78%"],
  ["gri", "Koyu ahşap oval", "Taş desenli tabla, gri kumaş", "82%"], ["krem", "Ceviz tonlu oval", "Krem tabla, dokulu kumaş", "84%"], ["cift", "Çift sütunlu oval", "Ahşap desenli tabla, altı sandalye", "62%"], ["masa-kapali", "Açılır dikdörtgen", "Çapraz ayak, bej kumaş", "72%"], ["cubuk", "Çubuk sırtlı oval", "Ahşap sandalye, minderli oturum", "90%"]];

// ---------- içerik ----------
const ren = (ad, o) => Object.entries(o).map(([k, [t, c]], i) => `<label title="${t}"><input type="radio" name="${ad}" value="${k}" aria-label="${t}"${i ? "" : " checked"}><span style="--c:${c}"></span></label>`).join("");
$("#kumas").innerHTML = ren("kumas", KUMAS); $("#ayak").innerHTML = ren("ayak", AYAK);
$("#mozaik").innerHTML = MODEL.map(([f, a, d, y]) => `<article><figure><img src="img/${f}.webp" width="900" height="1200" loading="lazy" alt="${a} masa ve sandalye takımı" style="--y:${y}"></figure><h3>${a}</h3><p>${d}</p><button type="button" class="ekle" aria-pressed="false" data-m="${f}" aria-label="${a}: listeye ekle">Listeye ekle</button></article>`).join("");

// ---------- durum ----------
const d = { kisi: 40, sekil: "yuvarlak", kumas: "krem", ayak: "acik", plan: true, model: new Set() };
let plan = null;
const masaS = () => Math.ceil(d.kisi / SEKIL[d.sekil][1]);
const planMetni = () => `${masaS()} ${SEKIL[d.sekil][0].toLocaleLowerCase("tr")} masa, ${d.kisi} sandalye`;
function ciz() {
  $("#kaydir").value = d.kisi; $("#kaydir").style.setProperty("--d", (d.kisi - 2) / 118 * 100 + "%"); if (document.activeElement !== $("#kisi")) $("#kisi").value = d.kisi;
  $("#kAd").textContent = KUMAS[d.kumas][0]; $("#aAd").textContent = AYAK[d.ayak][0]; $("#sMasa").textContent = masaS() + " masa"; $("#sSan").textContent = d.kisi + " sandalye";
  $("#liste").innerHTML = (d.plan ? `<li><div class="kr" aria-hidden="true"><i style="background:${KUMAS[d.kumas][1]}"></i><i style="background:${AYAK[d.ayak][1]}"></i></div><span>${planMetni()}<small>${KUMAS[d.kumas][0]} kumaş, ${AYAK[d.ayak][0].toLocaleLowerCase("tr")} ayak</small></span><button type="button" data-sil="plan" aria-label="Salon planını listeden çıkar">Çıkar</button></li>` : "")
    + MODEL.filter((m) => d.model.has(m[0])).map((m) => `<li><img src="img/${m[0]}.webp" alt=""><span>${m[1]}<small>${m[2]}</small></span><button type="button" data-sil="${m[0]}" aria-label="${m[1]}: listeden çıkar">Çıkar</button></li>`).join("")
    || `<li><span>Listeniz boş. Salonunuzu kurun, model ekleyin ya da aradığınızı not olarak yazın.</span></li>`;
  $$(".ekle").forEach((b) => { const v = d.model.has(b.dataset.m); b.setAttribute("aria-pressed", v); b.textContent = v ? "Listenizde" : "Listeye ekle"; });
}
const degis = (o) => { Object.assign(d, o, { plan: true }); ciz(); plan?.kur(d); };
const sayi = (x) => Math.min(120, Math.max(2, Math.round(x) || 2));
$("#kaydir").oninput = (e) => degis({ kisi: +e.target.value });
$("#kisi").oninput = (e) => { if (+e.target.value >= 2) degis({ kisi: sayi(+e.target.value) }); };
$("#kisi").onblur = (e) => { e.target.value = d.kisi; };
$("#ayar").onsubmit = (e) => e.preventDefault();
$("#ayar").onclick = (e) => { const k = e.target.closest("[data-k]"); if (k) degis({ kisi: sayi(d.kisi + +k.dataset.k) }); };
$("#ayar").onchange = (e) => { if (e.target.type === "radio") degis({ [e.target.name]: e.target.value }); };
$("#mozaik").onclick = (e) => { const b = e.target.closest("[data-m]"); if (!b) return; const m = b.dataset.m; d.model.has(m) ? d.model.delete(m) : d.model.add(m); ciz(); };
$("#liste").onclick = (e) => { const b = e.target.closest("[data-sil]"); if (!b) return; b.dataset.sil === "plan" ? (d.plan = false) : d.model.delete(b.dataset.sil); ciz(); };
$(".sec").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; $$(".sec button").forEach((x) => x.setAttribute("aria-pressed", x === b)); $("#ikili").classList.toggle("ac", b.dataset.a === "1"); };
$("#form").onsubmit = (e) => {
  e.preventDefault(); const f = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
  if (!d.plan && !d.model.size && !f.not) { $("#hata").textContent = "Listeye bir şey ekleyin ya da ne aradığınızı not olarak yazın."; return; }
  $("#hata").textContent = "";
  const t = ["Merhaba, toplu alım için teklif almak istiyorum.", ""];
  if (d.plan) t.push(`Salon: ${d.kisi} kişilik`, `- ${planMetni()}`, `- Kumaş: ${KUMAS[d.kumas][0]}, ayak: ${AYAK[d.ayak][0].toLocaleLowerCase("tr")}`, "");
  if (d.model.size) t.push("Beğendiğim modeller:", ...MODEL.filter((m) => d.model.has(m[0])).map((m) => "- " + m[1]), "");
  t.push(`Mekan: ${f.tur}${f.ilce ? ", " + f.ilce : ""}`); if (f.ad) t.push(`İsim: ${f.ad}`); t.push(`Zaman: ${f.zaman}`); if (f.not) t.push(`Not: ${f.not}`);
  window.open("https://wa.me/905496455204?text=" + encodeURIComponent(t.join("\n")), "_blank", "noopener");
};
ciz();

// ---------- hareket ----------
if (!az) $$(".yuksel").forEach((h) => { let n = 0; const bol = (k) => { for (const c of [...k.childNodes]) { if (c.nodeType === 1) { bol(c); continue; } const f = document.createDocumentFragment(); for (const s of c.textContent.split(/(\s+)/)) { if (!s.trim()) { f.append(s); continue; } const m = document.createElement("span"), i = document.createElement("span"); m.className = "maske"; i.className = "soz1"; i.style.setProperty("--n", n++); i.textContent = s; m.append(i); f.append(m); } c.replaceWith(f); } }; bol(h); });
const go = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("gor"); go.unobserve(e.target); } }), { threshold: .2 });
$$(".yuksel,.perde").forEach((x) => go.observe(x));
const ok = $(".okunan"); if (!az) ok.innerHTML = ok.textContent.split(" ").map((k) => `<span>${k}</span>`).join(" ");
const sz = $$("span", ok); let bekle = 0;
const kay = () => { bekle = 0; $("#ust").classList.toggle("dolu", scrollY > $(".hero").offsetHeight - 70); if (az) return; const r = ok.getBoundingClientRect(), p = (innerHeight * .88 - r.top) / (r.height + innerHeight * .32) * sz.length; sz.forEach((s, i) => { s.style.opacity = Math.min(1, Math.max(.2, p - i)); }); };
addEventListener("scroll", () => { bekle ||= requestAnimationFrame(kay); }, { passive: true }); kay();

// ---------- 3B (ayrı parça; inmezse sabit görsel kalır) ----------
const yukle = () => Promise.all([import("./sahne.js"), document.fonts.load("600 20px 'Instrument Sans Variable'").catch(() => {})]).then(([m]) => m);
yukle().then((m) => {
  const dg = $$("#kumanda [data-i]"), dur = $("#kumanda .dur"); let durdu = az;
  const a = m.baslat($("#sahne"), { hikaye: true, hazir: () => { $("#kumanda").hidden = false; } }); if (az) dur.hidden = true;
  let son = -1; const say = () => { const [i, p] = a.ilerle(); if (i !== son) { son = i; dg.forEach((b, j) => b.setAttribute("aria-current", j === i)); } dg.forEach((b, j) => b.style.setProperty("--p", j < i ? 1 : j > i ? 0 : p)); };
  say(); setInterval(() => { if (!durdu && !document.hidden && scrollY < innerHeight) say(); }, 100);
  dg.forEach((b) => b.onclick = () => { a.sahneyeGit(+b.dataset.i); say(); });
  dur.onclick = () => { durdu = !durdu; a.duraklat(durdu); dur.classList.toggle("durdu", durdu); dur.setAttribute("aria-label", durdu ? "Animasyonu oynat" : "Animasyonu duraklat"); };
  if (new URLSearchParams(location.search).has("dene")) window.__a = a;
}).catch((e) => console.info("3B sahne açılamadı, sabit görsel gösteriliyor.", e?.message));
const pio = new IntersectionObserver((l) => { if (!l[0].isIntersecting) return; pio.disconnect(); yukle().then((m) => { plan = m.baslat($("#psahne")); plan.kur(d); }).catch(() => { $(".cevir").hidden = true; }); }, { rootMargin: "500px" });
pio.observe($("#psahne")); $(".cevir").onclick = (e) => { const b = e.target.closest("[data-c]"); if (b) plan?.dondur(+b.dataset.c); };
