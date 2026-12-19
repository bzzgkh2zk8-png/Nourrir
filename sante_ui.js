/* NOURRIR — page Santé. Chargé après features.js et avant app.js ; utilise window.NZ et window.SANTE. */
(function () {
const V = window.NZ_VIEWS = window.NZ_VIEWS || {}, A = window.NZ_ACTS = window.NZ_ACTS || {}, I = window.NZ_INS = window.NZ_INS || {};
const E = s => window.NZ.esc(s);
const SA = () => window.SANTE;
const Z = { tab: "besoins", open: false, q: "",  m: new Date().getMonth(), fam: null };
const GROUPS = [["", "Tout"], ["carence", "Carences et apports"], ["sante", "Santé au quotidien"], ["chronique", "Maladies et troubles chroniques"], ["vie", "Étapes de vie"], ["event", "Situations et événements"]];
const strip = t => String(t).replace(/\(.*?\)/g, "").trim();
const N = t => window.NZ.norm(String(t));
const link = (t, u) => u ? `<a class="link" href="${E(u)}" target="_blank" rel="noopener noreferrer">${E(t)}</a>` : E(t);
const note = (title, html, cls) => `<div class="note ${cls || ""}" style="margin:14px 0"><div><div class="lab" style="margin-bottom:4px">${title}</div><p>${html}</p></div></div>`;
const evTag = k => { const e = SA().ev[k]; return e ? `<span class="tag ${k === "forte" ? "good" : k === "limitée" ? "warn" : ""}" title="${E(e[1])}">${E(e[0])}</span>` : ""; };
const NOGOOD_PREG = ["saumon fume", "jambon cru", "saucisson", "chorizo", "rillette", "roquefort", "camembert", "brie", "tartare", "carpaccio", "sushi", "surimi", "lardon", "pate de campagne", "foie gras", "huitre", "mayonnaise"];

/* plats qui contiennent le plus d'aliments d'une liste de mots-clés */
function plats(kw, n, bad) {
  const NZ = window.NZ, K = kw.map(k => N(strip(k))).filter(Boolean), B = (bad || []).map(N), BR = B.map(x => new RegExp("(^|[^a-z0-9])" + x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(s|x)?([^a-z0-9]|$)")), by = NZ.byId || {};
  const out = [];
  NZ.allRec().forEach(r => {
    if (!r.i || !r.i.length) return;
    const names = r.i.map(x => N((by[x[0]] && by[x[0]].n) || x[0])); names.push(N(r.n));
    if (BR.length && names.some(nm => BR.some(re => re.test(nm)))) return;
    let sc = 0; K.forEach(k => { if (names.some(nm => nm.includes(k))) sc++; });
    if (sc >= 1) out.push([r, sc]);
  });
  out.sort((a, b) => b[1] - a[1] || (a[0].pt || 0) + (a[0].ct || 0) - (b[0].pt || 0) - (b[0].ct || 0));
  const good = out.filter(x => x[1] >= 2); /* d'abord les plats qui cumulent plusieurs aliments, puis ceux qui en ont un seul */
  return (good.length >= 3 ? good : out).slice(0, n).map(x => x[0]);
}
const platBlock = (kw, n, bad, intro) => { const l = plats(kw, n || 9, bad); return l.length ? `<div class="sec"><h2>Plats qui aident <small>${l.length}</small></h2><p class="muted" style="margin:0 0 12px;max-width:70ch">${E(intro || "Recettes du catalogue qui contiennent plusieurs des aliments cités ci-dessus.")}</p><div class="grid gauto">${l.map(window.NZ.recCard).join("")}</div></div>` : `<div class="empty">Aucune recette du catalogue ne combine assez de ces aliments. Essaie « J'ai ça chez moi » avec quelques-uns d'entre eux.</div>`; };

const prof = () => { const S = window.NZ.S; if (!Array.isArray(S.sante)) S.sante = []; return S.sante; };
const needBy = id => SA().needs.find(n => n.id === id);
const PREG = ["grossesse", "preconception", "allaitement"];
const badOf = x => x.bad || (PREG.includes(x.id) ? NOGOOD_PREG : null);
const QUICK = ["fer", "vitd", "calcium", "magnesium", "omega3", "tension", "cholesterol", "sommeil"];

/* liste déroulante : une seule ligne par fiche, titres de groupe minuscules */
function listRows() {
  const q = N(Z.q), sel = prof(), l = SA().needs.filter(x => !q || N([x.n, x.al, x.foods.map(f => f[0]).join(" ")].join(" ")).includes(q));
  if (!l.length) return '<div class="muted" style="padding:14px;font-size:14px">Aucune fiche ne correspond. Essaie un mot plus court : fer, sommeil, tension…</div>';
  return GROUPS.slice(1).map(g => { const k = l.filter(x => x.g === g[0]); return k.length ? `<div class="sa-gh">${E(g[1])}</div>` + k.map(x => `<button type="button" role="option" aria-selected="${sel.includes(x.id)}" class="sa-row${sel.includes(x.id) ? " on" : ""}" data-act="sa-pick" data-v="${x.id}"><span class="sa-ck" aria-hidden="true">${sel.includes(x.id) ? "✓" : ""}</span><span class="sa-e" aria-hidden="true">${x.e}</span><span class="sa-n">${E(x.n)}</span></button>`).join("") : ""; }).join("");
}
function ficheBody(x) {
  const S = SA(), bad = badOf(x);
  return `${x.g === "chronique" ? `<p class="muted" style="font-size:13px;margin:0 0 10px">Si un médecin ou un diététicien t'a prescrit un régime, c'est lui qui fait foi.</p>` : ""}
  <p style="max-width:74ch;margin:0 0 12px">${E(x.lead)}</p>
  ${x.qui ? `<p style="margin:0 0 10px"><b>Qui est concerné :</b> ${E(x.qui)}</p>` : ""}
  ${x.ref ? `<p style="margin:0 0 10px"><b>Repère :</b> ${E(x.ref)} <span class="muted" style="font-size:12px">Valeur reprise de mémoire : à vérifier dans le document officiel avant de la citer.</span></p>` : ""}
  <div class="lab" style="margin:12px 0 6px">Aliments à privilégier</div>
  <div class="card" style="padding:0"><table class="tbl" style="width:100%"><tbody>${x.foods.map(f => `<tr><td style="font-weight:600;width:38%">${E(f[0])}</td><td class="muted">${E(f[1])}</td></tr>`).join("")}</tbody></table></div>
  ${x.tips && x.tips.length ? `<div class="lab" style="margin:14px 0 6px">Astuces</div><ul style="padding-left:20px;line-height:1.65;max-width:76ch;margin:0">${x.tips.map(t => `<li>${E(t)}</li>`).join("")}</ul>` : ""}
  ${x.care && x.care.length ? note("À savoir, précautions", x.care.map(E).join("<br><br>"), "") : ""}
  <p class="muted" style="font-size:12.5px;margin:8px 0 0">Preuve : ${E(S.ev[x.ev][0])}. ${E(S.ev[x.ev][1])}</p>`;
}
function results() {
  const p = prof().map(needBy).filter(Boolean);
  if (!p.length) return `<div class="empty">Ouvre la liste ci-dessus et coche une ou plusieurs fiches : les plats et les précautions se combinent. Besoins les plus courants :</div>
    <div class="chips" style="margin-top:12px">${QUICK.map(id => needBy(id)).filter(Boolean).map(x => `<button type="button" class="chip" data-act="sa-pick" data-v="${x.id}">${x.e} ${E(x.n)}</button>`).join("")}</div>`;
  const used = p.filter(x => !x.norec), kw = [...new Set(used.flatMap(x => x.kw))], bad = [...new Set(used.flatMap(x => badOf(x) || []))], norec = p.filter(x => x.norec);
  const srcs = [...new Set(p.flatMap(x => x.src || []))], S = SA();
  return `<div class="sa-fiches">${p.map(x => `<details class="card sa-det"${p.length === 1 ? " open" : ""}><summary><span class="sa-e" aria-hidden="true">${x.e}</span><b>${E(x.n)}</b>${evTag(x.ev)}</summary><div style="padding-top:10px">${ficheBody(x)}</div></details>`).join("")}</div>
  ${norec.length ? note("Régimes encadrés", "Pour " + norec.map(x => E(x.n)).join(", ") + " : suis d'abord le régime donné par ton équipe soignante. Les plats ci-dessous n'en tiennent pas compte." + (norec.length === p.length ? "" : ""), "") : ""}
  ${bad.length ? note("Plats filtrés", "Les plats proposés écartent des ingrédients à éviter pour une de tes fiches (grossesse, cœliaque, lactose, intestin irritable…). Vérifie quand même la cuisson et les étiquettes.", "safe") : ""}
  ${used.length ? platBlock(kw, p.length > 1 ? 15 : 9, bad, p.length > 1 ? "Recettes du catalogue qui cumulent le plus d'aliments utiles pour l'ensemble de tes fiches." : "Recettes du catalogue qui contiennent plusieurs des aliments cités ci-dessus.") : ""}
  <div class="sec"><h2>Sources</h2><ul style="padding-left:18px;font-size:14px;line-height:1.7">${srcs.map(k => `<li>${link(S.src[k][0], S.src[k][1])}</li>`).join("")}</ul></div>
  ${note("Cadre", E(S.cadre))}`;
}
const countLbl = () => { const n = prof().length; return n ? n + " fiche" + (n > 1 ? "s" : "") + " choisie" + (n > 1 ? "s" : "") : "Choisir une ou plusieurs fiches"; };
function chipsSel() { const p = prof().map(needBy).filter(Boolean); return p.length ? p.map(x => `<button type="button" class="chip on" data-act="sa-pick" data-v="${x.id}" title="Retirer" aria-label="Retirer ${E(x.n)}">${x.e} ${E(x.n)} ✕</button>`).join("") + `<button type="button" class="link" style="background:none;border:0;cursor:pointer" data-act="sa-clear">Tout retirer</button>` : ""; }
function viewBesoins() {
  return `<div class="sa-dd"><button type="button" class="sa-btn" id="sabtn" data-act="sa-toggle" aria-expanded="${!!Z.open}" aria-haspopup="listbox"><span id="sacount">${E(countLbl())}</span><span class="sa-car" aria-hidden="true">${Z.open ? "▴" : "▾"}</span></button>
  <div class="sa-pan" id="sapan"${Z.open ? "" : " hidden"}><input class="in" id="saq" data-in="sa-q" type="search" placeholder="Chercher une fiche : fer, sommeil, tension…" value="${E(Z.q)}" aria-label="Chercher une fiche"><div class="sa-list" id="salist" role="listbox" aria-multiselectable="true">${listRows()}</div></div></div>
  <div class="chips" id="sachips" style="margin:12px 0 4px">${chipsSel()}</div><div id="sares" style="margin-top:14px">${results()}</div>`;
}
function viewSaison() {
  const S = SA(), m = S.saison[Z.m], kw = m.l.concat(m.f);
  return `<div class="chips" style="margin-bottom:16px">${S.mois.map((n, i) => `<button type="button" class="chip${Z.m === i ? " on" : ""}" data-act="sa-m" data-v="${i}">${n}</button>`).join("")}</div>
  <h2 style="margin:0 0 10px">${S.mois[Z.m]}</h2>
  <div class="grid g2" style="margin-bottom:14px"><div class="card"><div class="lab" style="margin-bottom:8px">🥬 Légumes</div><div class="row" style="flex-wrap:wrap;gap:6px">${m.l.map(x => `<span class="tag">${E(x)}</span>`).join("")}</div></div>
  <div class="card"><div class="lab" style="margin-bottom:8px">🍎 Fruits</div><div class="row" style="flex-wrap:wrap;gap:6px">${m.f.map(x => `<span class="tag">${E(x)}</span>`).join("")}</div></div></div>
  <div class="grid g2" style="margin-bottom:6px"><div class="card"><div class="lab" style="margin-bottom:6px">🐟 Poissons et coquillages</div><p style="margin:0">${E(m.p)}</p></div><div class="card"><div class="lab" style="margin-bottom:6px">Ce que ça apporte</div><p style="margin:0">${E(m.n)}</p></div></div>
  <p class="muted" style="font-size:13px;max-width:72ch">${E(S.saisonNote)}</p>${platBlock(kw, 12, null, "Recettes du catalogue qui utilisent le plus de produits de ce mois.")}`;
}
function viewAnti() {
  const a = SA().anti, f = Z.fam != null ? a.fam[Z.fam] : null;
  return `<p class="lead" style="max-width:74ch">${E(a.lead)}</p>
  ${note("Ce qui est vraiment établi", a.honest.map(E).join("<br><br>"), "")}
  <div class="sec"><h2>Les grandes familles <small>${a.fam.length}</small></h2><div class="grid gauto">${a.fam.map((x, i) => `<button type="button" class="card" data-act="sa-fam" data-v="${i}" style="text-align:left;cursor:pointer;font:inherit;color:inherit;${Z.fam === i ? "border-color:var(--accent)" : ""}"><h3 style="margin:0 0 6px">${E(x.n)}</h3><div class="row" style="flex-wrap:wrap;gap:5px;margin-bottom:8px">${x.f.map(y => `<span class="tag">${E(y)}</span>`).join("")}</div><p class="muted" style="margin:0;font-size:13.5px">${E(x.note)}</p></button>`).join("")}</div></div>
  ${f ? platBlock(f.kw, 9, null, "Recettes du catalogue qui contiennent des aliments de la famille « " + f.n + " ».") : '<p class="muted">Touche une famille pour voir des recettes.</p>'}
  <div class="sec"><h2>En pratique</h2><ul style="padding-left:20px;line-height:1.7;max-width:76ch">${a.tips.map(t => `<li>${E(t)}</li>`).join("")}</ul></div>
  <p class="muted" style="font-size:12.5px">Sources : ${["cochrane", "atbc", "predimed"].map(k => link(SA().src[k][0], SA().src[k][1])).join(" · ")}</p>`;
}
function viewMedic() {
  const S = SA();
  return `<p class="lead" style="max-width:74ch">Certains aliments modifient l'effet de médicaments, parfois sans signe d'alerte. Voici les interactions les plus courantes. En cas de traitement, ne change rien par toi-même : demande au pharmacien.</p>
  <div class="grid gauto" style="margin-top:14px">${S.medic.map(m => `<div class="card"><h3 style="margin:0 0 8px">${E(m[0])}</h3><p style="margin:0 0 8px;font-size:14px">${E(m[1])}</p><div class="note safe" style="margin:0"><div><div class="lab">Que faire</div><p>${E(m[2])}</p></div></div><p class="muted" style="font-size:12px;margin:8px 0 0">${link(S.src[m[3]][0], S.src[m[3]][1])}</p></div>`).join("")}</div>
  ${note("Important", "Cette liste n'est pas exhaustive. La notice de ton médicament et le pharmacien font foi.", "")}`;
}
function viewMythes() {
  return `<p class="lead" style="max-width:74ch">Ce qu'on entend souvent, et ce qu'en disent les études et les autorités de santé.</p>
  <div class="grid gauto" style="margin-top:14px">${SA().mythes.map(m => `<div class="card"><div class="lab" style="margin-bottom:6px">Idée reçue</div><h3 style="margin:0 0 10px">${E(m[0])}</h3><p style="margin:0 0 8px;font-size:14px"><b>Ce qu'on sait :</b> ${E(m[1])}</p><p class="muted" style="margin:0;font-size:14px"><b>En pratique :</b> ${E(m[2])}</p></div>`).join("")}</div>`;
}
function viewSources() {
  const S = SA();
  return `<p class="muted" style="max-width:72ch">Les références sont citées au niveau de l'organisme ou de l'étude, de mémoire, sans numéro de page. Les liens mènent à la page d'accueil du site ou à la rubrique concernée : retrouve le document précis avant de le citer. Les repères chiffrés (ANC, DRV) évoluent : vérifie la dernière version.</p>
  <ul style="line-height:2">${Object.values(S.src).map(x => `<li>${link(x[0], x[1])}</li>`).join("")}</ul>
  ${note("Niveaux de preuve", Object.values(S.ev).map(e => `<b>${E(e[0])}</b> : ${E(e[1])}`).join("<br>"), "")}${note("Cadre", E(S.cadre))}`;
}
V.sante = function () {
  const T = [["besoins", "Mes besoins"], ["saison", "Saisons"], ["anti", "Antioxydants"], ["medic", "Médicaments"], ["mythes", "Idées reçues"], ["sources", "Sources"]];
  const body = Z.tab === "besoins" ? viewBesoins() : Z.tab === "saison" ? viewSaison() : Z.tab === "anti" ? viewAnti() : Z.tab === "medic" ? viewMedic() : Z.tab === "mythes" ? viewMythes() : viewSources();
  return window.NZ.head("13", "Santé", "Manger selon tes besoins", "Carences, saisons, tension, cholestérol, sommeil, grossesse, antioxydants : ce qui est démontré, ce qui est une piste, et ce qui est un mythe. Avec des plats du catalogue pour chaque besoin.") +
    `<details class="sa-warn"><summary>Repères généraux à lire avec curiosité, pas un avis médical <span>en savoir plus</span></summary><p>${E(SA().cadre)}</p></details>`+
    `<div class="chips" style="margin-bottom:18px">${T.map(t => `<button type="button" class="chip${Z.tab === t[0] ? " on" : ""}" data-act="sa-tab" data-v="${t[0]}">${t[1]}</button>`).join("")}</div>` + body;
};
const refresh = () => { const $ = id => document.getElementById(id), c = $("sacount"), ch = $("sachips"), r = $("sares"), l = $("salist"); if (c) c.textContent = countLbl(); if (ch) ch.innerHTML = chipsSel(); if (r) r.innerHTML = results(); if (l) { const t = l.scrollTop; l.innerHTML = listRows(); l.scrollTop = t; } };
A["sa-pick"] = d => { const l = prof(), i = l.indexOf(d.v); if (i >= 0) l.splice(i, 1); else l.push(d.v); window.NZ.save(); refresh(); };
A["sa-clear"] = () => { prof().length = 0; window.NZ.save(); refresh(); };
A["sa-toggle"] = () => { Z.open = !Z.open; const p = document.getElementById("sapan"), b = document.getElementById("sabtn"); if (p) p.hidden = !Z.open; if (b) { b.setAttribute("aria-expanded", String(Z.open)); b.querySelector(".sa-car").textContent = Z.open ? "▴" : "▾"; } if (Z.open) { const q = document.getElementById("saq"); if (q) q.focus({ preventScroll: true }); } };
A["sa-tab"] = d => { Z.tab = d.v; window.NZ.render(true); };
A["sa-m"] = d => { Z.m = +d.v; window.NZ.render(true); };
A["sa-fam"] = d => { Z.fam = Z.fam === +d.v ? null : +d.v; window.NZ.render(true); };
I["sa-q"] = t => { if (Z.q === t.value) return; Z.q = t.value; const el = document.getElementById("salist"); if (el) { el.innerHTML = listRows(); el.scrollTop = 0; } };
window.NZ_SANTE = { plats, Z };
})();
