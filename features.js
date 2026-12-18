/* NOURRIR — pages Sport, Enfants, Animaux, Placard (photos), Partage. Chargé avant app.js ; utilise window.NZ exposé par app.js. */
(function () {
const V = window.NZ_VIEWS = {}, A = window.NZ_ACTS = {}, I = window.NZ_INS = {};
const $ = s => document.querySelector(s);
const E = s => window.NZ.esc(s);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const num = v => { const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : 0; };
const Z = { sp: { tab: "plan", sel: null, m: "", s: "", g: "" }, kd: { tab: "cuisiner", sel: null }, pt: { tab: "verif", q: "" }, pl: { busy: false, msg: "", res: null, ideas: null, key: false } };
const link = (t, u) => u ? `<a class="link" href="${E(u)}" target="_blank" rel="noopener noreferrer">${E(t)}</a>` : E(t);
const tabs = (cur, list, act) => `<div class="chips" style="margin-bottom:18px">${list.map(t => `<button type="button" class="chip${cur === t[0] ? " on" : ""}" data-act="${act}" data-v="${t[0]}">${t[1]}</button>`).join("")}</div>`;
const macroLine = m => `<span class="tag">${m.kcal} kcal</span><span class="tag">P ${m.p} g</span><span class="tag">G ${m.g} g</span><span class="tag">L ${m.l} g</span>`;
const note = (title, html, cls) => `<div class="note ${cls || ""}" style="margin:14px 0"><div><div class="lab" style="margin-bottom:4px">${title}</div><p>${html}</p></div></div>`;

/* ═════════════ PARTAGE : liens, import, sauvegarde ═════════════ */
const b64u = u8 => { let s = ""; u8.forEach(c => s += String.fromCharCode(c)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64u = t => { const s = atob(t.replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(s, c => c.charCodeAt(0)); };
async function pack(obj) { const raw = new TextEncoder().encode(JSON.stringify(obj)); if (window.CompressionStream) { const cs = new Blob([raw]).stream().pipeThrough(new CompressionStream("gzip")); return "z" + b64u(new Uint8Array(await new Response(cs).arrayBuffer())); } return "p" + b64u(raw); }
async function unpack(t) { const k = t[0], u8 = unb64u(t.slice(1)); if (k === "z") { const ds = new Blob([u8]).stream().pipeThrough(new DecompressionStream("gzip")); return JSON.parse(await new Response(ds).text()); } return JSON.parse(new TextDecoder().decode(u8)); }
async function shareData(kind, data, title) {
  const p = await pack({ v: 1, k: kind, d: data, t: title || "" }), url = location.origin + location.pathname + "#import=" + p;
  if (url.length > 7000) window.NZ.toast("Ce contenu est volumineux : le lien sera long. Utilise la sauvegarde par fichier si besoin.");
  return shareUrl(url, title || "NOURRIR", "Je partage avec toi sur NOURRIR : " + (title || ""));
}
async function shareUrl(url, title, text) {
  try { if (navigator.share) { await navigator.share({ title, text, url }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(url); window.NZ.toast("Lien copié. Colle-le dans un message."); } catch (e) { window.prompt("Copie ce lien :", url); }
}
async function copyText(t) { try { await navigator.clipboard.writeText(t); window.NZ.toast("Copié."); } catch (e) { window.prompt("Copie ce texte :", t); } }
function modal(html) { const m = document.createElement("div"); m.id = "nzm"; m.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;padding:16px"; m.innerHTML = `<div class="card" style="max-width:520px;width:100%;max-height:85vh;overflow:auto;background:var(--panel);color:var(--ink)">${html}</div>`; document.body.appendChild(m); m.addEventListener("click", e => { if (e.target === m) m.remove(); }); return m; }
const cleanStr = (s, n) => String(s == null ? "" : s).slice(0, n || 200);
async function checkImport() {
  const h = location.hash; if (!h.startsWith("#import=")) return;
  const token = h.slice(8); history.replaceState(null, "", location.pathname + "#accueil");
  let o; try { o = await unpack(token); } catch (e) { return window.NZ.toast("Ce lien de partage est illisible."); }
  if (!o || o.v !== 1 || !o.k) return window.NZ.toast("Ce lien de partage n'est pas reconnu.");
  const S = window.NZ.S, kinds = { recipe: "une recette", placard: "une liste de placard", list: "une liste", quiz: "un défi de quiz", sport: "un plan sport" };
  if (!kinds[o.k]) return window.NZ.toast("Type de partage inconnu.");
  let body = "";
  if (o.k === "recipe") { const r = o.d || {}; body = `<h3>${E(cleanStr(r.n, 100))}</h3><p class="muted">${(r.i || []).length} ingrédients · ${E(cleanStr(r.po, 4))} portions</p><ol>${(r.e || []).slice(0, 20).map(x => `<li>${E(cleanStr(x, 300))}</li>`).join("")}</ol>`; }
  else if (o.k === "placard") body = `<p>${(o.d || []).slice(0, 80).map(x => `<span class="tag">${E(cleanStr(x, 60))}</span>`).join(" ")}</p>`;
  else if (o.k === "list") body = `<pre style="white-space:pre-wrap;font:inherit">${E(cleanStr(o.d && o.d.x, 4000))}</pre>`;
  else if (o.k === "quiz") body = `<p>Défi : <b>${E(cleanStr(o.d && o.d.n, 40))}</b>. Ton ami a eu <b>${E(clamp(+o.d.s || 0, 0, 99))} / ${E(clamp(+o.d.q || 0, 0, 99))}</b>. Fais mieux !</p>`;
  const m = modal(`<div class="lab">Partage reçu</div><h2 style="margin:6px 0 10px">${E(cleanStr(o.t, 100)) || "Un ami t'a partagé " + kinds[o.k]}</h2>${body}<p class="muted" style="font-size:13px">Rien n'est ajouté tant que tu n'as pas confirmé.</p><div class="row" style="gap:10px;margin-top:14px"><button class="btn acc" id="nzok">${o.k === "quiz" ? "Relever le défi" : "Ajouter à mon appli"}</button><button class="btn ghost" id="nzno">Ignorer</button></div>`);
  m.querySelector("#nzno").onclick = () => m.remove();
  m.querySelector("#nzok").onclick = () => {
    const ING = window.NZ.byId;
    if (o.k === "recipe") { const r = o.d, ok = (r.i || []).filter(a => Array.isArray(a) && ING[a[0]]).map(a => [String(a[0]), clamp(num(a[1]), 0, 100000)]); const id = "c" + Date.now().toString(36); S.custom.push({ id, n: cleanStr(r.n, 100), cat: cleanStr(r.cat, 30) || "Plat", po: clamp(+r.po || 4, 1, 50), pt: clamp(+r.pt || 0, 0, 1000), ct: clamp(+r.ct || 0, 0, 1000), i: ok, e: (r.e || []).slice(0, 30).map(x => cleanStr(x, 400)), sf: [], cs: cleanStr(r.cs, 300), custom: 1 }); window.NZ.save(); window.NZ.toast("Recette ajoutée : " + cleanStr(r.n, 60)); location.hash = "recette-" + id; }
    else if (o.k === "placard") { S.placard = S.placard || []; (o.d || []).slice(0, 80).forEach(x => { const n = cleanStr(x, 60).trim(); if (n && !S.placard.some(p => p.toLowerCase() === n.toLowerCase())) S.placard.push(n); }); window.NZ.save(); location.hash = "placard"; window.NZ.toast("Placard mis à jour."); }
    else if (o.k === "list") { S.notes.push({ t: cleanStr(o.t, 80) || "Liste reçue", x: cleanStr(o.d && o.d.x, 4000), k: "note", d: new Date().toISOString().slice(0, 10) }); window.NZ.save(); location.hash = "carnet"; window.NZ.toast("Ajouté au carnet."); }
    else if (o.k === "quiz") { window.NZ.F.dtab = "culture"; location.hash = "decouvrir"; }
    m.remove(); window.NZ.render();
  };
}
window.NZ_BOOT = () => { checkImport(); window.addEventListener("hashchange", checkImport); };

function shoppingText() {
  const S = window.NZ.S, byId = window.NZ.byId, tot = {};
  S.plan.forEach(p => { const r = window.NZ.recById(p.r); if (!r) return; const f = (p.portions || r.po) / (r.po || 1); r.i.forEach(([id, q]) => { tot[id] = (tot[id] || 0) + q * f; }); });
  const lines = Object.keys(tot).map(id => { const x = byId[id], q = tot[id]; if (!x) return null; const u = x.u === "kg" ? (q >= 1000 ? (q / 1000).toFixed(2).replace(".", ",") + " kg" : Math.round(q) + " g") : x.u === "L" ? (q >= 1000 ? (q / 1000).toFixed(2).replace(".", ",") + " L" : Math.round(q) + " mL") : Math.max(1, Math.round(q)) + " " + (x.pl || "pièce(s)"); return [x.n, u]; }).filter(Boolean).sort((a, b) => a[0].localeCompare(b[0], "fr"));
  return lines.length ? "Liste de courses NOURRIR\n" + lines.map(l => "☐ " + l[0] + " — " + l[1]).join("\n") : "";
}
V.partage = function () {
  const NZ = window.NZ, S = NZ.S, txt = shoppingText(), q = S.qzb || {}, pl = S.placard || [];
  return NZ.head("07", "Partager", "Partager & sauvegarder", "NOURRIR n'a pas de serveur : rien n'est envoyé nulle part tant que tu ne partages pas. Un lien de partage contient le contenu lui-même ; la personne qui l'ouvre choisit de l'ajouter ou non.") +
  `<div class="grid g2">
  <div class="card"><div class="lab">Ma liste de courses</div><p class="muted" style="font-size:14px">Calculée à partir des plats de ton budget de la semaine.</p>${txt ? `<pre style="white-space:pre-wrap;font:13px/1.5 var(--mono);max-height:220px;overflow:auto;margin:10px 0">${E(txt)}</pre><div class="row" style="gap:8px"><button class="btn acc" data-act="sh-copylist">Copier la liste</button><button class="btn ghost" data-act="sh-sharelist">Envoyer à un ami</button></div>` : `<p class="muted">Aucun plat dans le budget pour l'instant. Ajoute des recettes depuis la page Recettes.</p>`}</div>
  <div class="card"><div class="lab">Mon placard</div><p class="muted" style="font-size:14px">${pl.length ? pl.length + " produits" : "Ton placard est vide."}</p>${pl.length ? `<button class="btn acc" data-act="sh-placard">Partager mon placard</button>` : `<a class="btn ghost" href="#placard">Remplir mon placard</a>`}</div>
  <div class="card"><div class="lab">Mes recettes</div>${S.custom.length ? S.custom.map(r => `<div class="row" style="justify-content:space-between;gap:8px;margin:6px 0"><span>${E(r.n)}</span><button class="btn ghost sm" data-act="sh-recipe" data-r="${E(r.id)}">Partager</button></div>`).join("") : `<p class="muted">Aucune recette créée. Compose-en une dans « Archéologie expérimentale → Composer ».</p>`}</div>
  <div class="card"><div class="lab">Défi quiz</div>${Object.keys(q).length ? Object.keys(q).map(k => { const t = (window.QZ || []).find(x => x.id === k); return t ? `<div class="row" style="justify-content:space-between;gap:8px;margin:6px 0"><span>${t.e} ${E(t.n)} : ${q[k]}/${t.q.length}</span><button class="btn ghost sm" data-act="sh-quiz" data-k="${E(k)}">Défier</button></div>` : ""; }).join("") : `<p class="muted">Joue d'abord un quiz dans Découvrir → Quiz culture.</p>`}</div>
  <div class="card"><div class="lab">Une page de l'appli</div><p class="muted" style="font-size:14px">Envoie le lien de la page où tu es : recette, reconstitution, fiche sport ou enfants.</p><button class="btn ghost" data-act="sh-page">Partager la page actuelle</button></div>
  <div class="card"><div class="lab">Sauvegarde sur fichier</div><p class="muted" style="font-size:14px">Tes données (recettes créées, budget, carnet, placard, records) sont dans ce navigateur seulement. Enregistre-les dans un fichier pour changer de téléphone. Ta clé API n'y est jamais incluse.</p><div class="row" style="gap:8px"><button class="btn acc" data-act="sh-export">Télécharger</button><label class="btn ghost" style="cursor:pointer">Restaurer<input type="file" accept="application/json" data-in="sh-import" style="display:none"></label></div></div></div>
  <p class="muted" style="font-size:13px;margin-top:18px;max-width:70ch">Pour partager l'appli elle-même, envoie simplement son adresse. La synchronisation en direct entre amis (listes communes) demanderait un petit serveur : non inclus pour l'instant.</p>`;
};
A["sh-copylist"] = () => copyText(shoppingText());
A["sh-sharelist"] = () => shareData("list", { x: shoppingText() }, "Liste de courses");
A["sh-placard"] = () => shareData("placard", window.NZ.S.placard || [], "Mon placard");
A["sh-recipe"] = d => { const r = window.NZ.S.custom.find(x => x.id === d.r); if (r) shareData("recipe", { n: r.n, cat: r.cat, po: r.po, pt: r.pt, ct: r.ct, i: r.i, e: r.e, cs: r.cs }, r.n); };
A["sh-quiz"] = d => { const t = (window.QZ || []).find(x => x.id === d.k); if (t) shareData("quiz", { n: t.n, s: window.NZ.S.qzb[d.k], q: t.q.length }, "Défi : " + t.n); };
A["sh-page"] = () => shareUrl(location.href, document.title, "Regarde cette page sur NOURRIR");
A["sh-export"] = () => { const S = Object.assign({}, window.NZ.S); const b = new Blob([JSON.stringify({ nourrir: 1, date: new Date().toISOString(), data: S })], { type: "application/json" }), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "nourrir-sauvegarde-" + new Date().toISOString().slice(0, 10) + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
I["sh-import"] = (t, e, ch) => { if (!ch) return; const f = t.files && t.files[0]; if (!f) return; if (f.size > 5e6) return window.NZ.toast("Fichier trop volumineux."); const r = new FileReader(); r.onload = () => { let o; try { o = JSON.parse(r.result); } catch (x) { return window.NZ.toast("Fichier illisible."); } if (!o || o.nourrir !== 1 || typeof o.data !== "object") return window.NZ.toast("Ce n'est pas une sauvegarde NOURRIR."); const m = modal(`<h3>Restaurer cette sauvegarde ?</h3><p>Du ${E(cleanStr(o.date, 10))}. Tes données actuelles seront remplacées.</p><div class="row" style="gap:10px"><button class="btn acc" id="y">Restaurer</button><button class="btn ghost" id="n">Annuler</button></div>`); m.querySelector("#n").onclick = () => m.remove(); m.querySelector("#y").onclick = () => { try { localStorage.setItem("miseenplace.v1", JSON.stringify(o.data)); } catch (x) {} location.reload(); }; }; r.readAsText(f); };

/* ═════════════ SPORT ═════════════ */
const SP = () => { const S = window.NZ.S; S.sportp = Object.assign({ kg: 70, sport: "course", h: 1, tier: "modere", goal: "perf", adult: true, next: "long" }, S.sportp || {}); return S.sportp; };
const sportById = id => window.SPORT.sports.find(s => s.id === id) || window.SPORT.sports[0];
function spMacro(r) { return window.macro(r.i, r.po); }
function spPlan() {
  const P = SP(), kg = clamp(num(P.kg) || 70, 20, 200), h = clamp(num(P.h) || 1, 0.25, 12), T = window.SPORT, tier = T.tiers.find(x => x[0] === P.tier) || T.tiers[1], sp = sportById(P.sport);
  if (!P.adult) return note("Moins de 18 ans", "Chez l'enfant et l'adolescent, les besoins dépendent de la croissance et de l'âge : les chiffres d'adulte ne s'appliquent pas, et la caféine et les compléments sont à éviter. Demande l'avis du médecin du sport ou d'un diététicien. Pour la cuisine du quotidien, regarde la page <a class=\"link\" href=\"#enfants\">Enfants</a>.", "") + spPicks(P, sp);
  const carb = [Math.round(kg * tier[2]), Math.round(kg * tier[3])], plo = P.goal === "masse" ? 1.6 : 1.4, prot = [Math.round(kg * plo), Math.round(kg * 2)], dose = Math.round(clamp(kg * 0.25, 20, 40));
  let during = "";
  if (h < 1) during = "Moins d'1 h : l'eau suffit, pas besoin de glucides pendant l'effort (repère courant).";
  else if (h <= 2.5) during = `<b>30 à 60 g de glucides par heure</b> (≈ ${Math.round(30 * h)} à ${Math.round(60 * h)} g sur la séance) : boisson d'effort, barre, banane, compote. Source : Burke et al. 2011.`;
  else during = `<b>60 à 90 g de glucides par heure</b> au-delà de 2 h 30 (≈ ${Math.round(60 * h)} à ${Math.round(90 * h)} g sur la séance), en associant glucose et fructose ; à entraîner à l'avance pour que l'estomac suive. Source : Burke et al. 2011.`;
  const rec = P.next === "short" ? `Prochaine séance dans <b>moins de 4 h</b> : <b>≈ ${Math.round(kg * 1.2)} g de glucides par heure</b> (1,2 g/kg/h) pendant les premières heures, avec ${Math.round(kg * 0.2)} à ${Math.round(kg * 0.4)} g de protéines par heure si on choisit 0,8 g/kg/h de glucides. Source : ISSN 2017.` : `Prochaine séance dans plus de 4 h : pas de recette miracle, un <b>repas normal</b> avec des glucides et ${dose} g de protéines suffisent. La récupération se joue surtout sur la journée entière.`;
  const caf = `${Math.round(kg * 3)} à ${Math.round(kg * 6)} mg de caféine environ 60 min avant l'effort (≈ ${Math.round(kg * 3 / 80)} à ${Math.round(kg * 6 / 80)} expressos), efficace chez la plupart des adultes ; peut gêner le sommeil et le cœur. Source : ISSN 2021.`;
  return `<div class="grid g2">
  <div class="card"><div class="lab">Chaque jour · ${E(tier[1].split(":")[0])}</div><div class="big" style="font-size:30px;margin:6px 0">${carb[0]}–${carb[1]} g <small class="muted" style="font-size:13px">de glucides</small></div><p class="muted" style="font-size:13.5px">${tier[2]} à ${tier[3]} g/kg. Plus l'entraînement est long et intense, plus on monte.</p>
   <div class="big" style="font-size:30px;margin:10px 0 6px">${prot[0]}–${prot[1]} g <small class="muted" style="font-size:13px">de protéines</small></div><p class="muted" style="font-size:13.5px">${plo.toString().replace(".", ",")} à 2,0 g/kg, répartis en 3 à 5 prises de ≈ ${dose} g (0,25 g/kg), toutes les 3 à 4 h. Source : ISSN 2017.</p>
   <p class="muted" style="font-size:13.5px;margin-top:10px">Lipides : environ 20 à 35 % de l'énergie, le reste en complément.</p></div>
  <div class="card"><div class="lab">Autour de la séance (${E(sp.n)}, ${h} h)</div><ol style="padding-left:18px;line-height:1.55;font-size:14.5px;margin:8px 0">
   <li><b>2 à 4 h avant</b> : un repas riche en glucides, pauvre en fibres et en graisses (pâtes, riz, porridge, pain blanc). Pas d'aliment nouveau le jour d'une compétition.</li>
   <li><b>Pendant</b> : ${during}</li>
   <li><b>Après</b> : ${rec}</li></ol>
   <p class="muted" style="font-size:13.5px">Hydratation : se peser avant et après ; viser moins de 2 % de perte de poids. 1,2 à 1,5 L à boire pour 1 kg perdu (ACSM, volume cité de mémoire).</p></div>
  <div class="card"><div class="lab">Compléments</div><ul style="padding-left:18px;line-height:1.55;font-size:14.5px"><li><b>Caféine</b> : ${caf}</li><li><b>Créatine</b> : 3 à 5 g/jour de monohydrate, sûre chez l'adulte en bonne santé, utile surtout en musculation. Source : ISSN 2017.</li><li>Les autres compléments ont peu de preuves ; l'IOC en retient surtout caféine, créatine, nitrate et agents tampons. Source : IOC 2018.</li></ul></div></div>` + spPicks(P, sp);
}
function spPicks(P, sp) {
  const rs = window.SPORT.recipes, pick = w => rs.filter(r => r.w.includes(w) && (r.g.includes(P.goal) || P.goal === "entretien") && r.sp.includes(P.sport)).slice(0, 3);
  const cols = [["avant", "Avant l'effort"], ["pendant", "Pendant"], ["apres", "Après"], ["jour", "Au quotidien"]];
  return `<div class="sec"><h2>Recettes pour ce profil <small>${E(sp.n)} · ${E((window.SPORT.goals.find(g => g[0] === P.goal) || [])[1] || "")}</small></h2>${cols.map(c => { const l = pick(c[0]); return l.length ? `<h3 style="margin:16px 0 8px;font-size:16px">${c[1]}</h3><div class="grid gauto">${l.map(spCard).join("")}</div>` : ""; }).join("")}</div>`;
}
function spCard(r) { const m = spMacro(r); return `<button type="button" class="card rc" data-act="sp-open" data-r="${r.id}" style="text-align:left;cursor:pointer"><div class="row" style="gap:6px;flex-wrap:wrap">${r.w.map(w => `<span class="tag acc">${({ avant: "Avant", pendant: "Pendant", apres: "Après", jour: "Quotidien" })[w]}</span>`).join("")}<span class="tag">${r.t} min</span></div><h3 style="margin:8px 0">${E(r.n)}</h3><div class="row" style="gap:5px;flex-wrap:wrap">${macroLine(m)}</div></button>`; }
function spField(id, label, inner) { return `<div class="field"><label for="${id}">${label}</label>${inner}</div>`; }
V.sport = function () {
  const NZ = window.NZ, T = window.SPORT, z = Z.sp, P = SP();
  const head = NZ.head("08", "Sport", "Manger pour bouger", "Des repères chiffrés tirés de positions d'experts (ISSN, ACSM, IOC), adaptés à ton sport et à ton objectif, avec des recettes dont les macros sont estimées.");
  let body = "";
  if (z.sel) { const r = T.recipes.find(x => x.id === z.sel); if (r) { const m = spMacro(r);
    body = `<p><button type="button" class="link" style="background:none;border:0;cursor:pointer" data-act="sp-close">← Retour</button></p><h2 style="margin:6px 0 10px">${E(r.n)}</h2><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:12px"><span class="tag">${r.t} min</span><span class="tag">${r.po} portion${r.po > 1 ? "s" : ""}</span>${macroLine(m)}</div><p class="muted" style="font-size:13px">Macros par portion, estimées d'après des valeurs usuelles (± 10 %).</p>
    <div class="grid g2"><div class="card"><div class="lab">Ingrédients (pour ${r.po})</div><ul style="padding-left:18px;line-height:1.7">${r.i.map(x => `<li>${E(x[0])} : ${x[1] >= 1 ? Math.round(x[1] * 10) / 10 : x[1]} g</li>`).join("")}</ul></div><div class="card prose"><div class="lab">Préparation</div><ol>${r.e.map(x => `<li>${E(x)}</li>`).join("")}</ol>${r.tip ? `<p class="muted">${E(r.tip)}</p>` : ""}</div></div>
    <div class="row" style="gap:8px;margin-top:14px"><button class="btn ghost" data-act="sp-share" data-r="${r.id}">Partager cette recette</button></div>`; } }
  else if (z.tab === "plan") body = `<div class="card" style="margin-bottom:18px"><div class="grid g2" style="gap:12px">
    ${spField("sp-kg", "Poids (kg)", `<input class="in" id="sp-kg" data-in="sp-kg" inputmode="decimal" value="${E(P.kg)}">`)}
    ${spField("sp-sport", "Sport", `<select class="in" id="sp-sport" data-in="sp-sport">${T.sports.map(s => `<option value="${s.id}"${P.sport === s.id ? " selected" : ""}>${s.e} ${E(s.n)}</option>`).join("")}</select>`)}
    ${spField("sp-h", "Durée de la séance (heures)", `<input class="in" id="sp-h" data-in="sp-h" inputmode="decimal" value="${E(P.h)}">`)}
    ${spField("sp-tier", "Volume d'entraînement", `<select class="in" id="sp-tier" data-in="sp-tier">${T.tiers.map(s => `<option value="${s[0]}"${P.tier === s[0] ? " selected" : ""}>${E(s[1])}</option>`).join("")}</select>`)}
    ${spField("sp-goal", "Objectif", `<select class="in" id="sp-goal" data-in="sp-goal">${T.goals.map(s => `<option value="${s[0]}"${P.goal === s[0] ? " selected" : ""}>${E(s[1])}</option>`).join("")}</select>`)}
    ${spField("sp-next", "Prochaine séance", `<select class="in" id="sp-next" data-in="sp-next"><option value="long"${P.next === "long" ? " selected" : ""}>Dans plus de 4 h (ou demain)</option><option value="short"${P.next === "short" ? " selected" : ""}>Dans moins de 4 h</option></select>`)}
    ${spField("sp-adult", "Âge", `<select class="in" id="sp-adult" data-in="sp-adult"><option value="1"${P.adult ? " selected" : ""}>18 ans et plus</option><option value="0"${P.adult ? "" : " selected"}>Moins de 18 ans</option></select>`)}</div></div>
    <div id="spres">${spPlan()}</div>`;
  else if (z.tab === "recettes") { const l = T.recipes.filter(r => (!z.m || r.w.includes(z.m)) && (!z.s || r.sp.includes(z.s)) && (!z.g || r.g.includes(z.g)));
    body = `<div class="chips" style="margin-bottom:10px">${[["", "Tous"], ["avant", "Avant"], ["pendant", "Pendant"], ["apres", "Après"], ["jour", "Quotidien"]].map(c => `<button type="button" class="chip${z.m === c[0] ? " on" : ""}" data-act="sp-m" data-v="${c[0]}">${c[1]}</button>`).join("")}</div>
    <div class="bar"><select class="in" data-in="sp-fs"><option value="">Tous les sports</option>${T.sports.map(s => `<option value="${s.id}"${z.s === s.id ? " selected" : ""}>${s.e} ${E(s.n)}</option>`).join("")}</select><select class="in" data-in="sp-fg"><option value="">Tous les objectifs</option>${T.goals.map(s => `<option value="${s[0]}"${z.g === s[0] ? " selected" : ""}>${E(s[1])}</option>`).join("")}</select></div>
    <p class="muted mono" style="font-size:12px">${l.length} recette${l.length > 1 ? "s" : ""}</p><div class="grid gauto">${l.map(spCard).join("") || '<div class="empty">Aucune recette pour ce filtre.</div>'}</div>`; }
  else body = `<p class="muted" style="max-width:70ch">✓ = chiffre recoupé avec la source pendant la rédaction de cette page. ◌ = chiffre cité de mémoire d'après la source indiquée : à vérifier avant d'en faire une règle.</p><div class="grid gauto">${T.ref.map(r => `<div class="card"><div class="row" style="gap:6px"><span class="tag ${r.v ? "good" : "warn"}">${r.v ? "✓ recoupé" : "◌ à vérifier"}</span></div><p style="margin:8px 0">${E(r.t)}</p><p class="muted" style="font-size:12.5px;margin:0">${E(r.s)}</p></div>`).join("")}</div>
    <div class="sec"><h2>Liens</h2><ul style="line-height:1.9">${[["ISSN : protéines et exercice (2017)", "https://pubmed.ncbi.nlm.nih.gov/28642676/"], ["ISSN : nutrient timing (2017)", "https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0189-4"], ["ISSN : caféine et exercice (2021)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7777221"], ["ISSN : créatine (2017)", "https://pubmed.ncbi.nlm.nih.gov/28615996/"], ["Burke 2011 : glucides à l'entraînement et en compétition", "https://pubmed.ncbi.nlm.nih.gov/21660838/"], ["Position conjointe ACSM / Academy / Dietitians of Canada (2016)", "https://pubmed.ncbi.nlm.nih.gov/26917108/"], ["ACSM : exercice et hydratation (2007)", "https://pubmed.ncbi.nlm.nih.gov/17277604/"], ["IOC : compléments alimentaires (2018)", "https://pubmed.ncbi.nlm.nih.gov/29540367/"]].map(l => `<li>${link(l[0], l[1])}</li>`).join("")}</ul></div>`;
  return head + `<div class="note" style="margin-bottom:18px"><div><div class="lab" style="margin-bottom:4px">À savoir</div><p>Ces repères sont des moyennes pour adultes en bonne santé, pas un avis médical. En cas de maladie, de grossesse, de trouble du comportement alimentaire ou de pratique intensive, consulte un médecin du sport ou un diététicien du sport.</p></div></div>` + (z.sel ? "" : tabs(z.tab, [["plan", "🎯 Mon plan"], ["recettes", "🍽️ Recettes"], ["reperes", "📚 Repères & sources"]], "sp-tab")) + body;
};
A["sp-tab"] = d => { Z.sp.tab = d.v; Z.sp.sel = null; window.NZ.render(true); };
A["sp-open"] = d => { Z.sp.sel = d.r; window.NZ.render(); };
A["sp-close"] = () => { Z.sp.sel = null; window.NZ.render(true); };
A["sp-m"] = d => { Z.sp.m = d.v; window.NZ.render(true); };
A["sp-share"] = d => shareUrl(location.origin + location.pathname + "#sport", "NOURRIR · " + (window.SPORT.recipes.find(r => r.id === d.r) || {}).n, "Une recette sport sur NOURRIR");
const spIns = (t, e, ch) => { const P = SP(), k = t.dataset.in; if (k === "sp-kg") P.kg = num(t.value); else if (k === "sp-h") P.h = num(t.value); else if (k === "sp-sport") P.sport = t.value; else if (k === "sp-tier") P.tier = t.value; else if (k === "sp-goal") P.goal = t.value; else if (k === "sp-next") P.next = t.value; else if (k === "sp-adult") P.adult = t.value === "1"; window.NZ.save(); const r = $("#spres"); if (r) r.innerHTML = spPlan(); };
["sp-kg", "sp-h", "sp-sport", "sp-tier", "sp-goal", "sp-next", "sp-adult"].forEach(k => I[k] = spIns);
I["sp-fs"] = t => { Z.sp.s = t.value; window.NZ.render(true); };
I["sp-fg"] = t => { Z.sp.g = t.value; window.NZ.render(true); };

/* ═════════════ ENFANTS ═════════════ */
const KX = () => { const S = window.NZ.S; S.kidx = S.kidx || {}; return S.kidx; };
V.enfants = function () {
  const NZ = window.NZ, K = window.KIDS, z = Z.kd, kx = KX();
  const head = NZ.head("09", "Enfants", "Cuisiner avec eux, leur faire aimer de tout", "Des recettes où chaque âge a son rôle, un suivi des essais d'aliments fondé sur l'exposition répétée, et les règles de sécurité par âge.");
  let body = "";
  if (z.tab === "cuisiner") {
    if (z.sel) { const r = K.recipes.find(x => x.id === z.sel), m = window.macro(r.i, r.po);
      body = `<p><button type="button" class="link" style="background:none;border:0;cursor:pointer" data-act="kd-close">← Retour</button></p><h2 style="margin:6px 0 10px">${E(r.n)}</h2><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:12px"><span class="tag acc">Dès ${E(r.age)} ans</span><span class="tag">${r.t} min</span><span class="tag">${r.po} portions</span>${macroLine(m)}</div>
      <div class="grid g2"><div class="card"><div class="lab">Ingrédients</div><ul style="padding-left:18px;line-height:1.7">${r.i.map(x => `<li>${E(x[0])} : ${Math.round(x[1] * 10) / 10} g</li>`).join("")}</ul></div>
      <div class="card"><div class="lab">Qui fait quoi ?</div><ol style="padding-left:20px;line-height:1.7">${r.steps.map(s => `<li><span class="tag ${s[0] === "adulte" ? "warn" : s[0] === "enfant" ? "good" : "acc"}">${s[0] === "adulte" ? "Adulte" : s[0] === "enfant" ? "Enfant" : "Ensemble"}</span> ${E(s[1])}</li>`).join("")}</ol></div></div>
      ${r.tip ? note("Astuce", E(r.tip)) : ""}${note("Sécurité", "Plaques, four et couteaux pointus : toujours un adulte. Mains lavées avant de commencer. Ne pas manger de pâte crue (œufs, farine). Pour les moins de 4 ans, couper en long les aliments ronds ou durs.", "")}`;
    } else body = `<div class="grid gauto" style="margin-bottom:22px">${K.ages.map(a => `<div class="card"><div class="lab">${E(a[1])}</div><p style="margin:6px 0;font-size:14px">${E(a[2])}</p></div>`).join("")}</div><div class="grid gauto">${K.recipes.map(r => `<button type="button" class="card rc" data-act="kd-open" data-r="${r.id}" style="text-align:left;cursor:pointer"><div class="row" style="gap:6px"><span class="tag acc">Dès ${E(r.age)} ans</span><span class="tag">${r.t} min</span></div><h3 style="margin:8px 0 2px">${E(r.n)}</h3></button>`).join("")}</div>`;
  } else if (z.tab === "aimer") {
    let tried = 0, liked = 0, tot = 0; K.food.groups.forEach(g => g[1].forEach(f => { tot++; const o = kx[f]; if (o && o.n > 0) tried++; if (o && o.l) liked++; }));
    body = `<div class="card" style="margin-bottom:18px"><div class="row" style="gap:18px;flex-wrap:wrap"><div><div class="lab">Goûtés</div><div class="big" style="font-size:30px">${tried} / ${tot}</div></div><div><div class="lab">Aimés</div><div class="big" style="font-size:30px">${liked}</div></div></div>
    <p class="muted" style="font-size:14px;margin:10px 0 0">Les études sur le goût des jeunes enfants trouvent qu'un aliment est mieux accepté après environ <b>8 à 10 expositions</b> (une bouchée suffit), même s'il ne plaît pas du premier coup. Note ici chaque essai : l'objectif est d'arriver à ${K.food.n}, sans forcer.</p>
    <ul style="padding-left:18px;line-height:1.6;font-size:14px">${K.food.tips.map(t => `<li>${E(t)}</li>`).join("")}</ul>
    <p class="muted" style="font-size:12.5px">Sources : <a class="link" href="https://pubmed.ncbi.nlm.nih.gov/30982874/" target="_blank" rel="noopener noreferrer">revue sur l'exposition répétée chez les bébés (2019)</a>, <a class="link" href="https://pubmed.ncbi.nlm.nih.gov/29702128/" target="_blank" rel="noopener noreferrer">méta-analyse chez les 2-5 ans (2018)</a>. Pour les 2 à 6 ans, la découverte d'un légume ne garantit pas l'acceptation d'un autre.</p></div>` +
    K.food.groups.map(g => `<div class="sec"><h2>${E(g[0])}</h2><div class="grid gauto">${g[1].map(f => { const o = kx[f] || { n: 0, l: 0 }, dots = Array.from({ length: K.food.n }, (_, i) => `<i style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:3px;background:${i < o.n ? "var(--accent)" : "var(--line)"}"></i>`).join(""); return `<div class="card" style="gap:6px"><div class="row" style="justify-content:space-between"><b>${E(f)}</b>${o.l ? '<span class="tag good">aimé</span>' : o.n >= K.food.n ? '<span class="tag acc">10 essais</span>' : ""}</div><div>${dots}</div><div class="row" style="gap:6px"><button class="btn ghost sm" data-act="kd-try" data-f="${E(f)}">+1 essai</button><button class="btn ghost sm" data-act="kd-like" data-f="${E(f)}">${o.l ? "Moins aimé" : "Aimé ♥"}</button>${o.n ? `<button class="btn ghost sm" data-act="kd-undo" data-f="${E(f)}" aria-label="Annuler un essai">−</button>` : ""}</div></div>`; }).join("")}</div></div>`).join("");
  } else if (z.tab === "securite") body = `<p class="muted" style="max-width:70ch">✓ = règle recoupée avec la source pendant la rédaction. ◌ = principe général, à confirmer avec le pédiatre.</p>` + K.rules.map(r => `<div class="card" style="margin-bottom:12px"><div class="row" style="gap:8px"><span class="tag warn">${E(r.a)}</span><span class="tag ${r.v ? "good" : ""}">${r.v ? "✓ recoupé" : "◌"}</span></div><p style="margin:8px 0">${E(r.t)}</p><p class="muted" style="font-size:12.5px;margin:0">${E(r.s)}</p></div>`).join("");
  else body = `<ul style="line-height:2"><li>${link("Santé publique France : diversification alimentaire (sante.fr)", "https://www.sante.fr/node/19853251")}</li><li>${link("Vidal : recommandations nutritionnelles enfants", "https://www.vidal.fr/sante/nutrition/equilibre-alimentaire-enfant-adolescent/recommandations-nutritionnelles-enfants.html")}</li><li>${link("CDC : aliments à risque d'étouffement", "https://www.cdc.gov/nutrition/InfantandToddlerNutrition/foods-and-drinks/choking-hazards.html")}</li><li>${link("Exposition répétée chez les bébés (revue, 2019)", "https://pubmed.ncbi.nlm.nih.gov/30982874/")}</li><li>${link("Légumes chez les 2-5 ans (méta-analyse, 2018)", "https://pubmed.ncbi.nlm.nih.gov/29702128/")}</li></ul><p class="muted" style="max-width:70ch">Cuisiner avec les enfants : les revues d'interventions scolaires trouvent des effets faibles mais positifs sur l'attitude face aux légumes, surtout pour les programmes de plus de 6 heures. Les rôles par âge proposés ici sont des repères pratiques, pas des résultats d'étude.</p>`;
  return head + (z.sel ? "" : tabs(z.tab, [["cuisiner", "🧑‍🍳 Cuisiner ensemble"], ["aimer", "🥦 Faire aimer de tout"], ["securite", "🛡️ Sécurité par âge"], ["sources", "📚 Sources"]], "kd-tab")) + body;
};
A["kd-tab"] = d => { Z.kd.tab = d.v; Z.kd.sel = null; window.NZ.render(true); };
A["kd-open"] = d => { Z.kd.sel = d.r; window.NZ.render(); };
A["kd-close"] = () => { Z.kd.sel = null; window.NZ.render(true); };
A["kd-try"] = d => { const k = KX(); const o = k[d.f] = k[d.f] || { n: 0, l: 0 }; o.n = Math.min(30, o.n + 1); window.NZ.save(); window.NZ.render(true); };
A["kd-undo"] = d => { const o = KX()[d.f]; if (o && o.n > 0) o.n--; window.NZ.save(); window.NZ.render(true); };
A["kd-like"] = d => { const k = KX(); const o = k[d.f] = k[d.f] || { n: 0, l: 0 }; o.l = o.l ? 0 : 1; window.NZ.save(); window.NZ.render(true); };

/* ═════════════ CHIENS & CHATS ═════════════ */
const PT = () => window.PETS;
const stBadge = (k) => { const s = PT().st[k]; return `<span class="tag ${s[1]}">${s[0]}</span>`; };
function ptRow(f) { return `<div class="card" style="gap:6px"><b>${E(f.n)}</b><div class="row" style="gap:8px;flex-wrap:wrap"><span>🐕 ${stBadge(f.c)}</span><span>🐈 ${stBadge(f.h)}</span></div><p style="margin:2px 0;font-size:14px">${E(f.w)}</p><p class="muted" style="font-size:12px;margin:0">Source : ${f.s === "general" ? E(PT().src.general[0]) : link(PT().src[f.s][0], PT().src[f.s][1])}</p></div>`; }
function ptSearch() {
  const q = Z.pt.q || "", P = window.NSearch.prep(q); if (!P.length) return '<p class="muted">Tape un aliment : chocolat, raisin, oignon, avocat…</p>';
  const res = PT().foods.map(f => [f, window.NSearch.score(P, window.NSearch.N(f.n + " " + f.a.join(" ")), window.NSearch.N(f.n))]).filter(a => a[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 8).map(a => a[0]);
  return res.length ? `<div class="grid gauto">${res.map(ptRow).join("")}</div>` : note("Pas dans la liste", "Cet aliment n'est pas dans la liste de NOURRIR. <b>L'absence n'est pas une preuve d'innocuité</b> : demande à ton vétérinaire, ou consulte la liste complète de l'ASPCA.", "");
}
V.animaux = function () {
  const z = Z.pt, P = PT(), NZ = window.NZ;
  const head = NZ.head("10", "Chiens & chats", "Ce qu'ils peuvent manger, et ce qui les met en danger", "Un vérificateur d'aliments toxiques pour les chiens et les chats, et des repères d'urgence. Pour les chats : friandises et compléments cuits, jamais de ration complète maison (onglet Recettes).");
  let body = "";
  if (z.tab === "verif") body = `<div class="bar"><input class="in" id="ptq" data-in="pt-q" type="search" placeholder="Chocolat, raisin, oignon, avocat, lys…" value="${E(z.q)}" aria-label="Chercher un aliment"></div><div id="ptres">${ptSearch()}</div>`;
  else if (z.tab === "liste") body = ["t", "d"].map(k => { const l = P.foods.filter(f => f.c === k || f.h === k); return `<div class="sec"><h2>${P.st[k][0]} <small>${l.length}</small></h2><div class="grid gauto">${l.map(ptRow).join("")}</div></div>`; }).join("");
  else if (z.tab === "quoi") body = `<p class="muted" style="max-width:70ch">En petite quantité, nature, cuit, sans sel ni sauce. Les friandises ne devraient pas dépasser environ 10 % de la ration (repère courant).</p><div class="grid gauto">${P.foods.filter(f => f.c === "m" || f.h === "m").filter(f => f.c !== "t" && f.h !== "t").map(ptRow).join("")}</div>`;
  else if (z.tab === "recettes") body = `<div class="note" style="margin-bottom:16px"><div><div class="lab" style="margin-bottom:6px">Chats : friandises et compléments, pas de ration complète</div><ul style="padding-left:20px;line-height:1.6;margin:0">${P.recipesNote.map(x => `<li>${E(x)}</li>`).join("")}</ul></div></div><div class="grid gauto">${P.recipes.map(r => `<div class="card" style="gap:6px"><div class="row" style="gap:6px"><span class="tag acc">${E(r.k)}</span></div><h3 style="margin:6px 0 2px">${E(r.n)}</h3><p class="muted" style="margin:0;font-size:13.5px">${E(r.po)}</p><p style="margin:6px 0 2px;font-size:14px"><b>Ingrédients :</b> ${r.i.map(E).join(", ")}</p><ol style="padding-left:18px;font-size:14px;margin:4px 0">${r.e.map(x => `<li>${E(x)}</li>`).join("")}</ol><p class="muted" style="font-size:13px;margin:4px 0 0">${E(r.t)}</p></div>`).join("")}</div><div class="sec"><h2>À ne pas faire</h2><ul style="line-height:1.7">${P.recipesNo.map(x => `<li>${E(x)}</li>`).join("")}</ul><h2 style="margin-top:20px">Sources</h2><ul style="line-height:1.8">${P.recipesSrc.map(l => `<li>${link(l[0], l[1])}</li>`).join("")}</ul></div>`;
  else if (z.tab === "urgence") body = `<div class="note" style="margin-bottom:16px"><div><div class="lab" style="margin-bottom:6px">Si ton animal a mangé quelque chose de dangereux</div><ol style="padding-left:20px;line-height:1.7;margin:0">${P.urgence.map(x => `<li>${E(x)}</li>`).join("")}</ol></div></div><p class="muted">${E(P.usa)}</p>`;
  else body = `<ul style="line-height:1.7;max-width:75ch">${P.base.map(x => `<li style="margin-bottom:8px">${E(x)}</li>`).join("")}</ul><p>${link("FEDIAF : lignes directrices nutritionnelles", "https://europeanpetfood.org/nutritional-guidelines")}</p>`;
  return head + `<div class="note" style="margin-bottom:18px"><div><div class="lab" style="margin-bottom:4px">Pas un avis vétérinaire</div><p>Ces informations ne remplacent pas ton vétérinaire. En cas de doute ou de symptôme, appelle-le tout de suite. Les chats et les chiens ne réagissent pas de la même façon : chaque ligne indique les deux.</p></div></div>` + tabs(z.tab, [["verif", "🔍 Vérifier un aliment"], ["liste", "⚠️ Liste à éviter"], ["quoi", "✅ Ce qu'ils peuvent manger"], ["recettes", "🐈 Recettes pour chats"], ["urgence", "🚑 Urgence"], ["base", "📋 Alimentation de base"]], "pt-tab") + body;
};
A["pt-tab"] = d => { Z.pt.tab = d.v; window.NZ.render(true); };
I["pt-q"] = t => { Z.pt.q = t.value; const r = $("#ptres"); if (r) r.innerHTML = ptSearch(); };

/* ═════════════ MON PLACARD : photos → produits → repas ═════════════ */
const KEYN = "nourrir.apikey", MODEL = "claude-haiku-5-5";
const getKey = () => { try { return localStorage.getItem(KEYN) || ""; } catch (e) { return ""; } };
async function shrink(file) { const bmp = await createImageBitmap(file); const s = Math.min(1, 1280 / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas"); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s); c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.82).split(",")[1]; }
async function askClaude(content, max) {
  const key = getKey(); if (!key) throw new Error("Ajoute d'abord ta clé API (rubrique « Clé API »).");
  let r; try { r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" }, body: JSON.stringify({ model: MODEL, max_tokens: max || 1500, messages: [{ role: "user", content }] }) }); } catch (e) { throw new Error("Pas de connexion à l'API (réseau ou bloqueur de publicité ?)."); }
  if (!r.ok) { let m = ""; try { m = (await r.json()).error.message; } catch (e) {} throw new Error(r.status === 401 ? "Clé API refusée (401). Vérifie-la." : r.status === 429 ? "Trop de requêtes (429). Réessaie dans un instant." : "Erreur API " + r.status + (m ? " : " + m : "")); }
  const j = await r.json(); return (j.content || []).map(c => c.text || "").join("");
}
function parseJSON(t) { const a = t.indexOf("{"), b = t.lastIndexOf("}"); if (a < 0 || b < a) throw new Error("Réponse illisible."); return JSON.parse(t.slice(a, b + 1)); }
const PROMPT_SCAN = "Tu analyses la photo d'un placard, d'un frigo ou d'un plan de travail. Liste uniquement les aliments et produits alimentaires que tu vois réellement. Réponds par un seul objet JSON, sans texte autour : {\"produits\":[{\"nom\":\"nom français générique et court, par exemple pâtes, lait, tomates concassées en boîte\",\"quantite\":\"approximative si visible, sinon vide\",\"confiance\":0.0 à 1.0}]}. N'invente rien : si une étiquette est illisible, mets un nom générique et une confiance basse. Ignore les produits ménagers, les médicaments et les personnes.";
const PL = () => { const S = window.NZ.S; S.placard = S.placard || []; return S.placard; };
function matchIng(name) { const NS = window.NSearch, P = NS.prep(name); let best = null, bs = 0; window.NZ.fridgeList().forEach(x => { const sc = NS.score(P, NS.N(x.n), NS.N(x.n)); if (sc > bs) { bs = sc; best = x; } }); return bs >= 4 ? best : null; }
V.placard = function () {
  const NZ = window.NZ, z = Z.pl, pl = PL(), hasKey = !!getKey();
  const matched = pl.map(n => ({ n, m: matchIng(n) }));
  return NZ.head("11", "Mon placard", "Photographie ton placard, NOURRIR propose des repas", "Une photo, une liste de produits détectés que tu corriges, puis des recettes avec ce que tu as. Tu peux aussi remplir ta liste à la main, sans clé ni photo.") +
  `<div class="grid g2"><div class="card"><div class="lab">1. Photos</div>${hasKey ? `<p class="muted" style="font-size:14px">Prends une ou plusieurs photos (étagères, frigo, plan de travail). Chaque photo est réduite puis envoyée à l'API Claude avec <b>ta</b> clé. NOURRIR ne la stocke pas.</p><label class="btn acc" style="cursor:pointer;display:inline-block">📷 Ajouter des photos<input type="file" accept="image/*" multiple data-in="pl-photo" style="display:none"></label>${z.busy ? `<p class="muted">Analyse en cours…</p>` : ""}${z.msg ? `<p style="color:var(--warn)">${E(z.msg)}</p>` : ""}` : `<p class="muted" style="font-size:14px">La détection par photo demande une <b>clé API Anthropic personnelle</b>, car NOURRIR n'a pas de serveur. Sans clé, utilise l'ajout manuel ci-contre.</p>`}
   <details style="margin-top:12px"><summary class="link" style="cursor:pointer">Clé API (${hasKey ? "enregistrée" : "non configurée"})</summary><p class="muted" style="font-size:13px">Crée une clé sur console.anthropic.com, limite son budget, et colle-la ici. Elle reste dans ce navigateur (jamais dans les sauvegardes ni les partages). Ne la mets pas sur un téléphone partagé. Les photos de placards ne doivent contenir ni visages ni documents. Coût : quelques centimes par photo, à vérifier sur ta console.</p><div class="row" style="gap:8px"><input class="in" type="password" autocomplete="off" placeholder="sk-ant-…" data-in="pl-key" style="flex:1"><button class="btn ghost sm" data-act="pl-keysave">Enregistrer</button>${hasKey ? `<button class="btn ghost sm" data-act="pl-keydel">Supprimer</button>` : ""}</div></details></div>
  <div class="card"><div class="lab">2. Ajouter à la main</div><div class="row" style="gap:8px"><input class="in" list="pl-dl" data-in="pl-add" placeholder="Pâtes, lait, tomates en boîte…" style="flex:1" id="pladd"><button class="btn ghost sm" data-act="pl-addbtn">Ajouter</button></div><datalist id="pl-dl">${NZ.CAT ? NZ.CAT.items.map(x => `<option value="${E(x.n)}">`).join("") : ""}</datalist></div></div>
  ${z.res ? `<div class="sec"><h2>Détecté <small>à vérifier</small></h2><div class="card"><p class="muted" style="font-size:14px">Décoche ce qui est faux avant d'ajouter. La détection peut se tromper, surtout sur les étiquettes lointaines ou les produits en vrac.</p><div class="chips">${z.res.map((p, i) => `<label class="chip${p.on ? " on" : ""}" style="cursor:pointer"><input type="checkbox" data-in="pl-chk" data-i="${i}" ${p.on ? "checked" : ""} style="margin-right:6px">${E(p.nom)}${p.quantite ? " · " + E(p.quantite) : ""}${p.confiance < 0.5 ? " ?" : ""}</label>`).join("")}</div><div class="row" style="gap:8px;margin-top:12px"><button class="btn acc" data-act="pl-accept">Ajouter les produits cochés à mon placard</button><button class="btn ghost" data-act="pl-discard">Ignorer</button></div></div></div>` : ""}
  <div class="sec"><h2>Mon placard <small>${pl.length}</small></h2>${pl.length ? `<div class="chips">${matched.map(o => `<button type="button" class="chip on" data-act="pl-del" data-n="${E(o.n)}" title="${o.m ? "Reconnu : " + E(o.m.n) : "Non relié à une recette"}">${E(o.n)} ${o.m ? "✓" : ""} ×</button>`).join("")}</div><p class="muted" style="font-size:13px">✓ = relié à un ingrédient des recettes. Les autres produits restent dans ta liste et dans les idées de repas par IA.</p>
   <div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn acc" data-act="pl-recipes">Voir les recettes possibles</button><button class="btn ghost" data-act="pl-ideas" ${hasKey ? "" : "disabled"}>Idées de repas par IA</button><button class="btn ghost" data-act="pl-clear">Vider</button></div>` : `<div class="empty">Ton placard est vide.</div>`}</div>
  ${z.ideas ? `<div class="sec"><h2>Idées de repas <small>générées par IA</small></h2><div class="grid gauto">${z.ideas.map(r => `<div class="card"><h3 style="margin:0 0 6px">${E(r.nom)}</h3><p class="muted" style="font-size:13px;margin:0 0 8px">${E(r.duree_min || "")} ${r.duree_min ? "min" : ""}</p><p style="font-size:14px;margin:4px 0"><b>Avec ton placard :</b> ${(r.du_placard || []).map(E).join(", ")}</p>${(r.a_acheter || []).length ? `<p style="font-size:14px;margin:4px 0"><b>À acheter :</b> ${(r.a_acheter || []).map(E).join(", ")}</p>` : ""}<ol style="padding-left:18px;font-size:14px">${(r.etapes || []).map(x => `<li>${E(x)}</li>`).join("")}</ol></div>`).join("")}</div><p class="muted" style="font-size:13px">Idées générées par IA : contrôle les cuissons, les allergènes et la fraîcheur des produits.</p></div>` : ""}`;
};
A["pl-keysave"] = () => { const i = document.querySelector('[data-in="pl-key"]'); const v = i && i.value.trim(); if (!v || !/^sk-ant-/.test(v)) return window.NZ.toast("Une clé Anthropic commence par sk-ant-."); try { localStorage.setItem(KEYN, v); } catch (e) {} window.NZ.toast("Clé enregistrée."); window.NZ.render(true); };
A["pl-keydel"] = () => { try { localStorage.removeItem(KEYN); } catch (e) {} window.NZ.render(true); };
A["pl-addbtn"] = () => { const i = $("#pladd"); const n = i && i.value.trim(); if (!n) return; if (!PL().some(p => p.toLowerCase() === n.toLowerCase())) PL().push(n.slice(0, 60)); window.NZ.save(); window.NZ.render(true); };
I["pl-add"] = (t, e, ch) => { if (ch && t.value.trim() && e.type === "change") { const n = t.value.trim().slice(0, 60); if (!PL().some(p => p.toLowerCase() === n.toLowerCase())) PL().push(n); window.NZ.save(); window.NZ.render(true); } };
A["pl-del"] = d => { const l = PL(), i = l.indexOf(d.n); if (i >= 0) l.splice(i, 1); window.NZ.save(); window.NZ.render(true); };
A["pl-clear"] = () => { window.NZ.S.placard = []; window.NZ.save(); window.NZ.render(true); };
A["pl-discard"] = () => { Z.pl.res = null; window.NZ.render(true); };
I["pl-chk"] = t => { const p = Z.pl.res && Z.pl.res[+t.dataset.i]; if (p) { p.on = t.checked; t.closest("label").classList.toggle("on", t.checked); } };
A["pl-accept"] = () => { (Z.pl.res || []).filter(p => p.on).forEach(p => { const n = String(p.nom).slice(0, 60); if (!PL().some(x => x.toLowerCase() === n.toLowerCase())) PL().push(n); }); Z.pl.res = null; window.NZ.save(); window.NZ.render(true); };
A["pl-recipes"] = () => { const F = window.NZ.F; F.fridge = F.fridge || new Set(); let n = 0; PL().forEach(name => { const m = matchIng(name); if (m) { F.fridge.add(m.id); n++; } }); F.dtab = "frigo"; location.hash = "decouvrir"; window.NZ.toast(n ? n + " produits reliés aux recettes." : "Aucun produit relié : ajoute-les dans « Mon frigo »."); window.NZ.render(); };
I["pl-photo"] = async (t, e, ch) => {
  if (!ch) return; const files = [...(t.files || [])].slice(0, 6); if (!files.length) return;
  Z.pl.busy = true; Z.pl.msg = ""; window.NZ.render(true); const found = new Map();
  try { for (const f of files) { const data = await shrink(f), txt = await askClaude([{ type: "image", source: { type: "base64", media_type: "image/jpeg", data } }, { type: "text", text: PROMPT_SCAN }], 1500), o = parseJSON(txt); (o.produits || []).slice(0, 60).forEach(p => { const nom = String(p.nom || "").trim().slice(0, 60); if (!nom) return; const k = nom.toLowerCase(); if (!found.has(k)) found.set(k, { nom, quantite: String(p.quantite || "").slice(0, 30), confiance: clamp(+p.confiance || 0.5, 0, 1), on: (+p.confiance || 0.5) >= 0.4 }); }); } Z.pl.res = [...found.values()]; if (!Z.pl.res.length) Z.pl.msg = "Aucun produit reconnu sur ces photos."; }
  catch (err) { Z.pl.msg = err.message || "Échec de l'analyse."; }
  Z.pl.busy = false; window.NZ.render(true);
};
I["pl-key"] = () => {};
A["pl-ideas"] = async () => {
  const list = PL(); if (!list.length) return; Z.pl.busy = true; Z.pl.msg = ""; window.NZ.render(true);
  try { const txt = await askClaude([{ type: "text", text: "Voici les produits dont je dispose : " + list.join(", ") + ". On suppose que j'ai sel, poivre, huile et eau. Propose 3 repas réalisables en utilisant surtout ces produits. Réponds par un seul objet JSON sans texte autour : {\"repas\":[{\"nom\":\"\",\"duree_min\":0,\"du_placard\":[],\"a_acheter\":[],\"etapes\":[\"3 à 6 étapes courtes\"]}]}. Cuissons sûres (volaille et viande hachée à cœur), en français." }], 2000); const o = parseJSON(txt); Z.pl.ideas = (o.repas || []).slice(0, 3); }
  catch (err) { Z.pl.msg = err.message || "Échec."; }
  Z.pl.busy = false; window.NZ.render(true);
};

/* ═════════════ CUISSON : choix d'appareils (sans photo) ═════════════ */
const APPS = () => window.APPAREILS || [], appById = id => APPS().find(a => a[0] === id);
const tools = () => { const S = window.NZ.S; S.tools = S.tools || []; return S.tools; };
const hasTool = id => tools().some(t => t.app === id);
function appCard(a, own) {
  const modes = (window.APP_MODES || {})[a[0]] || [];
  return `<div class="card" style="gap:8px"><div class="row" style="justify-content:space-between;gap:8px;align-items:flex-start"><div><span class="tag acc">${E((window.APP_CATS.find(c => c[0] === a[2]) || [])[1] || "")}</span><h3 style="margin:8px 0 2px;font-size:18px">${E(a[1])}</h3></div>${own ? `<button class="btn ghost sm" data-act="app-del" data-a="${E(a[0])}">Retirer</button>` : `<button class="btn acc sm" data-act="app-add" data-a="${E(a[0])}">Ajouter</button>`}</div>
  <p style="margin:0;font-size:14px"><b>Réglages :</b> ${E(a[3])}</p><p style="margin:0;font-size:14px"><b>Usage :</b> ${E(a[4])}</p>
  ${modes.length ? `<div class="tw"><table class="t"><thead><tr><th>Mode</th><th>Repère</th><th>Usage</th><th class="r">Temp.</th></tr></thead><tbody>${modes.map(m => `<tr><td><b>${E(m[0])}</b></td><td class="muted">${E(m[1])}</td><td>${E(m[2])}</td><td class="r mono">${m[3] != null ? E(m[3]) + " °C" : ""}</td></tr>`).join("")}</tbody></table></div>` : ""}
  <ul style="margin:0;padding-left:18px;font-size:14px">${a[5].map(x => `<li>${E(x)}</li>`).join("")}</ul>
  <div class="note" style="margin-top:6px"><div><div class="lab" style="margin-bottom:3px">Sécurité</div><p style="margin:0;font-size:13.5px">${E(a[6])}</p></div></div></div>`;
}
V.cuisson = function () {
  const NZ = window.NZ, z = Z.ap || (Z.ap = { cat: "", q: "" }), mine = tools(), own = mine.filter(t => t.app && appById(t.app)).map(t => appById(t.app)), legacy = mine.filter(t => !t.app);
  const P = window.NSearch.prep(z.q || ""), list = APPS().filter(a => (!z.cat || a[2] === z.cat) && (!P.length || window.NSearch.score(P, window.NSearch.N(a[1] + " " + a[4]), window.NSearch.N(a[1])) > 0));
  return NZ.head("05", "Cuisson", "Mes appareils de cuisson", "Choisis ceux que tu possèdes dans la liste : four, plaques, airfryer, cocotte, barbecue, micro-ondes, robots… Sur chaque recette, tu retrouves leurs réglages courants. Pas de photo à envoyer.") +
  `<div class="sec"><h2>Mes appareils <small>${own.length + legacy.length}</small></h2>${own.length || legacy.length ? `<div class="grid gauto">${own.map(a => appCard(a, true)).join("")}${legacy.map(t => `<div class="card"><span class="tag">Ancien enregistrement</span><h3>${E(t.nom)}</h3><p>${E(t.resume || "")}</p><button class="btn ghost sm" data-act="tdel" data-id="${E(t.id)}">Supprimer</button></div>`).join("")}</div>` : `<div class="empty">Aucun appareil choisi. Ajoute-les dans la liste ci-dessous.</div>`}</div>
  <div class="sec"><h2>Tous les appareils <small>${APPS().length}</small></h2><div class="bar"><input class="in" type="search" data-in="app-q" id="appq" placeholder="Chercher : airfryer, plancha, vapeur…" value="${E(z.q)}" aria-label="Chercher un appareil"></div>
  <div class="chips" style="margin-bottom:14px"><button type="button" class="chip${z.cat ? "" : " on"}" data-act="app-cat" data-v="">Tous</button>${window.APP_CATS.map(c => `<button type="button" class="chip${z.cat === c[0] ? " on" : ""}" data-act="app-cat" data-v="${c[0]}">${E(c[1])}</button>`).join("")}</div>
  <div class="grid gauto" id="applist">${list.filter(a => !hasTool(a[0])).map(a => appCard(a, false)).join("") || '<div class="empty">Rien trouvé.</div>'}</div></div>
  <p class="muted" style="font-size:13px;margin-top:20px;max-width:75ch">Ces repères sont généraux, pas ceux d'un modèle précis. Ils ne remplacent pas la notice, surtout pour le gaz, le four et l'autocuiseur. Il manque un appareil ? Dis-le-moi et je l'ajoute.</p>`;
};
A["app-add"] = d => { if (!hasTool(d.a)) { const a = appById(d.a); tools().unshift({ id: "t" + Date.now(), nom: a[1], app: d.a, type: a[2], modes: [], conseils: [], incert: [], resume: "", d: new Date().toISOString().slice(0, 10) }); window.NZ.save(); } window.NZ.render(true); };
A["app-del"] = d => { window.NZ.S.tools = tools().filter(t => t.app !== d.a); window.NZ.save(); window.NZ.render(true); };
A["app-cat"] = d => { (Z.ap || (Z.ap = {})).cat = d.v; window.NZ.render(true); };
I["app-q"] = t => { (Z.ap || (Z.ap = {})).q = t.value; window.NZ.render(true); const i = $("#appq"); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };
window.NZ_ADVICE = function (r) {
  const own = tools().filter(t => t.app && appById(t.app));
  if (!own.length) return `<div class="card" style="margin-bottom:22px"><div class="row"><div style="flex:1;min-width:200px"><div class="lab" style="margin-bottom:4px">Réglage de cuisson</div><p class="muted" style="font-size:13.5px">Choisis tes appareils pour voir leurs réglages courants ici.</p></div><a class="btn ghost sm" href="#cuisson">Choisir mes appareils</a></div></div>`;
  const F = window.NZ.F, sel = (own.find(t => t.id === F.tsel) || own[0]), a = appById(sel.app), modes = (window.APP_MODES || {})[a[0]] || [];
  return `<div class="card" style="margin-bottom:22px"><div class="lab" style="margin-bottom:8px">Réglage de cuisson</div><select class="in" data-in="tsel" aria-label="Appareil" style="max-width:340px">${own.map(t => `<option value="${E(t.id)}"${t.id === sel.id ? " selected" : ""}>${E(t.nom)}</option>`).join("")}</select>
  <p style="margin:10px 0 4px;font-size:14.5px"><b>Réglages courants :</b> ${E(a[3])}</p>
  ${modes.length ? `<ul style="margin:6px 0;padding-left:18px;font-size:14px">${modes.map(m => `<li><b>${E(m[0])}</b>${m[3] != null ? " ≈ " + E(m[3]) + " °C" : ""} : ${E(m[2])}</li>`).join("")}</ul>` : ""}
  <ul style="margin:6px 0;padding-left:18px;font-size:14px">${a[5].map(x => `<li>${E(x)}</li>`).join("")}</ul>
  <p class="muted" style="font-size:12.5px;margin:6px 0 0">Sécurité : ${E(a[6])} Repères généraux : suis d'abord les températures et durées de la recette, puis la notice de ton appareil.</p></div>`;
};
})();
